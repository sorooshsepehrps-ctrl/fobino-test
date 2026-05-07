import { useState } from 'react';
import FilePreviewGrid from './FilePreviewGrid.jsx';

export default function LevelOneProductionPhotosForm({ verification, onSaveDraft, onUploadPhotos, onSubmit, disabled }) {
  const production = verification?.production || {};
  const [form, setForm] = useState({
    name: production.name || '',
    province: production.address?.province || '',
    city: production.address?.city || '',
    street: production.address?.street || '',
    postalCode: production.address?.postalCode || '',
    phone: production.phone || '',
    description: production.description || '',
  });
  const [files, setFiles] = useState([]);

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function buildProduction() {
    return {
      name: form.name,
      address: {
        province: form.province,
        city: form.city,
        street: form.street,
        postalCode: form.postalCode,
      },
      phone: form.phone,
      description: form.description,
    };
  }

  return (
    <div className="verification-form-grid">
      <label>نام تولیدی<input value={form.name} onChange={(event) => update('name', event.target.value)} /></label>
      <label>استان<input value={form.province} onChange={(event) => update('province', event.target.value)} /></label>
      <label>شهر<input value={form.city} onChange={(event) => update('city', event.target.value)} /></label>
      <label className="wide">آدرس کامل<input value={form.street} onChange={(event) => update('street', event.target.value)} /></label>
      <label>کد پستی<input value={form.postalCode} onChange={(event) => update('postalCode', event.target.value)} /></label>
      <label>شماره تماس هماهنگی<input value={form.phone} onChange={(event) => update('phone', event.target.value)} /></label>
      <label className="wide">توضیح کوتاه<textarea value={form.description} onChange={(event) => update('description', event.target.value)} /></label>
      <label className="wide">عکس‌های تولیدی<input type="file" accept="image/*" multiple onChange={(event) => setFiles(event.target.files)} /></label>
      <FilePreviewGrid files={verification?.levels?.level1?.photos || []} emptyText="حداقل ۳ و حداکثر ۱۰ عکس آپلود کنید." />
      <div className="verification-actions wide">
        <button type="button" className="btn btn--primary" onClick={() => onSaveDraft(buildProduction())} disabled={disabled}>ذخیره پیش‌نویس</button>
        <button type="button" className="btn btn--muted" onClick={() => onUploadPhotos(files)} disabled={disabled || !files.length}>آپلود عکس‌ها</button>
        <button type="button" className="btn btn--danger" onClick={onSubmit} disabled={disabled}>ارسال برای بررسی</button>
      </div>
    </div>
  );
}
