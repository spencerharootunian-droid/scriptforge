import client from './client';

export async function listNotes(params = {}) {
  const { data } = await client.get('/notes', { params });
  return data.notes;
}

export async function createNote(body = {}) {
  const { data } = await client.post('/notes', body);
  return data.note;
}

export async function getNote(id) {
  const { data } = await client.get(`/notes/${id}`);
  return data.note;
}

export async function updateNote(id, body) {
  const { data } = await client.put(`/notes/${id}`, body);
  return data.note;
}

export async function deleteNote(id) {
  await client.delete(`/notes/${id}`);
}

export async function togglePin(id) {
  const { data } = await client.put(`/notes/${id}/pin`);
  return data.note;
}
