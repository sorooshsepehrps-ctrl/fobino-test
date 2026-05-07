import { formatMoney, toHours } from '../../../utils.js';
import ConsultationRequestStatusBadge from '../../consultations/ConsultationRequestStatusBadge.jsx';

export default function AdminConsultationTable({ consultations = [], selectedId, onSelect }) {
  if (!consultations.length) return <p className="file-preview-empty">درخواستی برای مشاوره وجود ندارد.</p>;
  return (
    <div className="admin-table" role="table" aria-label="درخواست‌های مشاوره">
      <div className="admin-table__row admin-table__row--head" role="row">
        <span>کاربر</span><span>نوع</span><span>موضوع</span><span>مدت/مبلغ</span><span>وضعیت</span>
      </div>
      {consultations.map((request) => (
        <button type="button" className={`admin-table__row ${selectedId === request._id ? 'admin-table__row--active' : ''}`} role="row" key={request._id} onClick={() => onSelect(request)}>
          <span>{request.user?.fullName || request.user?.username || 'کاربر'}</span>
          <span>{request.type === 'in_person' ? 'حضوری' : 'آنلاین'}</span>
          <span>{request.topic || 'سایر'}</span>
          <span>{request.durationMinutes ? `${new Intl.NumberFormat('fa-IR').format(toHours(request.durationMinutes))} ساعت` : 'آفلاین'} · {formatMoney(request.pricing?.paidAmount || 0)}</span>
          <span><ConsultationRequestStatusBadge status={request.status} /></span>
        </button>
      ))}
    </div>
  );
}
