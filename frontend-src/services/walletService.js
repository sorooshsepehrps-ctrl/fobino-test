import { apiRequest } from './httpClient.js';

export async function getWalletSummary() {
  const payload = await apiRequest('/wallet/summary');
  const summary = payload?.summary || payload?.wallet || payload?.data?.summary || payload?.data?.wallet || payload?.data || payload || {};
  return {
    balance: Number(summary.balance ?? summary.availableBalance ?? summary.available ?? 0),
    currency: summary.currency || 'IRR',
  };
}
