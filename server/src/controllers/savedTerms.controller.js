import { pool } from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';
import { isNonEmptyString } from '../utils/validate.js';
import { indexSavedTermInBackground } from '../services/searchIndex.js';
import { logTermSaved } from '../services/usageEvents.js';

export async function createSavedTerm(req, res, next) {
  try {
    const { explanation_id, term, meaning } = req.body;
    if (!isNonEmptyString(term, 255)) throw new AppError('term is required.');
    if (!isNonEmptyString(meaning, 5000)) throw new AppError('meaning is required.');

    const result = await pool.query(
      `INSERT INTO saved_terms (user_id, explanation_id, term, meaning)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [req.user.id, explanation_id || null, term.trim(), meaning.trim()]
    );

    indexSavedTermInBackground(result.rows[0]);

    logTermSaved(result.rows[0]);

    res.status(201).json({ saved_term: result.rows[0] });
  } catch (err) {
    next(err);
  }
}

export async function listSavedTerms(req, res, next) {
  try {
    const result = await pool.query(
      'SELECT * FROM saved_terms WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json({ saved_terms: result.rows });
  } catch (err) {
    next(err);
  }
}

export async function deleteSavedTerm(req, res, next) {
  try {
    const result = await pool.query(
      'DELETE FROM saved_terms WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );
    if (!result.rows[0]) throw new AppError('Saved term not found.', 404);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}
