import { formatMoney } from '../../utils.js';
import PlanFeatureList from './PlanFeatureList.jsx';
import ProducerSubscriptionNotice from './ProducerSubscriptionNotice.jsx';

export default function PlanCard({ plan, currentPlan, onPurchase }) {
  const name = (plan.name || plan.key || '').toLowerCase();
  const isCurrent = currentPlan === name;
  const isProducer = name === 'producer';

  return (
    <article className={`plan-card plan-card--${name} ${isCurrent ? 'plan-card--current' : ''}`}>
      <div className="plan-card__header">
        <div>
          <span className="plan-card__badge">{isProducer ? 'تولیدکننده' : 'VIP'}</span>
          <h3>{plan.nameFa || plan.title || plan.name}</h3>
        </div>
        {isCurrent && <span className="current-pill">اشتراک فعلی</span>}
      </div>

      <div className="plan-card__price">
        <strong>{formatMoney(plan.price, plan.currency || 'IRR')}</strong>
        <span>پرداخت سالانه · {new Intl.NumberFormat('fa-IR').format(plan.duration || 365)} روز</span>
      </div>

      <div className="plan-card__quota">
        <span>۸۵ دسترسی تماس</span>
        <span>{new Intl.NumberFormat('fa-IR').format((plan.consultationOnlineIncludedMinutes || 0) / 60)} ساعت مشاوره آنلاین</span>
      </div>

      <PlanFeatureList features={plan.features || []} />
      {isProducer && <ProducerSubscriptionNotice compact />}

      <button
        type="button"
        className={`btn ${isCurrent ? 'btn--muted' : 'btn--danger'} btn--block`}
        disabled={isCurrent}
        onClick={() => onPurchase(plan)}
      >
        {isCurrent ? 'فعال است' : `خرید اشتراک ${isProducer ? 'تولیدکننده' : 'VIP'}`}
      </button>
    </article>
  );
}
