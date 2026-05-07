import PlanCard from './PlanCard.jsx';

export default function PlanComparisonGrid({ plans, currentPlan, onPurchase }) {
  return (
    <section className="plans-section" id="subscription-plans" aria-labelledby="plans-title">
      <div className="section-heading">
        <span>مقایسه پلن‌ها</span>
        <h2 id="plans-title">فقط دو انتخاب روشن: VIP یا تولیدکننده</h2>
        <p>پلن رایگان فقط به‌صورت سیستمی برای کاربران بدون اشتراک فعال باقی می‌ماند و برای فروش نمایش داده نمی‌شود.</p>
      </div>
      <div className="plans-grid">
        {plans.map((plan) => (
          <PlanCard key={plan.name || plan.key} plan={plan} currentPlan={currentPlan} onPurchase={onPurchase} />
        ))}
      </div>
    </section>
  );
}
