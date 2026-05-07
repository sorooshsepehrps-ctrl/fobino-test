import { useState } from 'react';

export default function InPersonConsultationForm({ eligible, disabled, onSubmit, onBuyProducer }) {
  const [form, setForm] = useState({ topic: 'technical', productionName: '', province: '', city: '', street: '', fullName: '', phone: '', description: '', preferredDates: '' });
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const payload = {
    topic: form.topic,
    description: form.description,
    requesterInfo: { fullName: form.fullName, phone: form.phone },
    productionInfo: {
      productionName: form.productionName,
      address: { province: form.province, city: form.city, street: form.street },
      description: `زمان‌های پیشنهادی: ${form.preferredDates}`,
    },
  };

  return (
    <section className={`verification-level-card consultation-form-card ${!eligible ? 'verification-level-card--locked' : ''}`}>
      <header><div><h2>مشاوره حضوری</h2><p>این خدمت فقط برای اشتراک فعال تولیدکننده است و پرداخت آنلاین ندارد.</p></div></header>
      {!eligible ? <div className="inline-warning">برای ثبت مشاوره حضوری اشتراک تولیدکننده لازم است.<button type="button" onClick={onBuyProducer}>خرید اشتراک تولیدکننده</button></div> : (
        <div className="verification-form-grid">
          <label>موضوع<select value={form.topic} onChange={(event) => update('topic', event.target.value)}><option value="technical">فنی</option><option value="marketing">بازاریابی</option><option value="business_development">توسعه کسب‌وکار</option><option value="other">سایر</option></select></label>
          <label>نام تولیدی<input value={form.productionName} onChange={(event) => update('productionName', event.target.value)} /></label>
          <label>استان<input value={form.province} onChange={(event) => update('province', event.target.value)} /></label>
          <label>شهر<input value={form.city} onChange={(event) => update('city', event.target.value)} /></label>
          <label className="wide">آدرس کامل<input value={form.street} onChange={(event) => update('street', event.target.value)} /></label>
          <label>مسئول هماهنگی<input value={form.fullName} onChange={(event) => update('fullName', event.target.value)} /></label>
          <label>شماره تماس<input value={form.phone} onChange={(event) => update('phone', event.target.value)} /></label>
          <label className="wide">زمان‌های پیشنهادی<input value={form.preferredDates} onChange={(event) => update('preferredDates', event.target.value)} /></label>
          <label className="wide">شرح نیاز<textarea value={form.description} onChange={(event) => update('description', event.target.value)} /></label>
          <div className="verification-actions wide"><button type="button" className="btn btn--danger" onClick={() => onSubmit(payload)} disabled={disabled}>ثبت مشاوره حضوری</button></div>
        </div>
      )}
    </section>
  );
}
