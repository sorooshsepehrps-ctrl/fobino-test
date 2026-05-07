import VerificationStatusBadge from '../../producer-verification/VerificationStatusBadge.jsx';

function getReviewLevel(verification) {
  if (verification.levels?.level3?.status === 'pending') return 3;
  if (verification.levels?.level2?.status === 'pending') return 2;
  if (verification.levels?.level1?.status === 'pending') return 1;
  return verification.publicLevel || 0;
}

export default function AdminProducerVerificationTable({ verifications = [], selectedId, onSelect }) {
  if (!verifications.length) return <p className="file-preview-empty">درخواستی برای احراز تولیدکننده وجود ندارد.</p>;
  return (
    <div className="admin-table" role="table" aria-label="درخواست‌های احراز تولیدکننده">
      <div className="admin-table__row admin-table__row--head" role="row">
        <span>کاربر</span><span>تولیدی</span><span>سطح</span><span>وضعیت</span><span>اقدام</span>
      </div>
      {verifications.map((verification) => (
        <button type="button" className={`admin-table__row ${selectedId === verification._id ? 'admin-table__row--active' : ''}`} role="row" key={verification._id} onClick={() => onSelect(verification)}>
          <span>{verification.user?.fullName || verification.user?.username || 'کاربر'}</span>
          <span>{verification.production?.name || '—'}</span>
          <span>{new Intl.NumberFormat('fa-IR').format(getReviewLevel(verification))}</span>
          <span><VerificationStatusBadge status={verification.overallStatus || verification.levels?.level1?.status} /></span>
          <span>مشاهده</span>
        </button>
      ))}
    </div>
  );
}
