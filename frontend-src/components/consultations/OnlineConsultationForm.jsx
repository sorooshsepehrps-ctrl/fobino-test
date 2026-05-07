import { useState } from 'react';
import ConsultationPaymentSummary from './ConsultationPaymentSummary.jsx';

export default function OnlineConsultationForm({ remainingMinutes, disabled, onSubmit }) {
  const [form, setForm] = useState({ topic: 'export', durationMinutes: 60, description: '', fullName: '', phone: '', companyName: '' });
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const payload = {
    topic: form.topic,
    durationMinutes: Number(form.durationMinutes),
    description: form.description,
    requesterInfo: { fullName: form.fullName, phone: form.phone, companyName: form.companyName },
  };
  return (
    <section className="verification-level-card consultation-form-card">
      <header><div><h2>مشاوره آنلاین</h2><p>هر ساعت مشاوره آنلاین ۱,۰۰۰,۰۰۰ تومان است و ابتدا از سهمیه رایگان کم می‌شود.</p></div></header>
      <div className="verification-form-grid">
        <label>موضوع<select value={form.topic} onChange={(event) => update('topic', event.target.value)}><option value="export">صادرات</option><option value="import">واردات</option><option value="marketing">بازاریابی</option><option value="technical">فنی</option><option value="financial">مالی</option><option value="legal">حقوقی</option><option value="business_development">توسعه کسب‌وکار</option><option value="other">سایر</option></select></label>
        <label>مدت زمان<select value={form.durationMinutes} onChange={(event) => update('durationMinutes', event.target.value)}><option value="60">۱ ساعت</option><option value="120">۲ ساعت</option><option value="180">۳ ساعت</option><option value="300">۵ ساعت</option></select></label>
        <label>نام و نام خانوادگی<input value={form.fullName} onChange={(event) => update('fullName', event.target.value)} /></label>
        <label>شماره تماس<input value={form.phone} onChange={(event) => update('phone', event.target.value)} /></label>
        <label className="wide">نام شرکت / تولیدی<input value={form.companyName} onChange={(event) => update('companyName', event.target.value)} /></label>
        <label className="wide">شرح مسئله<textarea value={form.description} onChange={(event) => update('description', event.target.value)} /></label>
        <ConsultationPaymentSummary durationMinutes={Number(form.durationMinutes)} remainingMinutes={remainingMinutes} />
        <div className="verification-actions wide"><button type="button" className="btn btn--danger" onClick={() => onSubmit(payload)} disabled={disabled}>ثبت مشاوره آنلاین</button></div>
      </div>
    </section>
  );
}
