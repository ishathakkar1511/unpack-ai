const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

export async function embedWithGemini({ text, taskType, model, dimensions }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set.');

  const response = await fetch(`${BASE_URL}/models/${model}:embedContent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      model: `models/${model}`,
      content: { parts: [{ text }] },
      taskType,
      outputDimensionality: dimensions,
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    const err = new Error(`Gemini embedding request failed (${response.status}): ${body.slice(0, 300)}`);
    err.status = response.status;
    throw err;
  }

  const data = await response.json();
  const values = data?.embedding?.values;
  if (!Array.isArray(values) || values.length === 0) {
    throw new Error('Gemini embedding response contained no vector.');
  }
  return values;
}