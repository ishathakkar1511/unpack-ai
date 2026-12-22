// Run once: copies the history you ALREADY have (explanations, saved terms, follow-ups)
// into the usage_events diary, using their original dates.
// Safe to run again - rows that are already in the diary are skipped.
//   npm run backfill-usage
import 'dotenv/config';
import { pool } from '../config/db.js';

const EXPLANATIONS_SQL = `
  INSERT INTO usage_events (user_id, event_type, source_id, level, purpose, source_type, topic, terms, created_at)
  SELECT e.user_id, 'explanation_created', e.id, e.level, e.purpose,
         COALESCE(e.source_type, 'text'),
         NULLIF(e.ai_response->>'topic', ''),
         ARRAY(
           SELECT DISTINCT trim(t->>'term')
           FROM jsonb_array_elements(
             CASE WHEN jsonb_typeof(e.ai_response->'jargon_terms') = 'array'
                  THEN e.ai_response->'jargon_terms' ELSE '[]'::jsonb END
           ) AS t
           WHERE trim(COALESCE(t->>'term', '')) <> ''
         ),
         e.created_at
  FROM explanations e
  ON CONFLICT (event_type, source_id) DO NOTHING`;

const TERMS_SQL = `
  INSERT INTO usage_events (user_id, event_type, source_id, terms, created_at)
  SELECT s.user_id, 'term_saved', s.id, ARRAY[trim(s.term)], s.created_at
  FROM saved_terms s
  ON CONFLICT (event_type, source_id) DO NOTHING`;

const FOLLOW_UPS_SQL = `
  INSERT INTO usage_events (user_id, event_type, source_id, created_at)
  SELECT f.user_id, 'followup_asked', f.id, f.created_at
  FROM follow_up_questions f
  ON CONFLICT (event_type, source_id) DO NOTHING`;

async function run() {
  const explanations = await pool.query(EXPLANATIONS_SQL);
  console.log(`Explanations added to the diary: ${explanations.rowCount}`);

  const terms = await pool.query(TERMS_SQL);
  console.log(`Saved terms added to the diary:  ${terms.rowCount}`);

  const followUps = await pool.query(FOLLOW_UPS_SQL);
  console.log(`Follow-ups added to the diary:   ${followUps.rowCount}`);

  await pool.end();
}

run().catch((err) => {
  console.error('Backfill failed:', err);
  process.exit(1);
});