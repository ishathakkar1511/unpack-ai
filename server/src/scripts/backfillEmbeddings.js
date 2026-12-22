// Run once: gives every explanation and saved term you ALREADY have a search vector.
// Safe to run again later - it only does the items that are missing one.
//   npm run backfill-embeddings
import 'dotenv/config';
import { pool } from '../config/db.js';
import { indexExplanation, indexSavedTerm } from '../services/searchIndex.js';
import { getEmbeddingModelName } from '../services/embeddings/index.js';

const DELAY_MS = 700; // small pause between items to respect API rate limits
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function processAll(label, rows, indexFn) {
  let done = 0;
  let failed = 0;

  for (const row of rows) {
    try {
      await indexFn(row);
      done += 1;
    } catch (err) {
      failed += 1;
      console.error(`  ${label} ${row.id} failed: ${err.message}`);
    }
    await sleep(DELAY_MS);
  }

  console.log(`${label}: ${done} done, ${failed} failed (out of ${rows.length}).`);
}

async function run() {
  const model = getEmbeddingModelName();
  console.log(`Embedding model: ${model}`);

  const explanations = await pool.query(
    `SELECT e.*
     FROM explanations e
     LEFT JOIN explanation_embeddings m ON m.explanation_id = e.id
     WHERE m.explanation_id IS NULL OR m.model <> $1
     ORDER BY e.created_at`,
    [model]
  );

  const terms = await pool.query(
    `SELECT s.*
     FROM saved_terms s
     LEFT JOIN saved_term_embeddings m ON m.saved_term_id = s.id
     WHERE m.saved_term_id IS NULL OR m.model <> $1
     ORDER BY s.created_at`,
    [model]
  );

  console.log(`To do: ${explanations.rows.length} explanations, ${terms.rows.length} saved terms.`);

  await processAll('explanations', explanations.rows, indexExplanation);
  await processAll('saved terms', terms.rows, indexSavedTerm);

  await pool.end();
}

run().catch((err) => {
  console.error('Backfill failed:', err);
  process.exit(1);
});