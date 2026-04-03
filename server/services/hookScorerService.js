import { anthropic } from '../config/claude.js';
import { query } from '../config/db.js';
import { buildHookScoringPrompt } from '../prompts/hookScoringPrompt.js';
import { AppError } from '../utils/AppError.js';
import { logger } from '../utils/logger.js';

export async function scoreHook(userId, hookText, sourceType = 'manual', sourceId = null) {
  if (!hookText?.trim()) {
    throw new AppError('Hook text is required', 400, 'VALIDATION_ERROR');
  }

  const prompt = buildHookScoringPrompt(hookText.trim());

  try {
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content[0].text;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Could not parse hook scoring response');

    const result = JSON.parse(jsonMatch[0]);

    // Save to database
    const { rows } = await query(
      `INSERT INTO hook_scores (user_id, hook_text, score, feedback, suggestions, source_type, source_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [
        userId, hookText.trim(), result.score, result.feedback,
        result.suggestions || [], sourceType, sourceId,
      ]
    );

    return { ...rows[0], strengths: result.strengths, weaknesses: result.weaknesses };
  } catch (err) {
    if (err instanceof AppError) throw err;
    logger.error('Hook scoring failed:', err);
    throw new AppError('Hook scoring failed', 500, 'SCORING_FAILED');
  }
}

export async function listHookScores(userId, { sort = 'created_at', order = 'desc', limit = 50 }) {
  const validSorts = ['score', 'created_at'];
  const validOrders = ['asc', 'desc'];
  const sortCol = validSorts.includes(sort) ? sort : 'created_at';
  const sortOrder = validOrders.includes(order) ? order.toUpperCase() : 'DESC';

  const { rows } = await query(
    `SELECT * FROM hook_scores WHERE user_id = $1 ORDER BY ${sortCol} ${sortOrder} LIMIT $2`,
    [userId, limit]
  );
  return rows;
}

export async function getHookScore(hookId, userId) {
  const { rows } = await query('SELECT * FROM hook_scores WHERE id = $1 AND user_id = $2', [hookId, userId]);
  if (rows.length === 0) throw new AppError('Hook score not found', 404, 'NOT_FOUND');
  return rows[0];
}

export async function deleteHookScore(hookId, userId) {
  const { rowCount } = await query('DELETE FROM hook_scores WHERE id = $1 AND user_id = $2', [hookId, userId]);
  if (rowCount === 0) throw new AppError('Hook score not found', 404, 'NOT_FOUND');
}

export async function scoreFromSwipeFile(userId, swipeFileId) {
  const { rows } = await query('SELECT hook_text FROM swipe_file WHERE id = $1 AND user_id = $2', [swipeFileId, userId]);
  if (rows.length === 0 || !rows[0].hook_text) throw new AppError('No hook found for this entry', 404, 'NOT_FOUND');
  return scoreHook(userId, rows[0].hook_text, 'swipe_file', swipeFileId);
}
