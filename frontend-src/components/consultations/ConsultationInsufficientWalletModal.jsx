import { formatMoney } from '../../utils.js';

export default function ConsultationInsufficientWalletModal({ open, amount = 0, onClose, onCharge }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal-card modal-card--small" role="dialog" aria-modal="true" aria-labelledby="consultation-wallet-title">
        <button type="button" className="modal-close" onClick={onClose} aria-label="بستن">×</button>
        <h2 id="consultation-wallet-title">موجودی کیف پول کافی نیست</h2>
        <p>برای ثبت این مشاوره باید کیف پول خود را حداقل به مبلغ {formatMoney(amount)} شارژ کنید.</p>
        <div className="modal-actions">
          <button type="button" className="btn btn--muted" onClick={onClose}>بازگشت</button>
          <button type="button" className="btn btn--danger" onClick={onCharge}>شارژ کیف پول</button>
        </div>
      </section>
    </div>
  );
}
