import { pool } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';
import { embedQuery, getEmbeddingModelName } from '../services/embeddings/index.js';
import { escapeLike, mergeResults, rankBySimilarity } from '../utils/searchHelpers.js';

const SCOPES = ['all', 'history', 'terms'];
const EMPTY = { rows: [] };

// All of THIS user's saved vectors (always filtered by user_id).
const EXPLANATION_VECTORS_SQL = `
  SELECT e.id, e.level, e.purpose, e.input_text, e.ai_response,
         e.source_type, e.source_filename, e.page_count, e.created_at,
         m.embedding
  FROM explanation_embeddings m
  JOIN explanations e ON e.id = m.explanation_id
  WHERE m.user_id = $1 AND m.model = $2`;

const TERM_VECTORS_SQL = `
  SELECT s.id, s.explanation_id, s.term, s.meaning, s.created_at,
         m.embedding
  FROM saved_term_embeddings m
  JOIN saved_terms s ON s.id = m.saved_term_id
  WHERE m.user_id = $1 AND m.model = $2`;

// Plain word matching, so exact words always work too.
const KEYWORD_EXPLANATIONS_SQL = `
  SELECT id, level, purpose, input_text, ai_response,
         source_type, source_filename, page_count, created_at
  FROM explanations
  WHERE user_id = $1
    AND (input_text ILIKE $2 OR ai_response::text ILIKE $2 OR source_filename ILIKE $2)
  ORDER BY created_at DESC
  LIMIT $3`;

const KEYWORD_TERMS_SQL = `
  SELECT id, explanation_id, term, meaning, created_at
  FROM saved_terms
  WHERE user_id = $1 AND (term ILIKE $2 OR meaning ILIKE $2)
  ORDER BY created_at DESC
  LIMIT $3`;

function getMinSimilarity() {
  const value = parseFloat(process.env.SEARCH_MIN_SIMILARITY);
  return Number.isFinite(value) ? value : 0.5;
}

function debugLog(label, rows) {
  if (process.env.SEARCH_DEBUG !== 'true') return;
  const scores = rows.map((r) => r.similarity.toFixed(3)).join(', ');
  console.log(`[search] ${label} similarities: ${scores || '(none)'}`);
}

export async function search(req, res, next) {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) throw new AppError('q is required.');
    if (q.length > 500) throw new AppError('Search text is too long.');

    const scope = SCOPES.includes(req.query.scope) ? req.query.scope : 'all';
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 25);
    const userId = req.user.id;
    const minSimilarity = getMinSimilarity();
    const likePattern = `%${escapeLike(q)}%`;
    const model = getEmbeddingModelName();

    const wantHistory = scope === 'all' || scope === 'history';
    const wantTerms = scope === 'all' || scope === 'terms';

    // If the embedding service is down or rate-limited, fall back to keyword
    // search instead of failing the whole request.
    let queryVector = null;
    try {
      queryVector = await embedQuery(q);
    } catch (err) {
      console.error('Query embedding failed - using keyword search only:', err.message);
    }
    const semantic = queryVector !== null;

    const [explanationVectors, keywordExplanations, termVectors, keywordTerms] = await Promise.all([
      wantHistory && semantic ? pool.query(EXPLANATION_VECTORS_SQL, [userId, model]) : EMPTY,
      wantHistory ? pool.query(KEYWORD_EXPLANATIONS_SQL, [userId, likePattern, limit]) : EMPTY,
      wantTerms && semantic ? pool.query(TERM_VECTORS_SQL, [userId, model]) : EMPTY,
      wantTerms ? pool.query(KEYWORD_TERMS_SQL, [userId, likePattern, limit]) : EMPTY,
    ]);

    const semanticExplanations = rankBySimilarity(explanationVectors.rows, queryVector, limit * 2);
    const semanticTerms = rankBySimilarity(termVectors.rows, queryVector, limit * 2);

    debugLog('explanations', semanticExplanations);
    debugLog('terms', semanticTerms);

    res.json({
      query: q,
      semantic,
      explanations: wantHistory
        ? mergeResults({ semantic: semanticExplanations, keyword: keywordExplanations.rows, minSimilarity, limit })
        : [],
      terms: wantTerms
        ? mergeResults({ semantic: semanticTerms, keyword: keywordTerms.rows, minSimilarity, limit })
        : [],
    });
  } catch (err) {
    next(err);
  }
}