import { embedWithGemini } from './providers/geminiEmbedding.js';

// Roughly 2,000 tokens of English - keeps us under the model's input limit.
const MAX_EMBED_CHARS = 6000;

// Read config at call time (not import time) so .env is always loaded first.
function getConfig() {
  return {
    provider: (process.env.EMBEDDING_PROVIDER || 'gemini').toLowerCase(),
    model: process.env.EMBEDDING_MODEL || 'gemini-embedding-001',
    dimensions: parseInt(process.env.EMBEDDING_DIMENSIONS, 10) || 768,
  };
}

// Saved next to every vector. Vectors made by different models or sizes can't be
// compared, so search only looks at rows whose label matches the current one.
export function getEmbeddingModelName() {
  const { provider, model, dimensions } = getConfig();
  return `${provider}:${model}:${dimensions}`;
}

function normalize(vector) {
  const norm = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
  return norm === 0 ? vector : vector.map((v) => v / norm);
}

function fitDimensions(values, dimensions) {
  if (values.length < dimensions) {
    throw new Error(
      `Embedding has ${values.length} dimensions but EMBEDDING_DIMENSIONS is ${dimensions}.`
    );
  }
  // Gemini embeddings can be shortened by cutting numbers off the end.
  return normalize(values.length > dimensions ? values.slice(0, dimensions) : values);
}

async function withRetry(fn, retries) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const retryable = err.status === 429 || err.status === 503;
      if (!retryable || attempt === retries) break;
      await new Promise((resolve) => setTimeout(resolve, 1500 * (attempt + 1)));
    }
  }
  throw lastError;
}

async function embed(text, taskType, retries) {
  const clean = String(text || '').trim().slice(0, MAX_EMBED_CHARS);
  if (!clean) throw new Error('Cannot embed empty text.');

  const { provider, model, dimensions } = getConfig();
  if (provider !== 'gemini') {
    throw new Error(`Unknown EMBEDDING_PROVIDER "${provider}". Only "gemini" is implemented.`);
  }

  const values = await withRetry(
    () => embedWithGemini({ text: clean, taskType, model, dimensions }),
    retries
  );
  return fitDimensions(values, dimensions);
}

// Text being stored for later searching.
export const embedDocument = (text) => embed(text, 'RETRIEVAL_DOCUMENT', 2);

// The user's search text. Fewer retries - a person is waiting on this one.
export const embedQuery = (text) => embed(text, 'RETRIEVAL_QUERY', 1);