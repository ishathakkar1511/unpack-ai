// Pure helpers for the analytics endpoint (no database in here, so they are easy to test).
// Days are handled as 'YYYY-MM-DD' strings so time zones can't shift them.

const DAY_MS = 86400000;

export const RANGES = { '7d': 7, '30d': 30, '90d': 90, all: null };

export function parseRange(value) {
  const key = Object.prototype.hasOwnProperty.call(RANGES, value) ? value : '30d';
  return { key, days: RANGES[key] };
}

// Only accept real IANA names like "Asia/Kolkata"; anything else becomes UTC.
export function safeTimeZone(value) {
  if (typeof value !== 'string' || value.length === 0 || value.length > 64) return 'UTC';
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value });
    return value;
  } catch {
    return 'UTC';
  }
}

function parseDay(text) {
  const [y, m, d] = text.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function formatDay(date) {
  return date.toISOString().slice(0, 10);
}

function daysBetween(from, to) {
  return Math.round((parseDay(to) - parseDay(from)) / DAY_MS);
}

export function buildDayBuckets(today, count) {
  const end = parseDay(today).getTime();
  const days = [];
  for (let i = count - 1; i >= 0; i--) days.push(formatDay(new Date(end - i * DAY_MS)));
  return days;
}

// First day of every month from firstDay's month to today's month.
export function buildMonthBuckets(firstDay, today) {
  const start = parseDay(firstDay);
  const end = parseDay(today);
  let year = start.getUTCFullYear();
  let month = start.getUTCMonth();
  const months = [];

  while (year < end.getUTCFullYear() || (year === end.getUTCFullYear() && month <= end.getUTCMonth())) {
    months.push(`${year}-${String(month + 1).padStart(2, '0')}-01`);
    month += 1;
    if (month > 11) {
      month = 0;
      year += 1;
    }
  }
  return months;
}

// Decide how the activity chart is bucketed.
//  - 7/30/90 days: one point per day
//  - all time: per day while the history is short, per month once it is long
export function planBuckets({ days, firstDay, today }) {
  if (days) return { unit: 'day', buckets: buildDayBuckets(today, days) };
  if (!firstDay) return { unit: 'day', buckets: buildDayBuckets(today, 30) };

  const span = daysBetween(firstDay, today) + 1;
  if (span <= 120) return { unit: 'day', buckets: buildDayBuckets(today, Math.max(span, 14)) };
  return { unit: 'month', buckets: buildMonthBuckets(firstDay, today) };
}

// The database only returns buckets that had activity. A chart needs every
// bucket, so quiet ones are filled in with zeros here.
export function fillActivity(buckets, rows) {
  const byBucket = new Map(
    buckets.map((bucket) => [bucket, { bucket, explanations: 0, termsSaved: 0, followUps: 0 }])
  );

  for (const row of rows) {
    const entry = byBucket.get(row.bucket);
    if (!entry) continue;
    if (row.event_type === 'explanation_created') entry.explanations += row.count;
    else if (row.event_type === 'term_saved') entry.termsSaved += row.count;
    else if (row.event_type === 'followup_asked') entry.followUps += row.count;
  }
  return [...byBucket.values()];
}

// Consecutive active days ending today. If today has no activity yet, a streak
// that reaches yesterday still counts (the day isn't over).
export function currentStreak(activeDays, today) {
  const active = new Set(activeDays);
  let cursor = parseDay(today);
  if (!active.has(formatDay(cursor))) cursor = new Date(cursor.getTime() - DAY_MS);

  let streak = 0;
  while (active.has(formatDay(cursor))) {
    streak += 1;
    cursor = new Date(cursor.getTime() - DAY_MS);
  }
  return streak;
}