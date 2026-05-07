import UserTrustBadges from '../common/UserTrustBadges.jsx';
import { daysUntil, formatDate, normalizePlanName, toHours } from '../../utils.js';
import SubscriptionEntitlementMeter from './SubscriptionEntitlementMeter.jsx';

function PlanBadge({ plan, badges }) {
  if (plan === 'producer' || plan === 'vip') return <UserTrustBadges badges={badges} compact />;
  return <span className="trust-badge trust-badge--free">رایگان</span>;
}

export default function CurrentSubscriptionCard({ subscription, plans, onPurchasePlan, onProducerVerification }) {
  const planName = normalizePlanName(subscription?.plan) || 'free';
  const isActivePaid = subscription?.status === 'active' && ['vip', 'producer'].includes(planName);
  const activePlan = plans.find((plan) => normalizePlanName(plan) === planName);
  const totalContacts = Number(subscription?.usageLimit ?? subscription?.contactAccessLimit ?? activePlan?.accessToBuyPosts ?? 0);
  const usedContacts = Number(subscription?.usage?.contactsUsed ?? subscription?.usedContacts ?? 0);
  const quota = subscription?.consultationQuota || {};
  const includedMinutes = Number(quota.onlineIncludedMinutes ?? activePlan?.consultationOnlineIncludedMinutes ?? 0);
  const reserved = Number(quota.onlineReservedMinutes ?? 0);
  const consumed = Number(quota.onlineConsumedMinutes ?? 0);
  const remaining = Math.max(0, includedMinutes - reserved - consumed);
  const producerLevel = Number(subscription?.badges?.producer?.verificationLevel ?? subscription?.producerVerificationLevel ?? 0);
  const badges = subscription?.badges || {
    vip: {
      active: isActivePaid && planName === 'vip',
      label: 'VIP',
      expiresAt: subscription?.endDate || null,
    },
    producer: {
      active: isActivePaid && planName === 'producer',
      verificationLevel: producerLevel,
      stars: [0, 1, 2].map((index) => index < producerLevel),
      label: producerLevel > 0 ? `تولیدکننده سطح ${producerLevel}` : 'تولیدکننده',
      status: producerLevel > 0 ? 'approved' : 'not_started',
    },
  };

  return (
    <section className="current-card" aria-labelledby="current-subscription-title">
      <div className="current-card__main">
        <div>
          <span className="subscription-eyebrow">وضعیت فعلی</span>
          <h2 id="current-subscription-title">
            {isActivePaid ? `اشتراک ${activePlan?.nameFa || planName}` : 'شما در حال حاضر اشتراک فعال ندارید.'}
          </h2>
          <p>
            {isActivePaid
              ? `از ${formatDate(subscription.startDate)} تا ${formatDate(subscription.endDate)} · ${new Intl.NumberFormat('fa-IR').format(daysUntil(subscription.endDate) ?? 0)} روز باقی‌مانده`
              : 'برای فعال‌سازی دسترسی تماس، نشان اعتماد و مشاوره تخصصی یکی از پلن‌ها را انتخاب کنید.'}
          </p>
        </div>
        <PlanBadge plan={isActivePaid ? planName : 'free'} badges={badges} />
      </div>

      {isActivePaid ? (
        <div className="current-card__meters">
          <SubscriptionEntitlementMeter label="سهمیه تماس" used={usedContacts} total={totalContacts || 85} suffix="مورد" helper="مصرف سهمیه بر اساس دوره مصرف فعلی محاسبه می‌شود." />
          <SubscriptionEntitlementMeter label="مشاوره آنلاین" used={toHours(includedMinutes - remaining)} total={toHours(includedMinutes)} suffix="ساعت" helper={`${new Intl.NumberFormat('fa-IR').format(toHours(remaining))} ساعت رایگان باقی مانده است.`} />
        </div>
      ) : (
        <div className="current-card__actions">
          <button type="button" className="btn btn--primary" onClick={() => onPurchasePlan('vip')}>خرید اشتراک VIP</button>
          <button type="button" className="btn btn--danger" onClick={() => onPurchasePlan('producer')}>خرید اشتراک تولیدکننده</button>
        </div>
      )}

      {planName === 'producer' && isActivePaid && producerLevel === 0 && (
        <div className="inline-warning">
          برای نمایش ستاره تولیدکننده، احراز تولیدکننده را شروع کنید.
          <button type="button" onClick={onProducerVerification}>تکمیل احراز تولیدکننده</button>
        </div>
      )}

      {planName === 'producer' && isActivePaid && (
        <div className="current-card__eligible">مشاوره حضوری برای اشتراک تولیدکننده فعال است.</div>
      )}
    </section>
  );
}
