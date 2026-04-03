import { query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

export async function listScripts(userId, { folderId, search, sort = 'updated_at', page = 1, limit = 20 }) {
  let where = 'WHERE s.user_id = $1';
  const params = [userId];
  let paramIdx = 2;

  if (folderId) {
    where += ` AND s.folder_id = $${paramIdx}`;
    params.push(folderId);
    paramIdx++;
  }

  if (search) {
    where += ` AND (s.title ILIKE $${paramIdx} OR s.plain_text ILIKE $${paramIdx})`;
    params.push(`%${search}%`);
    paramIdx++;
  }

  const orderBy = sort === 'title' ? 's.title ASC' : 's.updated_at DESC';
  const offset = (page - 1) * limit;

  const countResult = await query(`SELECT COUNT(*) FROM scripts s ${where}`, params);
  const total = parseInt(countResult.rows[0].count, 10);

  params.push(limit, offset);
  const { rows } = await query(
    `SELECT s.*, f.name as folder_name FROM scripts s
     LEFT JOIN folders f ON s.folder_id = f.id
     ${where} ORDER BY ${orderBy}
     LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`,
    params
  );

  return { scripts: rows, total, page: parseInt(page, 10) };
}

export async function createScript(userId, data) {
  const { title, content, folderId, scriptType, tone, tags } = data;
  const plainText = content?.content?.map(n => n.content?.map(c => c.text).join('')).join('\n') || '';
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;

  const { rows } = await query(
    `INSERT INTO scripts (user_id, folder_id, title, content, plain_text, script_type, tone, word_count, tags)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [userId, folderId || null, title || 'Untitled Script', content || null, plainText, scriptType || null, tone || null, wordCount, tags || []]
  );
  return rows[0];
}

export async function getScript(scriptId, userId) {
  const { rows } = await query('SELECT * FROM scripts WHERE id = $1 AND user_id = $2', [scriptId, userId]);
  if (rows.length === 0) throw new AppError('Script not found', 404, 'NOT_FOUND');
  return rows[0];
}

export async function updateScript(scriptId, userId, data) {
  const existing = await getScript(scriptId, userId);
  const title = data.title ?? existing.title;
  const content = data.content ?? existing.content;
  const plainText = content?.content?.map(n => n.content?.map(c => c.text).join('')).join('\n') || existing.plain_text || '';
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;

  const { rows } = await query(
    `UPDATE scripts SET title = $1, content = $2, plain_text = $3, script_type = $4, tone = $5,
     word_count = $6, tags = $7, folder_id = $8, is_favorite = $9, updated_at = NOW()
     WHERE id = $10 AND user_id = $11 RETURNING *`,
    [
      title, content, plainText,
      data.scriptType ?? existing.script_type,
      data.tone ?? existing.tone,
      wordCount,
      data.tags ?? existing.tags,
      data.folderId !== undefined ? data.folderId : existing.folder_id,
      data.isFavorite ?? existing.is_favorite,
      scriptId, userId
    ]
  );
  return rows[0];
}

export async function deleteScript(scriptId, userId) {
  const { rowCount } = await query('DELETE FROM scripts WHERE id = $1 AND user_id = $2', [scriptId, userId]);
  if (rowCount === 0) throw new AppError('Script not found', 404, 'NOT_FOUND');
}

export async function toggleFavorite(scriptId, userId) {
  const { rows } = await query(
    `UPDATE scripts SET is_favorite = NOT is_favorite, updated_at = NOW()
     WHERE id = $1 AND user_id = $2 RETURNING *`,
    [scriptId, userId]
  );
  if (rows.length === 0) throw new AppError('Script not found', 404, 'NOT_FOUND');
  return rows[0];
}
