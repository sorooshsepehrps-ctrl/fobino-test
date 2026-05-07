import FilePreviewGrid from '../../producer-verification/FilePreviewGrid.jsx';
import VerificationStatusBadge from '../../producer-verification/VerificationStatusBadge.jsx';

export default function AdminProducerVerificationDetail({ verification, onAction }) {
  if (!verification) return <section className="admin-detail"><p className="file-preview-empty">یک درخواست را انتخاب کنید.</p></section>;
  const levels = verification.levels || {};
  return (
    <section className="admin-detail">
      <header>
        <div>
          <h2>{verification.production?.name || 'جزئیات احراز تولیدکننده'}</h2>
          <p>{verification.user?.fullName || verification.user?.username || 'کاربر'} · سطح عمومی {new Intl.NumberFormat('fa-IR').format(verification.publicLevel || 0)}</p>
        </div>
        <VerificationStatusBadge status={verification.overallStatus} />
      </header>

      {[1, 2, 3].map((level) => {
        const levelData = levels[`level${level}`] || {};
        return (
          <article className="admin-level-review" key={level}>
            <div>
              <strong>سطح {new Intl.NumberFormat('fa-IR').format(level)}</strong>
              <VerificationStatusBadge status={levelData.status} />
            </div>
            {level === 1 && <FilePreviewGrid files={levelData.photos || []} emptyText="عکسی ثبت نشده است." />}
            {level === 2 && <FilePreviewGrid files={levelData.documents || []} emptyText="مدرکی ثبت نشده است." />}
            {level === 3 && levelData.visitRequest && <p className="file-preview-empty">بازدید: {levelData.visitRequest.productionName} · {levelData.visitRequest.coordinatorPhone}</p>}
            <div className="admin-actions">
              <button type="button" className="btn btn--primary" onClick={() => onAction('approve', level)}>تایید</button>
              <button type="button" className="btn btn--muted" onClick={() => onAction('request_resubmit', level)}>اصلاح</button>
              <button type="button" className="btn btn--danger" onClick={() => onAction('reject', level)}>رد</button>
              {level === 3 && <button type="button" className="btn btn--muted" onClick={() => onAction('schedule_visit', level)}>زمان‌بندی</button>}
              {level === 3 && <button type="button" className="btn btn--primary" onClick={() => onAction('mark_visited', level)}>بازدید انجام شد</button>}
            </div>
          </article>
        );
      })}
    </section>
  );
}
