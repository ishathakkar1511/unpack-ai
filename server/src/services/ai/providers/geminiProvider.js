import { GoogleGenerativeAI } from '@google/generative-ai';

const client = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY
);

const PRIMARY_MODEL =
  process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

const FALLBACK_MODEL =
  process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.1-flash-lite';

const MAX_RETRIES = 3;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getErrorStatus(error) {
  return (
    error?.status ||
    error?.response?.status ||
    error?.code
  );
}

function isRetryableError(error) {
  const status = getErrorStatus(error);

  return (
    status === 429 ||
    status === 500 ||
    status === 503 ||
    status === 504
  );
}

async function generateWithModel(
  modelName,
  systemPrompt,
  userPrompt
) {
  const model = client.getGenerativeModel({
    model: modelName,
    systemInstruction: systemPrompt,
  });

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(
        `Gemini [${modelName}] attempt ${attempt + 1}/${MAX_RETRIES + 1}`
      );

      const result = await model.generateContent(userPrompt);

      return result.response.text();
    } catch (error) {
      const status = getErrorStatus(error);

      console.error(
        `Gemini [${modelName}] failed with status ${status}:`,
        error?.message || error
      );

      // Don't retry errors that are not temporary
      if (!isRetryableError(error)) {
        throw error;
      }

      // All retries exhausted
      if (attempt === MAX_RETRIES) {
        throw error;
      }

      // 2s → 4s → 8s + small jitter
      const baseDelay = 2000 * Math.pow(2, attempt);
      const jitter = Math.floor(Math.random() * 500);
      const delay = baseDelay + jitter;

      console.log(
        `Gemini [${modelName}] temporarily unavailable (${status}). ` +
        `Retrying in ${(delay / 1000).toFixed(1)}s...`
      );

      await sleep(delay);
    }
  }
}

export async function callGemini(systemPrompt, userPrompt) {
  // ------------------------------------------------
  // 1. Try primary model
  // ------------------------------------------------

  try {
    console.log(
      `Using primary Gemini model: ${PRIMARY_MODEL}`
    );

    return await generateWithModel(
      PRIMARY_MODEL,
      systemPrompt,
      userPrompt
    );
  } catch (primaryError) {
    const primaryStatus = getErrorStatus(primaryError);

    console.error(
      `Primary Gemini model failed after retries: ${PRIMARY_MODEL}`
    );

    // Only fallback for temporary service problems
    if (!isRetryableError(primaryError)) {
      throw primaryError;
    }

    console.log(
      `Switching to fallback Gemini model: ${FALLBACK_MODEL}`
    );
  }

  // ------------------------------------------------
  // 2. Try fallback model
  // ------------------------------------------------

  try {
    return await generateWithModel(
      FALLBACK_MODEL,
      systemPrompt,
      userPrompt
    );
  } catch (fallbackError) {
    console.error(
      `Fallback Gemini model also failed: ${FALLBACK_MODEL}`
    );

    throw fallbackError;
  }
}
