import { toHours } from '../../utils.js';

export default function ConsultationQuotaCard({ quota, remainingMinutes = 0, inPersonEligible }) {
  const included = quota?.onlineIncludedMinutes || 0;
  return (
    <section className="current-card consultation-quota-card">
      <div className="current-card__main">
        <div>
          <span className="subscription-eyebrow">سهمیه مشاوره</span>
          <h2>{new Intl.NumberFormat('fa-IR').format(toHours(remainingMinutes))} ساعت رایگان باقی مانده</h2>
          <p>از مجموع {new Intl.NumberFormat('fa-IR').format(toHours(included))} ساعت مشاوره آنلاین رایگان اشتراک.</p>
        </div>
        <span className="trust-badge trust-badge--producer">{inPersonEligible ? 'مشاوره حضوری فعال' : 'حضوری ویژه تولیدکننده'}</span>
      </div>
      <div className="current-card__meters">
        <div className="entitlement-meter"><strong>رزرو شده</strong><p>{new Intl.NumberFormat('fa-IR').format(toHours(quota?.onlineReservedMinutes || 0))} ساعت</p></div>
        <div className="entitlement-meter"><strong>مصرف شده</strong><p>{new Intl.NumberFormat('fa-IR').format(toHours(quota?.onlineConsumedMinutes || 0))} ساعت</p></div>
      </div>
    </section>
  );
}
