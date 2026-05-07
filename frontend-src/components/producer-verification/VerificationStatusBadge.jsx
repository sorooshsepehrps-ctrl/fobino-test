const STATUS_LABELS = {
  locked: 'قفل است',
  not_started: 'شروع نشده',
  draft: 'پیش‌نویس',
  pending: 'در انتظار بررسی',
  approved: 'تایید شده',
  rejected: 'رد شده',
  requires_resubmit: 'نیازمند اصلاح',
  revision_pending: 'اصلاحیه در بررسی',
  scheduled: 'زمان‌بندی شده',
  visited: 'بازدید انجام شد',
};

export default function VerificationStatusBadge({ status = 'not_started' }) {
  return <span className={`verification-status verification-status--${status}`}>{STATUS_LABELS[status] || status}</span>;
}
