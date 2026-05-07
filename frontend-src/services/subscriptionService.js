import { apiRequest } from './httpClient.js';

function unwrapList(payload, keys) {
  for (const key of keys) {
    if (Array.isArray(payload?.[key])) return payload[key];
    if (Array.isArray(payload?.data?.[key])) return payload.data[key];
  }
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  const objectPayload = payload?.plans || payload?.data?.plans || payload?.subscriptionPlans || payload?.data?.subscriptionPlans;
  if (objectPayload && typeof objectPayload === 'object') return Object.values(objectPayload);
  return [];
}

function unwrapObject(payload, keys) {
  for (const key of keys) {
    if (payload?.[key] && typeof payload[key] === 'object') return payload[key];
    if (payload?.data?.[key] && typeof payload.data[key] === 'object') return payload.data[key];
  }
  if (payload?.data && typeof payload.data === 'object') return payload.data;
  return payload || {};
}

export async function getSubscriptionPlans() {
  const payload = await apiRequest('/subscriptions/plans');
  return unwrapList(payload, ['plans', 'subscriptionPlans']).filter((plan) => plan?.isPurchasable !== false);
}

export async function getMySubscription() {
  const payload = await apiRequest('/subscriptions/my');
  return unwrapObject(payload, ['subscription', 'currentSubscription']);
}

export async function purchaseSubscription({ plan, method, returnTo }) {
  const payload = await apiRequest('/subscriptions/purchase', {
    method: 'POST',
    body: JSON.stringify({ plan, paymentMethod: method, returnTo }),
  });
  return unwrapObject(payload, ['purchase', 'payment', 'subscription']);
}
