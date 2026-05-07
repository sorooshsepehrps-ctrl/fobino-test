export default function ConsultationHero({ onSubscriptionClick }) {
  return (
    <section className="subscription-hero consultation-hero">
      <div>
        <span className="subscription-eyebrow">پشتیبانی تخصصی فوبینو</span>
        <h1>درخواست مشاوره</h1>
        <p>مشاوره آنلاین با سهمیه رایگان اشتراک و مشاوره حضوری برای تولیدکنندگان را از این صفحه ثبت و پیگیری کنید.</p>
      </div>
      <div className="subscription-hero__actions">
        <button type="button" className="btn btn--light" onClick={onSubscriptionClick}>مشاهده اشتراک‌ها</button>
      </div>
    </section>
  );
}
