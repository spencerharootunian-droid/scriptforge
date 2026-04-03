import client from './client';

export async function registerUser({ email, password, displayName }) {
  const { data } = await client.post('/auth/register', { email, password, displayName });
  return data;
}

export async function loginUser({ email, password }) {
  const { data } = await client.post('/auth/login', { email, password });
  return data;
}

export async function refreshToken(token) {
  const { data } = await client.post('/auth/refresh', { refreshToken: token });
  return data;
}

export async function getMe() {
  const { data } = await client.get('/auth/me');
  return data;
}
