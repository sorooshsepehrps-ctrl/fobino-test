import { useEffect, useMemo, useState } from 'react';
import { formatMoney } from '../../utils.js';
import PlanFeatureList from './PlanFeatureList.jsx';
import ProducerSubscriptionNotice from './ProducerSubscriptionNotice.jsx';

export default function PurchaseSubscriptionModal({ open, plan, wallet, initialMethod = 'wallet', loading, error, onClose, onConfirm, onInsufficientWallet }) {
  const [method, setMethod] = useState(initialMethod || 'wallet');
  const [confirmClose, setConfirmClose] = useState(false);

  useEffect(() => {
    setMethod(initialMethod || 'wallet');
  }, [initialMethod, plan]);

  const walletCanPay = useMemo(() => Number(wallet?.balance || 0) >= Number(plan?.price || 0), [wallet, plan]);

  if (!open || !plan) return null;
  const isProducer = (plan.name || plan.key) === 'producer';

  function requestClose() {
    if (method) {
      setConfirmClose(true);
      return;
    }
    onClose();
  }

  function submit() {
    if (method === 'wallet' && !walletCanPay) {
      onInsufficientWallet();
      return;
    }
    onConfirm({ plan: plan.name || plan.key, method });
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="purchase-modal-title">
        <button type="button" className="modal-close" onClick={requestClose} aria-label="بستن">×</button>
        <div className="modal-card__header">
          <span className="subscription-eyebrow">خلاصه خرید</span>
          <h2 id="purchase-modal-title">خرید اشتراک {plan.nameFa || plan.name}</h2>
          <p>{formatMoney(plan.price, plan.currency || 'IRR')} · {new Intl.NumberFormat('fa-IR').format(plan.duration || 365)} روز</p>
        </div>

        {isProducer && <ProducerSubscriptionNotice />}

        <div className="modal-section">
          <h3>امکانات پلن</h3>
          <PlanFeatureList features={plan.features || []} />
        </div>

        <div className="modal-section">
          <h3>روش پرداخت</h3>
          <div className="payment-methods">
            <label className={method === 'wallet' ? 'payment-method payment-method--selected' : 'payment-method'}>
              <input type="radio" name="paymentMethod" value="wallet" checked={method === 'wallet'} onChange={() => setMethod('wallet')} />
              <span>
                <strong>پرداخت از کیف پول</strong>
                <small>موجودی: {formatMoney(wallet?.balance, wallet?.currency || 'IRR')}</small>
              </span>
            </label>
            <label className={method === 'zarinpal' ? 'payment-method payment-method--selected' : 'payment-method'}>
              <input type="radio" name="paymentMethod" value="zarinpal" checked={method === 'zarinpal'} onChange={() => setMethod('zarinpal')} />
              <span>
                <strong>پرداخت آنلاین زرین‌پال</strong>
                <small>پس از تایید به درگاه پرداخت منتقل می‌شوید.</small>
              </span>
            </label>
          </div>
        </div>

        {error && <div className="modal-error" role="alert">{error}</div>}

        <div className="modal-actions">
          <button type="button" className="btn btn--muted" onClick={requestClose} disabled={loading}>انصراف</button>
          <button type="button" className="btn btn--danger" onClick={submit} disabled={loading}>
            {loading ? 'در حال پردازش...' : method === 'wallet' && !walletCanPay ? 'شارژ کیف پول' : method === 'wallet' ? 'پرداخت از کیف پول' : 'ادامه به زرین‌پال'}
          </button>
        </div>

        {confirmClose && (
          <div className="nested-confirm" role="alertdialog" aria-modal="true" aria-labelledby="discard-payment-title">
            <div>
              <h3 id="discard-payment-title">خروج از پرداخت؟</h3>
              <p>روش پرداخت انتخاب شده از بین می‌رود و خرید نهایی نمی‌شود.</p>
              <div className="modal-actions">
                <button type="button" className="btn btn--muted" onClick={() => setConfirmClose(false)}>ادامه خرید</button>
                <button type="button" className="btn btn--danger" onClick={onClose}>خروج از پرداخت</button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
