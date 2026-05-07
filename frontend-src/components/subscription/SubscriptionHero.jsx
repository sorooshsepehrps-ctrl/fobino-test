export default function SubscriptionHero({ onPlansClick, onConsultationsClick, onProducerVerificationClick }) {
  return (
    <section className="subscription-hero" aria-labelledby="subscription-hero-title">
      <div className="subscription-hero__content">
        <span className="subscription-eyebrow">داشبورد فوبینو</span>
        <h1 id="subscription-hero-title">اشتراک‌های فوبینو</h1>
        <p>با اشتراک VIP یا تولیدکننده، دسترسی تماس، نشان اعتماد و مشاوره تخصصی دریافت کنید.</p>
      </div>
      <div className="subscription-hero__actions" aria-label="اقدام‌های سریع اشتراک">
        <button type="button" className="btn btn--light" onClick={onPlansClick}>مشاهده پلن‌ها</button>
        <button type="button" className="btn btn--ghost-light" onClick={onConsultationsClick}>مشاوره‌های من</button>
        <button type="button" className="btn btn--danger" onClick={onProducerVerificationClick}>احراز تولیدکننده</button>
      </div>
    </section>
  );
}
