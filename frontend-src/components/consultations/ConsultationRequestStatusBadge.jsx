const LABELS = {
  submitted: 'ثبت شده',
  support_review: 'در حال بررسی پشتیبانی',
  needs_more_info: 'نیازمند اطلاعات بیشتر',
  scheduled: 'زمان‌بندی شده',
  completed: 'تکمیل شده',
  cancelled: 'لغو شده',
  rejected: 'رد شده',
  pending_payment: 'در انتظار پرداخت',
};

export default function ConsultationRequestStatusBadge({ status = 'submitted' }) {
  return <span className={`verification-status verification-status--${status}`}>{LABELS[status] || status}</span>;
}
