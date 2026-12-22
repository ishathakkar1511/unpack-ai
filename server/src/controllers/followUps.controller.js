import { pool } from '../config/db.js';
import { answerFollowUp } from '../services/ai/index.js';
import { AppError } from '../middleware/errorHandler.js';
import { isNonEmptyString } from '../utils/validate.js';
import { logFollowUpAsked } from '../services/usageEvents.js';

async function getOwnedExplanation(explanationId, userId) {
  const result = await pool.query(
    'SELECT * FROM explanations WHERE id = $1 AND user_id = $2',
    [explanationId, userId]
  );
  if (!result.rows[0]) throw new AppError('Explanation not found.', 404);
  return result.rows[0];
}

export async function createFollowUp(req, res, next) {
  try {
    const { question } = req.body;
    if (!isNonEmptyString(question, 2000)) throw new AppError('question is required.');

    const explanation = await getOwnedExplanation(req.params.id, req.user.id);

    const historyResult = await pool.query(
      'SELECT question, answer FROM follow_up_questions WHERE explanation_id = $1 ORDER BY created_at ASC',
      [explanation.id]
    );

    const answer = await answerFollowUp({
      explanation,
      history: historyResult.rows,
      question,
    });

    const inserted = await pool.query(
      `INSERT INTO follow_up_questions (explanation_id, user_id, question, answer)
       VALUES ($1, $2, $3, $4) RETURNING id, question, answer, created_at`,
      [explanation.id, req.user.id, question.trim(), answer]
    );

    logFollowUpAsked({ id: inserted.rows[0].id, userId: req.user.id });

    res.status(201).json({ follow_up: inserted.rows[0] });
  } catch (err) {
    next(err);
  }
}

export async function listFollowUps(req, res, next) {
  try {
    const explanation = await getOwnedExplanation(req.params.id, req.user.id);

    const result = await pool.query(
      'SELECT id, question, answer, created_at FROM follow_up_questions WHERE explanation_id = $1 ORDER BY created_at ASC',
      [explanation.id]
    );

    res.json({ explanation, follow_ups: result.rows });
  } catch (err) {
    next(err);
  }
}