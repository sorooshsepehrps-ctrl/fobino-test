import { formatDate, formatMoney, toHours } from '../../utils.js';
import ConsultationRequestStatusBadge from './ConsultationRequestStatusBadge.jsx';

export default function ConsultationRequestsList({ requests = [] }) {
  return (
    <section className="verification-level-card consultation-requests-list">
      <header><div><h2>درخواست‌های من</h2><p>آخرین وضعیت درخواست‌های مشاوره شما در این بخش نمایش داده می‌شود.</p></div></header>
      {!requests.length ? <p className="file-preview-empty">هنوز درخواستی ثبت نشده است.</p> : (
        <div className="consultation-request-items">
          {requests.map((request) => (
            <article className="consultation-request-item" key={request._id || request.id}>
              <div>
                <strong>{request.type === 'in_person' ? 'مشاوره حضوری' : 'مشاوره آنلاین'} · {request.topic || 'سایر'}</strong>
                <p>{formatDate(request.createdAt)} · {request.durationMinutes ? `${new Intl.NumberFormat('fa-IR').format(toHours(request.durationMinutes))} ساعت` : 'پیگیری آفلاین'} · پرداختی {formatMoney(request.pricing?.paidAmount || 0)}</p>
                {request.admin?.publicNote && <small>{request.admin.publicNote}</small>}
              </div>
              <ConsultationRequestStatusBadge status={request.status} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
