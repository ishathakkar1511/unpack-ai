import { pool } from '../config/db.js';
import { generateExplanation } from '../services/ai/index.js';
import { AppError } from '../middleware/errorHandler.js';
import { isNonEmptyString, LEVELS, PURPOSES } from '../utils/validate.js';

export async function createExplanation(req, res, next) {
  try {
    const { input_text, level, purpose } = req.body;

    if (!isNonEmptyString(input_text, 20000)) throw new AppError('input_text is required.');
    if (!LEVELS.includes(level)) throw new AppError(`level must be one of: ${LEVELS.join(', ')}`);
    if (!PURPOSES.includes(purpose)) throw new AppError(`purpose must be one of: ${PURPOSES.join(', ')}`);

    const aiResponse = await generateExplanation({ inputText: input_text, level, purpose });

    const result = await pool.query(
      `INSERT INTO explanations (user_id, input_text, level, purpose, ai_response)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.user.id, input_text, level, purpose, aiResponse]
    );

    res.status(201).json({ explanation: result.rows[0] });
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
        `SELECT id, level, purpose, input_text, ai_response, created_at FROM explanations
         WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3`,
        [req.user.id, limit, offset]
      ),
      pool.query('SELECT COUNT(*) FROM explanations WHERE user_id = $1', [req.user.id]),
    ]);

    res.json({ explanations: rows.rows, total: parseInt(count.rows[0].count) });
  } catch (err) {
    next(err);
  }
}

export async function getExplanation(req, res, next) {
  try {
    const result = await pool.query(
      'SELECT * FROM explanations WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (!result.rows[0]) throw new AppError('Explanation not found.', 404);
    res.json({ explanation: result.rows[0] });
  } catch (err) {
    next(err);
  }
}

export async function deleteExplanation(req, res, next) {
  try {
    const result = await pool.query(
      'DELETE FROM explanations WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );
    if (!result.rows[0]) throw new AppError('Explanation not found.', 404);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}
