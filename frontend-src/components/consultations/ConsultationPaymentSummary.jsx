import { formatMoney, toHours } from '../../utils.js';

export const PRICE_PER_HOUR = 10_000_000;

export function calculateSummary(durationMinutes, remainingMinutes) {
  const duration = Number(durationMinutes || 0);
  const freeMinutes = Math.min(duration, Math.max(0, Number(remainingMinutes || 0)));
  const paidMinutes = Math.max(0, duration - freeMinutes);
  return {
    grossAmount: Math.round((duration / 60) * PRICE_PER_HOUR),
    freeMinutes,
    paidMinutes,
    paidAmount: Math.round((paidMinutes / 60) * PRICE_PER_HOUR),
  };
}

export default function ConsultationPaymentSummary({ durationMinutes, remainingMinutes }) {
  const summary = calculateSummary(durationMinutes, remainingMinutes);
  return (
    <div className="consultation-payment-summary">
      <span>مدت: {new Intl.NumberFormat('fa-IR').format(toHours(durationMinutes))} ساعت</span>
      <span>سهمیه رایگان: {new Intl.NumberFormat('fa-IR').format(toHours(summary.freeMinutes))} ساعت</span>
      <strong>قابل پرداخت: {formatMoney(summary.paidAmount)}</strong>
    </div>
  );
}
