import { query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

export async function listEntries(userId, { platform, tags, search, page = 1, limit = 20 }) {
  let where = 'WHERE user_id = $1';
  const params = [userId];
  let idx = 2;

  if (platform) {
    where += ` AND platform = $${idx}`;
    params.push(platform);
    idx++;
  }

  if (search) {
    where += ` AND (title ILIKE $${idx} OR transcript ILIKE $${idx} OR hook_text ILIKE $${idx})`;
    params.push(`%${search}%`);
    idx++;
  }

  const offset = (page - 1) * limit;
  const countResult = await query(`SELECT COUNT(*) FROM swipe_file ${where}`, params);
  const total = parseInt(countResult.rows[0].count, 10);

  params.push(limit, offset);
  const { rows } = await query(
    `SELECT * FROM swipe_file ${where} ORDER BY created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`,
    params
  );

  return { entries: rows, total, page: parseInt(page, 10) };
}

export async function createEntry(userId, data) {
  const { rows } = await query(
    `INSERT INTO swipe_file (user_id, source_url, platform, title, creator_name, thumbnail_url, transcript, hook_text, caption, hashtags, notes, tags, metrics, virality_score, virality_analysis, scraped_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW())
     RETURNING *`,
    [
      userId, data.sourceUrl, data.platform, data.title, data.creatorName,
      data.thumbnailUrl, data.transcript, data.hookText, data.caption,
      data.hashtags || [], data.notes || null, data.tags || [],
      data.metrics ? JSON.stringify(data.metrics) : null,
      data.viralityScore || null,
      data.viralityAnalysis ? JSON.stringify(data.viralityAnalysis) : null,
    ]
  );
  return rows[0];
}

export async function getEntry(entryId, userId) {
  const { rows } = await query('SELECT * FROM swipe_file WHERE id = $1 AND user_id = $2', [entryId, userId]);
  if (rows.length === 0) throw new AppError('Entry not found', 404, 'NOT_FOUND');
  return rows[0];
}

export async function updateEntry(entryId, userId, data) {
  const existing = await getEntry(entryId, userId);
  const { rows } = await query(
    `UPDATE swipe_file SET notes = $1, tags = $2, virality_score = $3, virality_analysis = $4, updated_at = NOW()
     WHERE id = $5 AND user_id = $6 RETURNING *`,
    [
      data.notes ?? existing.notes,
      data.tags ?? existing.tags,
      data.viralityScore ?? existing.virality_score,
      data.viralityAnalysis ? JSON.stringify(data.viralityAnalysis) : existing.virality_analysis,
      entryId, userId,
    ]
  );
  return rows[0];
}

export async function deleteEntry(entryId, userId) {
  const { rowCount } = await query('DELETE FROM swipe_file WHERE id = $1 AND user_id = $2', [entryId, userId]);
  if (rowCount === 0) throw new AppError('Entry not found', 404, 'NOT_FOUND');
}
