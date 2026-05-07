import { useState } from 'react';

export default function LevelThreeVisitRequestForm({ verification, onSubmit, disabled }) {
  const existing = verification?.levels?.level3?.visitRequest || {};
  const [form, setForm] = useState({
    productionName: existing.productionName || verification?.production?.name || '',
    province: existing.address?.province || verification?.production?.address?.province || '',
    city: existing.address?.city || verification?.production?.address?.city || '',
    street: existing.address?.street || verification?.production?.address?.street || '',
    coordinatorName: existing.coordinatorName || '',
    coordinatorPhone: existing.coordinatorPhone || verification?.production?.phone || '',
    preferredDates: '',
    workingHours: existing.workingHours || '',
    notes: existing.notes || '',
  });
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const visitRequest = {
    productionName: form.productionName,
    address: { province: form.province, city: form.city, street: form.street },
    coordinatorName: form.coordinatorName,
    coordinatorPhone: form.coordinatorPhone,
    preferredDates: form.preferredDates.split(',').map((date) => date.trim()).filter(Boolean),
    workingHours: form.workingHours,
    notes: form.notes,
  };
  return (
    <div className="verification-form-grid">
      <label>نام تولیدی<input value={form.productionName} onChange={(event) => update('productionName', event.target.value)} /></label>
      <label>استان<input value={form.province} onChange={(event) => update('province', event.target.value)} /></label>
      <label>شهر<input value={form.city} onChange={(event) => update('city', event.target.value)} /></label>
      <label className="wide">آدرس بازدید<input value={form.street} onChange={(event) => update('street', event.target.value)} /></label>
      <label>مسئول هماهنگی<input value={form.coordinatorName} onChange={(event) => update('coordinatorName', event.target.value)} /></label>
      <label>شماره تماس<input value={form.coordinatorPhone} onChange={(event) => update('coordinatorPhone', event.target.value)} /></label>
      <label className="wide">تاریخ‌های پیشنهادی، جداشده با ویرگول<input value={form.preferredDates} onChange={(event) => update('preferredDates', event.target.value)} placeholder="2026-05-20, 2026-05-21" /></label>
      <label>ساعت کاری<input value={form.workingHours} onChange={(event) => update('workingHours', event.target.value)} /></label>
      <label className="wide">توضیحات هماهنگی<textarea value={form.notes} onChange={(event) => update('notes', event.target.value)} /></label>
      <div className="verification-actions wide"><button type="button" className="btn btn--danger" onClick={() => onSubmit(visitRequest)} disabled={disabled}>درخواست بازدید حضوری</button></div>
    </div>
  );
}
