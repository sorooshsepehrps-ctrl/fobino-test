import { formatMoney, toHours } from '../../../utils.js';
import ConsultationRequestStatusBadge from '../../consultations/ConsultationRequestStatusBadge.jsx';

export default function AdminConsultationDetail({ request, onAction }) {
  if (!request) return <section className="admin-detail"><p className="file-preview-empty">یک درخواست را انتخاب کنید.</p></section>;
  return (
    <section className="admin-detail">
      <header>
        <div>
          <h2>{request.type === 'in_person' ? 'مشاوره حضوری' : 'مشاوره آنلاین'} · {request.topic || 'سایر'}</h2>
          <p>{request.user?.fullName || request.user?.username || 'کاربر'} · {request.requesterInfo?.phone || 'بدون شماره'}</p>
        </div>
        <ConsultationRequestStatusBadge status={request.status} />
      </header>
      <div className="admin-detail-grid">
        <div><strong>مدت</strong><span>{request.durationMinutes ? `${new Intl.NumberFormat('fa-IR').format(toHours(request.durationMinutes))} ساعت` : 'پیگیری آفلاین'}</span></div>
        <div><strong>پرداختی</strong><span>{formatMoney(request.pricing?.paidAmount || 0)}</span></div>
        <div><strong>سهمیه رایگان</strong><span>{new Intl.NumberFormat('fa-IR').format(toHours(request.pricing?.freeMinutesReserved || 0))} ساعت</span></div>
        <div><strong>وضعیت پرداخت</strong><span>{request.payment?.status || '—'}</span></div>
      </div>
      <p className="file-preview-empty">{request.description || request.productionInfo?.description || 'توضیحی ثبت نشده است.'}</p>
      <div className="admin-actions">
        <button type="button" className="btn btn--primary" onClick={() => onAction('assign')}>ارجاع</button>
        <button type="button" className="btn btn--muted" onClick={() => onAction('request_more_info')}>اطلاعات بیشتر</button>
        <button type="button" className="btn btn--muted" onClick={() => onAction('schedule')}>زمان‌بندی</button>
        <button type="button" className="btn btn--primary" onClick={() => onAction('complete')}>تکمیل</button>
        <button type="button" className="btn btn--danger" onClick={() => onAction('cancel')}>لغو</button>
        <button type="button" className="btn btn--danger" onClick={() => onAction('reject')}>رد</button>
      </div>
    </section>
  );
}
