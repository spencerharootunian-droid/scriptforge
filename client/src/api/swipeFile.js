import client from './client';

export async function listSwipeEntries(params = {}) {
  const { data } = await client.get('/swipe-file', { params });
  return data;
}

export async function createSwipeEntry(body) {
  const { data } = await client.post('/swipe-file', body);
  return data.entry;
}

export async function getSwipeEntry(id) {
  const { data } = await client.get(`/swipe-file/${id}`);
  return data.entry;
}

export async function updateSwipeEntry(id, body) {
  const { data } = await client.put(`/swipe-file/${id}`, body);
  return data.entry;
}

export async function deleteSwipeEntry(id) {
  await client.delete(`/swipe-file/${id}`);
}

export async function extractFromUrl(url) {
  const { data } = await client.post('/scraper/extract', { url });
  return data;
}

export async function analyzeVirality(body) {
  const { data } = await client.post('/virality/analyze', body);
  return data;
}

export async function analyzeAndSave(swipeFileId) {
  const { data } = await client.post(`/virality/analyze-and-save/${swipeFileId}`);
  return data.entry;
}
