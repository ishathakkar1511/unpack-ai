// Escape characters that have special meaning inside a SQL LIKE/ILIKE pattern.
export function escapeLike(input) {
  return String(input).replace(/[\\%_]/g, (char) => `\\${char}`);
}

// How alike two meanings are: 1 = same, 0 = unrelated.
export function cosineSimilarity(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length === 0 || a.length !== b.length) return 0;

  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Score every row against the search vector, remove the stored vector from the
// row (the browser never needs it), and keep only the best matches.
export function rankBySimilarity(rows, queryVector, limit) {
  return rows
    .map(({ embedding, ...rest }) => ({ ...rest, similarity: cosineSimilarity(queryVector, embedding) }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, limit);
}

// What we turn into numbers for an explanation: the summarised parts, plus a short
// slice of the original so exact technical wording still counts.
export function buildExplanationText(explanation) {
  const r = explanation.ai_response || {};
  const parts = [];

  if (r.title) parts.push(r.title);
  if (explanation.source_filename) parts.push(explanation.source_filename);
  if (r.simple_meaning) parts.push(r.simple_meaning);

  if (Array.isArray(r.jargon_terms) && r.jargon_terms.length > 0) {
    const names = r.jargon_terms.map((t) => t && t.term).filter(Boolean);
    if (names.length > 0) parts.push(`Key terms: ${names.join(', ')}`);
  }

  if (r.context) parts.push(r.context);

  const source = String(explanation.input_text || '').trim().slice(0, 400);
  if (source) parts.push(source);

  return parts.join('\n');
}

export function buildTermText(term, meaning) {
  return `${term}: ${meaning}`;
}

// Combine meaning-based and keyword-based rows into one ranked list.
//  - a meaning match only counts if it is similar enough (minSimilarity)
//  - any exact keyword match always counts
export function mergeResults({ semantic = [], keyword = [], minSimilarity, limit, keywordBoost = 0.15 }) {
  const byId = new Map();

  for (const row of semantic) {
    const similarity = Number(row.similarity);
    if (similarity >= minSimilarity) {
      byId.set(row.id, { ...row, similarity, match: 'semantic' });
    }
  }

  for (const row of keyword) {
    const existing = byId.get(row.id);
    if (existing) {
      existing.match = 'both';
    } else {
      byId.set(row.id, { ...row, similarity: null, match: 'keyword' });
    }
  }

  const score = (r) => (r.similarity ?? 0.5) + (r.match === 'semantic' ? 0 : keywordBoost);

  return [...byId.values()].sort((a, b) => score(b) - score(a)).slice(0, limit);
}