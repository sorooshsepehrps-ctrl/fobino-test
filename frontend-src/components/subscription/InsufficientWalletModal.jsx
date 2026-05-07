import { formatMoney } from '../../utils.js';

export default function InsufficientWalletModal({ open, plan, walletBalance, onClose, onCharge }) {
  if (!open || !plan) return null;
  const shortage = Math.max(0, Number(plan.price || 0) - Number(walletBalance || 0));

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal-card modal-card--small" role="dialog" aria-modal="true" aria-labelledby="wallet-insufficient-title">
        <button type="button" className="modal-close" onClick={onClose} aria-label="بستن">×</button>
        <span className="modal-icon modal-icon--danger">!</span>
        <h2 id="wallet-insufficient-title">موجودی کیف پول کافی نیست</h2>
        <p>برای پرداخت از کیف پول باید حداقل {formatMoney(shortage, plan.currency || 'IRR')} شارژ کنید.</p>
        <div className="modal-actions">
          <button type="button" className="btn btn--muted" onClick={onClose}>بازگشت</button>
          <button type="button" className="btn btn--danger" onClick={onCharge}>شارژ کیف پول</button>
        </div>
      </section>
    </div>
  );
}
