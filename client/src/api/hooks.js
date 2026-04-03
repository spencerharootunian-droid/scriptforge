import client from './client';

export async function scoreHook(hookText) {
  const { data } = await client.post('/hooks/score', { hookText });
  return data;
}

export async function listHookScores(params = {}) {
  const { data } = await client.get('/hooks', { params });
  return data.hooks;
}

export async function getHookScore(id) {
  const { data } = await client.get(`/hooks/${id}`);
  return data.hook;
}

export async function deleteHookScore(id) {
  await client.delete(`/hooks/${id}`);
}

export async function scoreFromSwipe(swipeFileId) {
  const { data } = await client.post(`/hooks/from-swipe/${swipeFileId}`);
  return data;
}
