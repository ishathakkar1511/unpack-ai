import { pool } from "../config/db.js";
import { generateExplanation } from "../services/ai/index.js";
import { AppError } from "../middleware/errorHandler.js";
import { indexExplanationInBackground } from "../services/searchIndex.js";
import { isNonEmptyString, LEVELS, PURPOSES } from "../utils/validate.js";
import { logExplanationCreated } from "../services/usageEvents.js";

export async function createExplanation(req, res, next) {
  try {
    const { input_text, level, purpose } = req.body;
    const source_type = req.body.source_type || "text";
    let { source_filename, page_count } = req.body;

    // Validate input text
    if (!isNonEmptyString(input_text, 20000)) {
      throw new AppError("input_text is required.");
    }

    // Validate explanation level
    if (!LEVELS.includes(level)) {
      throw new AppError(`level must be one of: ${LEVELS.join(", ")}`);
    }

    // Validate explanation purpose
    if (!PURPOSES.includes(purpose)) {
      throw new AppError(`purpose must be one of: ${PURPOSES.join(", ")}`);
    }

    if (!["text", "pdf"].includes(source_type)) {
      throw new AppError('source_type must be "text" or "pdf".');
    }
    if (source_type === "pdf") {
      source_filename = String(source_filename || "").slice(0, 255) || null;
      page_count =
        Number.isInteger(page_count) && page_count > 0 && page_count <= 10000
          ? page_count
          : null;
    } else {
      source_filename = null;
      page_count = null;
    }

    let aiResponse;

    try {
      aiResponse = await generateExplanation({
        inputText: input_text,
        level,
        purpose,
      });
    } catch (error) {
      console.error("AI generation error:", error);

      const status = error?.status || error?.response?.status;

      // Gemini temporary overload
      if (status === 503) {
        throw new AppError(
          "The AI service is temporarily busy. Please try again in a few seconds.",
          503,
        );
      }

      // Rate limit
      if (status === 429) {
        throw new AppError(
          "The AI service is temporarily rate-limited. Please wait a moment and try again.",
          429,
        );
      }

      // Temporary server error
      if (status === 500) {
        throw new AppError(
          "The AI service encountered a temporary error. Please try again.",
          502,
        );
      }

      // Any other AI error
      throw new AppError(
        "Unable to generate the explanation right now. Please try again.",
        502,
      );
    }

    // Save explanation only after AI generation succeeds
    const result = await pool.query(
      `INSERT INTO explanations
    (user_id, input_text, level, purpose, ai_response, source_type, source_filename, page_count)
   VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
   RETURNING *`,
      [
        req.user.id,
        input_text,
        level,
        purpose,
        aiResponse,
        source_type,
        source_filename,
        page_count,
      ],
    );

    const explanation = result.rows[0];
    indexExplanationInBackground(explanation);

    logExplanationCreated(result.rows[0]);

    res.status(201).json({
      explanation,
    });
  } catch (err) {
    next(err);
  }
}

export async function listExplanations(req, res, next) {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const offset = (page - 1) * limit;

    const [rows, count] = await Promise.all([
      pool.query(
        `SELECT
           id,
           level,
           purpose,
           input_text,
           ai_response,
           source_type,
           source_filename,
           page_count,
           created_at
         FROM explanations
         WHERE user_id = $1
         ORDER BY created_at DESC
         LIMIT $2
         OFFSET $3`,
        [req.user.id, limit, offset],
      ),
      pool.query(
        `SELECT COUNT(*)
         FROM explanations
         WHERE user_id = $1`,
        [req.user.id],
      ),
    ]);

    res.json({
      explanations: rows.rows,
      total: parseInt(count.rows[0].count, 10),
      page,
      limit,
    });
  } catch (err) {
    next(err);
  }
}

export async function getExplanation(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT *
       FROM explanations
       WHERE id = $1
       AND user_id = $2`,
      [req.params.id, req.user.id],
    );

    if (!result.rows[0]) {
      throw new AppError("Explanation not found.", 404);
    }

    res.json({
      explanation: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteExplanation(req, res, next) {
  try {
    const result = await pool.query(
      `DELETE FROM explanations
       WHERE id = $1
       AND user_id = $2
       RETURNING id`,
      [req.params.id, req.user.id],
    );

    if (!result.rows[0]) {
      throw new AppError("Explanation not found.", 404);
    }

    res.json({
      success: true,
    });
  } catch (err) {
    next(err);
  }
}
