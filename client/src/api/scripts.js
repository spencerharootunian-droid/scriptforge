import client from './client';

export async function listScripts(params = {}) {
  const { data } = await client.get('/scripts', { params });
  return data;
}

export async function createScript(body) {
  const { data } = await client.post('/scripts', body);
  return data.script;
}

export async function getScript(id) {
  const { data } = await client.get(`/scripts/${id}`);
  return data.script;
}

export async function updateScript(id, body) {
  const { data } = await client.put(`/scripts/${id}`, body);
  return data.script;
}

export async function deleteScript(id) {
  await client.delete(`/scripts/${id}`);
}

export async function toggleFavorite(id) {
  const { data } = await client.put(`/scripts/${id}/favorite`);
  return data.script;
}

export async function listFolders() {
  const { data } = await client.get('/folders');
  return data.folders;
}

export async function createFolder(body) {
  const { data } = await client.post('/folders', body);
  return data.folder;
}

export async function deleteFolder(id) {
  await client.delete(`/folders/${id}`);
}
