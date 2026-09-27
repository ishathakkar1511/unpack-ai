// AI service layer: builds the prompt, calls whichever provider is configured,
// and validates the response against the schema the frontend expects.
// Swap providers by changing AI_PROVIDER in .env - no other code needs to change.
import { callClaude } from './providers/claudeProvider.js';
import { callOpenAI } from './providers/openaiProvider.js';
import { callGemini } from './providers/geminiProvider.js';
import { AppError } from '../../middleware/errorHandler.js';

const SYSTEM_PROMPT = `You are Unpack AI, an assistant that explains complex, jargon-heavy text in clear language.
You will be given a piece of text, a target explanation LEVEL, and a PURPOSE.
Respond with ONLY a JSON object (no markdown fences, no commentary) matching exactly this shape:
{
  "simple_meaning": "a plain-language summary of the text, tailored to the level and purpose",
  "jargon_terms": [{ "term": "string", "meaning": "string" }],
  "context": "why this text matters / the context it sits in",
  "examples": ["a concrete example or analogy", "..."],
  "relevance": "how this is practically useful to someone with the given purpose"
}
Adjust vocabulary and depth to the LEVEL (Beginner, Intermediate, Developer, Expert) and tailor emphasis to the PURPOSE
(General Understanding, Study, Interview Preparation, Project Learning). Include 2-6 jargon_terms and 1-3 examples.`;

function buildUserPrompt({ inputText, level, purpose }) {
  return `LEVEL: ${level}\nPURPOSE: ${purpose}\nTEXT:\n"""${inputText}"""`;
}

function parseAndValidate(raw) {
  let parsed;
  try {
    const cleaned = raw.trim().replace(/^```json\s*|```$/g, '');
    parsed = JSON.parse(cleaned);
  } catch {
    throw new AppError('AI response was not valid JSON. Please try again.', 502);
  }

  const required = ['simple_meaning', 'jargon_terms', 'context', 'examples', 'relevance'];
  for (const key of required) {
    if (!(key in parsed)) {
      throw new AppError(`AI response missing "${key}". Please try again.`, 502);
    }
  }
  if (!Array.isArray(parsed.jargon_terms) || !Array.isArray(parsed.examples)) {
    throw new AppError('AI response had an unexpected shape. Please try again.', 502);
  }
  return parsed;
}

export async function generateExplanation({ inputText, level, purpose }) {
  const userPrompt = buildUserPrompt({ inputText, level, purpose });
  const provider = (process.env.AI_PROVIDER || 'claude').toLowerCase();

  let raw;
  if (provider === 'claude') {
    raw = await callClaude(SYSTEM_PROMPT, userPrompt);
  } else if (provider === 'openai') {
    raw = await callOpenAI(SYSTEM_PROMPT, userPrompt);
  } else if (provider === 'gemini') {
    raw = await callGemini(SYSTEM_PROMPT, userPrompt);
  } else {
    throw new AppError(`Unknown AI_PROVIDER "${provider}". Use "claude", "openai", or "gemini".`, 500);
  }

  return parseAndValidate(raw);
}
