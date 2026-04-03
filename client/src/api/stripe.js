import client from './client';

export async function getSubscription() {
  const { data } = await client.get('/subscription');
  return data.subscription;
}

export async function createCheckout(priceId) {
  const { data } = await client.post('/subscription/checkout', { priceId });
  return data.sessionUrl;
}

export async function createPortal() {
  const { data } = await client.post('/subscription/portal');
  return data.portalUrl;
}

export async function getUsage() {
  const { data } = await client.get('/subscription/usage');
  return data;
}
