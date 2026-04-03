import { query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

export async function listFolders(userId) {
  const { rows } = await query(
    `SELECT f.*, COUNT(s.id)::int as script_count
     FROM folders f
     LEFT JOIN scripts s ON s.folder_id = f.id
     WHERE f.user_id = $1
     GROUP BY f.id
     ORDER BY f.sort_order, f.name`,
    [userId]
  );
  return rows;
}

export async function createFolder(userId, { name, color }) {
  const { rows } = await query(
    'INSERT INTO folders (user_id, name, color) VALUES ($1, $2, $3) RETURNING *',
    [userId, name, color || '#6B7280']
  );
  return rows[0];
}

export async function updateFolder(folderId, userId, data) {
  const { rows } = await query(
    `UPDATE folders SET name = COALESCE($1, name), color = COALESCE($2, color), updated_at = NOW()
     WHERE id = $3 AND user_id = $4 RETURNING *`,
    [data.name, data.color, folderId, userId]
  );
  if (rows.length === 0) throw new AppError('Folder not found', 404, 'NOT_FOUND');
  return rows[0];
}

export async function deleteFolder(folderId, userId) {
  const { rowCount } = await query('DELETE FROM folders WHERE id = $1 AND user_id = $2', [folderId, userId]);
  if (rowCount === 0) throw new AppError('Folder not found', 404, 'NOT_FOUND');
}
