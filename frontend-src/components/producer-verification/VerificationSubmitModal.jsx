export default function VerificationSubmitModal({ open, title, checklist = [], confirmText = 'ارسال برای بررسی', loading, onClose, onConfirm }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal-card modal-card--small" role="dialog" aria-modal="true" aria-labelledby="verification-submit-title">
        <button type="button" className="modal-close" onClick={onClose} aria-label="بستن">×</button>
        <h2 id="verification-submit-title">{title}</h2>
        <p>قبل از ارسال، موارد زیر را بررسی کنید. بعد از ارسال، درخواست وارد صف بررسی ادمین می‌شود.</p>
        <ul className="verification-checklist">
          {checklist.map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}
        </ul>
        <div className="modal-actions">
          <button type="button" className="btn btn--muted" onClick={onClose} disabled={loading}>بازگشت</button>
          <button type="button" className="btn btn--danger" onClick={onConfirm} disabled={loading}>{loading ? 'در حال ارسال...' : confirmText}</button>
        </div>
      </section>
    </div>
  );
}
