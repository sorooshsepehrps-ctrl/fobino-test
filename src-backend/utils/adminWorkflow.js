export const ADMIN_PRODUCER_VERIFICATION_ACTIONS = Object.freeze({
  APPROVE: 'approve',
  REJECT: 'reject',
  REQUEST_RESUBMIT: 'request_resubmit',
  SCHEDULE_VISIT: 'schedule_visit',
  MARK_VISITED: 'mark_visited',
  ADD_NOTE: 'add_note',
});

export const ADMIN_CONSULTATION_ACTIONS = Object.freeze({
  ASSIGN: 'assign',
  REQUEST_MORE_INFO: 'request_more_info',
  SCHEDULE: 'schedule',
  COMPLETE: 'complete',
  CANCEL: 'cancel',
  REJECT: 'reject',
});

export function getProducerVerificationActionMeta(action, level) {
  const numericLevel = Number(level || 0);
  const actionMap = {
    [ADMIN_PRODUCER_VERIFICATION_ACTIONS.APPROVE]: {
      label: `تایید سطح ${numericLevel}`,
      confirmation: `با تایید، ستاره سطح ${numericLevel} در تمام بخش‌های عمومی نمایش داده می‌شود.`,
      requiresReason: false,
      destructive: false,
    },
    [ADMIN_PRODUCER_VERIFICATION_ACTIONS.REJECT]: {
      label: `رد سطح ${numericLevel}`,
      confirmation: 'دلیل رد برای کاربر قابل مشاهده خواهد بود.',
      requiresReason: true,
      destructive: true,
    },
    [ADMIN_PRODUCER_VERIFICATION_ACTIONS.REQUEST_RESUBMIT]: {
      label: `درخواست اصلاح سطح ${numericLevel}`,
      confirmation: 'موارد ناقص را دقیق بنویسید تا کاربر بتواند دوباره ارسال کند.',
      requiresReason: true,
      destructive: false,
    },
    [ADMIN_PRODUCER_VERIFICATION_ACTIONS.SCHEDULE_VISIT]: {
      label: 'زمان‌بندی بازدید حضوری',
      confirmation: 'زمان بازدید برای کاربر در وضعیت درخواست نمایش داده می‌شود.',
      requiresScheduledAt: true,
      destructive: false,
    },
    [ADMIN_PRODUCER_VERIFICATION_ACTIONS.MARK_VISITED]: {
      label: 'ثبت انجام بازدید',
      confirmation: 'یادداشت بازدید برای تصمیم‌گیری نهایی سطح ۳ نگهداری می‌شود.',
      requiresVisitNotes: true,
      destructive: false,
    },
  };

  return actionMap[action] || null;
}

export function getConsultationActionMeta(action) {
  const actionMap = {
    [ADMIN_CONSULTATION_ACTIONS.ASSIGN]: {
      label: 'ارجاع به پشتیبانی',
      targetStatus: 'support_review',
      requiresAssignee: true,
      destructive: false,
    },
    [ADMIN_CONSULTATION_ACTIONS.REQUEST_MORE_INFO]: {
      label: 'درخواست اطلاعات بیشتر',
      targetStatus: 'needs_more_info',
      requiresPublicNote: true,
      destructive: false,
    },
    [ADMIN_CONSULTATION_ACTIONS.SCHEDULE]: {
      label: 'زمان‌بندی مشاوره',
      targetStatus: 'scheduled',
      requiresScheduledAt: true,
      destructive: false,
    },
    [ADMIN_CONSULTATION_ACTIONS.COMPLETE]: {
      label: 'تکمیل مشاوره',
      targetStatus: 'completed',
      consumesReservedQuota: true,
      destructive: false,
    },
    [ADMIN_CONSULTATION_ACTIONS.CANCEL]: {
      label: 'لغو مشاوره',
      targetStatus: 'cancelled',
      releasesReservedQuota: true,
      requiresReason: true,
      destructive: true,
    },
    [ADMIN_CONSULTATION_ACTIONS.REJECT]: {
      label: 'رد مشاوره',
      targetStatus: 'rejected',
      releasesReservedQuota: true,
      requiresReason: true,
      destructive: true,
    },
  };

  return actionMap[action] || null;
}

export function validateAdminActionPayload(meta, payload = {}) {
  const errors = [];
  if (!meta) errors.push('اقدام ادمین نامعتبر است.');
  if (meta?.requiresReason && !payload.reason?.trim()) errors.push('ثبت دلیل الزامی است.');
  if (meta?.requiresPublicNote && !payload.publicNote?.trim()) errors.push('یادداشت قابل نمایش برای کاربر الزامی است.');
  if (meta?.requiresScheduledAt && !payload.scheduledAt) errors.push('تاریخ و ساعت زمان‌بندی الزامی است.');
  if (meta?.requiresVisitNotes && !payload.adminVisitNotes?.trim()) errors.push('یادداشت بازدید الزامی است.');
  if (meta?.requiresAssignee && !payload.assignedTo) errors.push('انتخاب مسئول پشتیبانی الزامی است.');
  return errors;
}
