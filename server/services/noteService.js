import { query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

export async function listNotes(userId, { search, sort = 'updated_at', page = 1, limit = 50 }) {
  let where = 'WHERE user_id = $1';
  const params = [userId];
  let idx = 2;

  if (search) {
    where += ` AND (title ILIKE $${idx} OR plain_text ILIKE $${idx})`;
    params.push(`%${search}%`);
    idx++;
  }

  const orderBy = sort === 'title' ? 'title ASC' : 'is_pinned DESC, updated_at DESC';
  const offset = (page - 1) * limit;
  params.push(limit, offset);

  const { rows } = await query(
    `SELECT * FROM notes ${where} ORDER BY ${orderBy} LIMIT $${idx} OFFSET $${idx + 1}`,
    params
  );
  return rows;
}

export async function createNote(userId, data = {}) {
  const { rows } = await query(
    `INSERT INTO notes (user_id, title, content, plain_text, tags)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [userId, data.title || 'Untitled Note', data.content || null, data.plainText || '', data.tags || []]
  );
  return rows[0];
}

export async function getNote(noteId, userId) {
  const { rows } = await query('SELECT * FROM notes WHERE id = $1 AND user_id = $2', [noteId, userId]);
  if (rows.length === 0) throw new AppError('Note not found', 404, 'NOT_FOUND');
  return rows[0];
}

export async function updateNote(noteId, userId, data) {
  const existing = await getNote(noteId, userId);
  const plainText = data.content?.content?.map(n => n.content?.map(c => c.text).join('')).join('\n') || existing.plain_text || '';

  const { rows } = await query(
    `UPDATE notes SET title = $1, content = $2, plain_text = $3, tags = $4, is_pinned = $5, updated_at = NOW()
     WHERE id = $6 AND user_id = $7 RETURNING *`,
    [
      data.title ?? existing.title,
      data.content ?? existing.content,
      plainText,
      data.tags ?? existing.tags,
      data.isPinned ?? existing.is_pinned,
      noteId, userId,
    ]
  );
  return rows[0];
}

export async function deleteNote(noteId, userId) {
  const { rowCount } = await query('DELETE FROM notes WHERE id = $1 AND user_id = $2', [noteId, userId]);
  if (rowCount === 0) throw new AppError('Note not found', 404, 'NOT_FOUND');
}

export async function togglePin(noteId, userId) {
  const { rows } = await query(
    'UPDATE notes SET is_pinned = NOT is_pinned, updated_at = NOW() WHERE id = $1 AND user_id = $2 RETURNING *',
    [noteId, userId]
  );
  if (rows.length === 0) throw new AppError('Note not found', 404, 'NOT_FOUND');
  return rows[0];
}
