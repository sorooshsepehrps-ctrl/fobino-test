import ProducerBadge from '../common/ProducerBadge.jsx';

export default function ProducerVerificationHero({ publicLevel = 0, hasProducerSubscription, onBuyProducer }) {
  return (
    <section className="producer-verification-hero">
      <div>
        <span className="subscription-eyebrow">اعتماد عمومی</span>
        <h1>احراز تولیدکننده</h1>
        <p>اطلاعات تولیدی، عکس‌ها، مدارک و درخواست بازدید حضوری را مرحله‌به‌مرحله ارسال کنید تا نشان ستاره‌دار تولیدکننده در فوبینو نمایش داده شود.</p>
        {!hasProducerSubscription && (
          <div className="inline-warning">
            برای نمایش نشان تولیدکننده، ابتدا اشتراک تولیدکننده را تهیه کنید.
            <button type="button" onClick={onBuyProducer}>خرید اشتراک تولیدکننده</button>
          </div>
        )}
      </div>
      <div className="producer-verification-hero__badge">
        <ProducerBadge active level={publicLevel} />
        <strong>سطح فعلی: {new Intl.NumberFormat('fa-IR').format(publicLevel)} / ۳</strong>
      </div>
    </section>
  );
}
