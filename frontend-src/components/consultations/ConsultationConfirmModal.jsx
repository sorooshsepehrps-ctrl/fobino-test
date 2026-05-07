import { formatMoney, toHours } from '../../utils.js';
import { calculateSummary } from './ConsultationPaymentSummary.jsx';

export default function ConsultationConfirmModal({ open, type = 'online', form, remainingMinutes, loading, onClose, onConfirm }) {
  if (!open) return null;
  const summary = calculateSummary(form?.durationMinutes, remainingMinutes);
  const isOnline = type === 'online';
  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal-card modal-card--small" role="dialog" aria-modal="true" aria-labelledby="consultation-confirm-title">
        <button type="button" className="modal-close" onClick={onClose} aria-label="بستن">×</button>
        <h2 id="consultation-confirm-title">{isOnline ? 'ثبت مشاوره آنلاین؟' : 'ثبت مشاوره حضوری؟'}</h2>
        {isOnline ? (
          <div className="consultation-payment-summary consultation-payment-summary--modal">
            <span>مدت: {new Intl.NumberFormat('fa-IR').format(toHours(form?.durationMinutes))} ساعت</span>
            <span>سهمیه رایگان مصرفی: {new Intl.NumberFormat('fa-IR').format(toHours(summary.freeMinutes))} ساعت</span>
            <strong>مبلغ قابل پرداخت از کیف پول: {formatMoney(summary.paidAmount)}</strong>
          </div>
        ) : <p>این درخواست پرداخت آنلاین ندارد و تیم فوبینو هماهنگی و پرداخت‌های احتمالی را آفلاین پیگیری می‌کند.</p>}
        <div className="modal-actions">
          <button type="button" className="btn btn--muted" onClick={onClose} disabled={loading}>بازگشت</button>
          <button type="button" className="btn btn--danger" onClick={onConfirm} disabled={loading}>{loading ? 'در حال ثبت...' : 'ثبت درخواست'}</button>
        </div>
      </section>
    </div>
  );
}
