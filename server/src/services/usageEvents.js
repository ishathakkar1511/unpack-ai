import { pool } from '../config/db.js';

// The diary of what each user does. One row per explanation created, term saved or
// follow-up asked. Rows are NEVER deleted when the explanation/term is deleted, so
// lifetime stats stay correct. (source_id is deliberately not a foreign key.)

// Unique, trimmed jargon terms from an AI response (max 20).
function termsFrom(aiResponse) {
  const list = Array.isArray(aiResponse?.jargon_terms) ? aiResponse.jargon_terms : [];
  const seen = new Set();
  const terms = [];

  for (const item of list) {
    const term = String(item?.term || '').trim().slice(0, 100);
    const key = term.toLowerCase();
    if (term && !seen.has(key)) {
      seen.add(key);
      terms.push(term);
    }
  }
  return terms.slice(0, 20);
}

export async function recordEvent({
  userId,
  type,
  sourceId,
  level = null,
  purpose = null,
  sourceType = null,
  topic = null,
  terms = [],
}) {
  await pool.query(
    `INSERT INTO usage_events (user_id, event_type, source_id, level, purpose, source_type, topic, terms)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8::text[])
     ON CONFLICT (event_type, source_id) DO NOTHING`,
    [userId, type, sourceId, level, purpose, sourceType, topic, terms]
  );
}

// Fire-and-forget: a problem with the diary must never break the real feature.
function inBackground(label, work) {
  Promise.resolve()
    .then(work)
    .catch((err) => console.error(`Could not record ${label} for analytics:`, err.message));
}

export function logExplanationCreated(explanation) {
  inBackground('explanation', () =>
    recordEvent({
      userId: explanation.user_id,
      type: 'explanation_created',
      sourceId: explanation.id,
      level: explanation.level,
      purpose: explanation.purpose,
      sourceType: explanation.source_type || 'text',
      topic: explanation.ai_response?.topic ? String(explanation.ai_response.topic).slice(0, 60) : null,
      terms: termsFrom(explanation.ai_response),
    })
  );
}

export function logTermSaved(savedTerm) {
  inBackground('saved term', () =>
    recordEvent({
      userId: savedTerm.user_id,
      type: 'term_saved',
      sourceId: savedTerm.id,
      terms: [String(savedTerm.term || '').trim().slice(0, 100)].filter(Boolean),
    })
  );
}

export function logFollowUpAsked({ id, userId }) {
  inBackground('follow-up', () =>
    recordEvent({ userId, type: 'followup_asked', sourceId: id })
  );
}