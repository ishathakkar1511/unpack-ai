import { pool } from '../config/db.js';
import { embedDocument, getEmbeddingModelName } from './embeddings/index.js';
import { buildExplanationText, buildTermText } from '../utils/searchHelpers.js';

export async function indexExplanation(explanation) {
  const vector = await embedDocument(buildExplanationText(explanation));

  await pool.query(
    `INSERT INTO explanation_embeddings (explanation_id, user_id, model, embedding)
     VALUES ($1, $2, $3, $4::real[])
     ON CONFLICT (explanation_id)
     DO UPDATE SET model = EXCLUDED.model, embedding = EXCLUDED.embedding, created_at = now()`,
    [explanation.id, explanation.user_id, getEmbeddingModelName(), vector]
  );
}

export async function indexSavedTerm(savedTerm) {
  const vector = await embedDocument(buildTermText(savedTerm.term, savedTerm.meaning));

  await pool.query(
    `INSERT INTO saved_term_embeddings (saved_term_id, user_id, model, embedding)
     VALUES ($1, $2, $3, $4::real[])
     ON CONFLICT (saved_term_id)
     DO UPDATE SET model = EXCLUDED.model, embedding = EXCLUDED.embedding, created_at = now()`,
    [savedTerm.id, savedTerm.user_id, getEmbeddingModelName(), vector]
  );
}

// Fire-and-forget versions for request handlers: the user never waits for this,
// and if it fails, saving the explanation or term still works. (Keyword search
// still finds the item, and the backfill script can index it later.)
export function indexExplanationInBackground(explanation) {
  indexExplanation(explanation).catch((err) => {
    console.error('Could not index explanation for search:', err.message);
  });
}

export function indexSavedTermInBackground(savedTerm) {
  indexSavedTerm(savedTerm).catch((err) => {
    console.error('Could not index saved term for search:', err.message);
  });
}