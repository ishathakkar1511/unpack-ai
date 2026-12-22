// AI service layer: builds the prompt, calls whichever provider is configured,
// and validates the response against the schema the frontend expects.
// Swap providers by changing AI_PROVIDER in .env - no other code needs to change.
import { callClaude } from "./providers/claudeProvider.js";
import { callOpenAI } from "./providers/openaiProvider.js";
import { callGemini } from "./providers/geminiProvider.js";
import { AppError } from "../../middleware/errorHandler.js";
import { TOPICS, normalizeTopic } from "../../utils/topics.js";

const SYSTEM_PROMPT = `You are Unpack AI, an assistant that explains complex, jargon-heavy text in clear language.
You will be given a piece of text, a target explanation LEVEL, and a PURPOSE.
Respond with ONLY a JSON object (no markdown fences, no commentary) matching exactly this shape:
{
  "title": "a short descriptive title (4-8 words) summarizing what this text is about, written like a conversation title, e.g. 'JWT authentication flow explained'",
  "simple_meaning": "a plain-language summary of the text, tailored to the level and purpose",
  "jargon_terms": [{ "term": "string", "meaning": "string" }],
  "context": "why this text matters / the context it sits in",
  "examples": ["a concrete example or analogy", "..."],
  "relevance": "how this is practically useful to someone with the given purpose",
  "topic": "the single best-fitting subject area, written EXACTLY as it appears in this list: ${TOPICS.join(', ')}"
}
Adjust vocabulary and depth to the LEVEL (Beginner, Intermediate, Developer, Expert) and tailor emphasis to the PURPOSE
(General Understanding, Study, Interview Preparation, Project Learning). Include 2-6 jargon_terms and 1-3 examples.`;

const CHAT_SYSTEM_PROMPT = `You are Unpack AI, continuing a conversation about a piece of text you already explained.
Stay consistent with the original LEVEL and PURPOSE. Answer the user's latest question clearly and concisely,
using the original text and the conversation so far as context. Do not repeat the full original explanation
unless the question specifically asks for it. Respond in plain text only - no JSON, no markdown fences.`;

function buildUserPrompt({ inputText, level, purpose }) {
  return `LEVEL: ${level}\nPURPOSE: ${purpose}\nTEXT:\n"""${inputText}"""`;
}

async function callProvider(systemPrompt, userPrompt) {
  const provider = (process.env.AI_PROVIDER || "claude").toLowerCase();

  if (provider === "claude") return callClaude(systemPrompt, userPrompt);
  if (provider === "openai") return callOpenAI(systemPrompt, userPrompt);
  if (provider === "gemini") return callGemini(systemPrompt, userPrompt);

  throw new AppError(
    `Unknown AI_PROVIDER "${provider}". Use "claude", "openai", or "gemini".`,
    500,
  );
}

function buildChatPrompt({ explanation, history, question }) {
  const { input_text, level, purpose, ai_response } = explanation;

  const historyText = history.length
    ? history
        .map((turn) => `Q: ${turn.question}\nA: ${turn.answer}`)
        .join("\n\n")
    : "(no follow-up questions yet)";

  return [
    `LEVEL: ${level}`,
    `PURPOSE: ${purpose}`,
    `ORIGINAL TEXT:\n"""${input_text}"""`,
    `ORIGINAL EXPLANATION:\n${ai_response.simple_meaning}`,
    `CONVERSATION SO FAR:\n${historyText}`,
    `NEW QUESTION: ${question}`,
  ].join("\n\n");
}

function parseAndValidate(raw) {
  let parsed;
  try {
    const cleaned = raw.trim().replace(/^```json\s*|```$/g, "");
    parsed = JSON.parse(cleaned);
  } catch {
    throw new AppError(
      "AI response was not valid JSON. Please try again.",
      502,
    );
  }

  const required = [
    "title",
    "simple_meaning",
    "jargon_terms",
    "context",
    "examples",
    "relevance",
  ];
  for (const key of required) {
    if (!(key in parsed)) {
      throw new AppError(
        `AI response missing "${key}". Please try again.`,
        502,
      );
    }
  }
  if (!Array.isArray(parsed.jargon_terms) || !Array.isArray(parsed.examples)) {
    throw new AppError(
      "AI response had an unexpected shape. Please try again.",
      502,
    );
  }

  parsed.topic = normalizeTopic(parsed.topic);

  return parsed;
}

export async function generateExplanation({ inputText, level, purpose }) {
  const userPrompt = buildUserPrompt({ inputText, level, purpose });
  const raw = await callProvider(SYSTEM_PROMPT, userPrompt);
  return parseAndValidate(raw);
}

// Chat follow-up: reuses the same providers, just a different prompt shape.
// `history` is the full list of prior { question, answer } turns for this explanation,
// kept in full (per product decision) so the AI has complete conversational context.
export async function answerFollowUp({ explanation, history, question }) {
  const prompt = buildChatPrompt({ explanation, history, question });
  const answer = await callProvider(CHAT_SYSTEM_PROMPT, prompt);

  if (!answer || !answer.trim()) {
    throw new AppError("AI returned an empty answer. Please try again.", 502);
  }
  return answer.trim();
}
