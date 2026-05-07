import { useState } from 'react';

export default function AdminActionModal({ open, title, description, fields = [], loading, onClose, onSubmit }) {
  const [form, setForm] = useState({});
  if (!open) return null;

  function update(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal-card modal-card--small" role="dialog" aria-modal="true" aria-labelledby="admin-action-title">
        <button type="button" className="modal-close" onClick={onClose} aria-label="بستن">×</button>
        <h2 id="admin-action-title">{title}</h2>
        {description && <p>{description}</p>}
        <div className="admin-action-fields">
          {fields.map((field) => (
            <label key={field.name}>
              {field.label}
              {field.type === 'textarea'
                ? <textarea value={form[field.name] || ''} onChange={(event) => update(field.name, event.target.value)} />
                : <input type={field.type || 'text'} value={form[field.name] || ''} onChange={(event) => update(field.name, event.target.value)} />}
            </label>
          ))}
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn--muted" disabled={loading} onClick={onClose}>بازگشت</button>
          <button type="button" className="btn btn--danger" disabled={loading} onClick={() => onSubmit(form)}>{loading ? 'در حال انجام...' : 'انجام اقدام'}</button>
        </div>
      </section>
    </div>
  );
}
