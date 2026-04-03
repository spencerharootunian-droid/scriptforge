import client from './client';

export async function getContentDna() {
  const { data } = await client.get('/content-dna');
  return data.contentDna;
}

export async function updateContentDna(body) {
  const { data } = await client.put('/content-dna', body);
  return data.contentDna;
}

export async function analyzeContentDna() {
  const { data } = await client.post('/content-dna/analyze');
  return data.contentDna;
}

export async function getInstagramProfile() {
  const { data } = await client.get('/instagram/profile');
  return data.profile;
}

export async function linkInstagram(handle) {
  const { data } = await client.post('/instagram/link', { handle });
  return data.profile;
}

export async function unlinkInstagram() {
  await client.delete('/instagram/link');
}

export async function syncInstagram() {
  const { data } = await client.post('/instagram/sync');
  return data.profile;
}
