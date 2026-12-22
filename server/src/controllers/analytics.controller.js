import { pool } from '../config/db.js';
import { parseRange, safeTimeZone, planBuckets, fillActivity, currentStreak } from '../utils/analyticsHelpers.js';

// $1 = user id, $2 = start of the chosen range (NULL = all time).
// Every query below starts from this same window, and is always limited to ONE user.
const WINDOW = `user_id = $1 AND ($2::timestamptz IS NULL OR created_at >= $2::timestamptz)`;

// Works out "today", the start of the range and the first day this user was active,
// all in the user's own time zone ($1 = time zone, $2 = number of days or NULL, $3 = user id).
const BOUNDS_SQL = `
  SELECT
    to_char((now() AT TIME ZONE $1::text)::date, 'YYYY-MM-DD') AS today,
    CASE WHEN $2::int IS NULL THEN NULL
         ELSE (date_trunc('day', now() AT TIME ZONE $1::text) - (($2::int - 1) * interval '1 day')) AT TIME ZONE $1::text
    END AS since,
    (SELECT to_char(MIN(created_at AT TIME ZONE $1::text)::date, 'YYYY-MM-DD')
       FROM usage_events WHERE user_id = $3) AS first_day`;

const TOTALS_SQL = `
  SELECT event_type, COUNT(*)::int AS count,
         COUNT(*) FILTER (WHERE source_type = 'pdf')::int AS pdf_count
  FROM usage_events
  WHERE ${WINDOW}
  GROUP BY event_type`;

const LEVELS_SQL = `
  SELECT level AS label, COUNT(*)::int AS count
  FROM usage_events
  WHERE ${WINDOW} AND event_type = 'explanation_created' AND level IS NOT NULL
  GROUP BY level ORDER BY 2 DESC, 1`;

const PURPOSES_SQL = `
  SELECT purpose AS label, COUNT(*)::int AS count
  FROM usage_events
  WHERE ${WINDOW} AND event_type = 'explanation_created' AND purpose IS NOT NULL
  GROUP BY purpose ORDER BY 2 DESC, 1`;

const TOPICS_SQL = `
  SELECT topic AS label, COUNT(*)::int AS count
  FROM usage_events
  WHERE ${WINDOW} AND event_type = 'explanation_created' AND topic IS NOT NULL
  GROUP BY topic ORDER BY 2 DESC, 1`;

const UNLABELLED_SQL = `
  SELECT COUNT(*)::int AS count
  FROM usage_events
  WHERE ${WINDOW} AND event_type = 'explanation_created' AND topic IS NULL`;

// Jargon terms people keep running into. MODE() shows the most common spelling,
// so "JWT" is not shown as "jwt".
const TOP_TERMS_SQL = `
  SELECT MODE() WITHIN GROUP (ORDER BY t) AS term, COUNT(*)::int AS count
  FROM usage_events, unnest(terms) AS t
  WHERE ${WINDOW} AND event_type = 'explanation_created'
  GROUP BY lower(t)
  ORDER BY 2 DESC, lower(t)
  LIMIT 10`;

const ACTIVE_DAYS_SQL = `
  SELECT COUNT(DISTINCT (created_at AT TIME ZONE $3::text)::date)::int AS count
  FROM usage_events
  WHERE ${WINDOW}`;

const STREAK_DAYS_SQL = `
  SELECT DISTINCT to_char((created_at AT TIME ZONE $2::text)::date, 'YYYY-MM-DD') AS day
  FROM usage_events
  WHERE user_id = $1 AND created_at >= now() - interval '400 days'`;

const ACTIVITY_SQL = `
  SELECT to_char(date_trunc($4::text, created_at AT TIME ZONE $3::text), 'YYYY-MM-DD') AS bucket,
         event_type, COUNT(*)::int AS count
  FROM usage_events
  WHERE ${WINDOW}
  GROUP BY 1, 2`;

export async function getAnalytics(req, res, next) {
  try {
    const userId = req.user.id;
    const { key: range, days } = parseRange(req.query.range);
    const timeZone = safeTimeZone(req.query.tz);

    // Step 1: today / start of range / first active day, in the user's time zone.
    const boundsResult = await pool.query(BOUNDS_SQL, [timeZone, days, userId]);
    const { today, since, first_day: firstDay } = boundsResult.rows[0];

    const { unit, buckets } = planBuckets({ days, firstDay, today });

    // Step 2: everything else, in parallel.
    const windowParams = [userId, since];
    const [totals, levels, purposes, topics, unlabelled, topTerms, activeDays, streakDays, activity] =
      await Promise.all([
        pool.query(TOTALS_SQL, windowParams),
        pool.query(LEVELS_SQL, windowParams),
        pool.query(PURPOSES_SQL, windowParams),
        pool.query(TOPICS_SQL, windowParams),
        pool.query(UNLABELLED_SQL, windowParams),
        pool.query(TOP_TERMS_SQL, windowParams),
        pool.query(ACTIVE_DAYS_SQL, [userId, since, timeZone]),
        pool.query(STREAK_DAYS_SQL, [userId, timeZone]),
        pool.query(ACTIVITY_SQL, [userId, since, timeZone, unit]),
      ]);

    const byType = Object.fromEntries(totals.rows.map((row) => [row.event_type, row]));
    const explanations = byType.explanation_created?.count || 0;
    const pdfs = byType.explanation_created?.pdf_count || 0;

    res.json({
      range,
      timeZone,
      bucket: unit,
      totals: {
        explanations,
        pdfs,
        pastedText: explanations - pdfs,
        termsSaved: byType.term_saved?.count || 0,
        followUps: byType.followup_asked?.count || 0,
      },
      activeDays: activeDays.rows[0]?.count || 0,
      streak: currentStreak(streakDays.rows.map((row) => row.day), today),
      levels: levels.rows,
      purposes: purposes.rows,
      topics: topics.rows,
      unlabelledTopics: unlabelled.rows[0]?.count || 0,
      topTerms: topTerms.rows,
      activity: fillActivity(buckets, activity.rows),
    });
  } catch (err) {
    next(err);
  }
}