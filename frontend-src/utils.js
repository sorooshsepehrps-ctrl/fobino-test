export function formatMoney(amount, currency = 'IRR') {
  const value = Number(amount || 0);
  const label = currency === 'IRR' ? 'ریال' : currency;
  return `${new Intl.NumberFormat('fa-IR').format(value)} ${label}`;
}

export function formatDate(date) {
  if (!date) return '—';
  return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(new Date(date));
}

export function daysUntil(date) {
  if (!date) return null;
  const remaining = Math.ceil((new Date(date).getTime() - Date.now()) / 86_400_000);
  return Math.max(0, remaining);
}

export function toHours(minutes) {
  return Math.floor(Number(minutes || 0) / 60);
}

export function normalizePlanName(plan) {
  if (!plan) return '';
  if (typeof plan === 'string') return plan.toLowerCase();
  return String(plan.name || plan.key || '').toLowerCase();
}
