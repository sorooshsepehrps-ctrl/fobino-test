export const PRODUCER_VERIFICATION_LEVELS = Object.freeze([1, 2, 3]);

export const LEVEL_STATUS = Object.freeze({
  NOT_STARTED: 'not_started',
  DRAFT: 'draft',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  REQUIRES_RESUBMIT: 'requires_resubmit',
  REVISION_PENDING: 'revision_pending',
  LOCKED: 'locked',
  SCHEDULED: 'scheduled',
  VISITED: 'visited',
  CANCELLED: 'cancelled',
});

export function createDefaultLevels() {
  return {
    level1: {
      status: LEVEL_STATUS.NOT_STARTED,
      photos: [],
    },
    level2: {
      status: LEVEL_STATUS.LOCKED,
      documents: [],
    },
    level3: {
      status: LEVEL_STATUS.LOCKED,
    },
  };
}

export function getLevelKey(level) {
  const numericLevel = Number(level);
  if (!PRODUCER_VERIFICATION_LEVELS.includes(numericLevel)) {
    const error = new Error('سطح احراز تولیدکننده نامعتبر است.');
    error.statusCode = 400;
    throw error;
  }
  return `level${numericLevel}`;
}

export function normalizePublicLevel(level) {
  const numericLevel = Number(level || 0);
  if (numericLevel < 0) return 0;
  if (numericLevel > 3) return 3;
  return numericLevel;
}

export function canSubmitLevel(level, verification, { hasProducerSubscription = false } = {}) {
  if (!hasProducerSubscription) {
    return { ok: false, reason: 'برای ارسال احراز باید اشتراک تولیدکننده فعال باشد.' };
  }

  const levels = verification?.levels || createDefaultLevels();
  if (Number(level) === 1) return { ok: true };
  if (Number(level) === 2 && levels.level1?.status === LEVEL_STATUS.APPROVED) return { ok: true };
  if (Number(level) === 3 && levels.level1?.status === LEVEL_STATUS.APPROVED && levels.level2?.status === LEVEL_STATUS.APPROVED) return { ok: true };

  return { ok: false, reason: 'سطح‌های قبلی هنوز تایید نشده‌اند.' };
}

export function validateLevelOneDraft(draft = {}) {
  const errors = [];
  if (!draft.production?.name?.trim()) errors.push('نام تولیدی الزامی است.');
  if (!draft.production?.address?.province?.trim()) errors.push('استان الزامی است.');
  if (!draft.production?.address?.city?.trim()) errors.push('شهر الزامی است.');
  if (!draft.production?.address?.street?.trim()) errors.push('آدرس کامل الزامی است.');
  if (!draft.production?.phone?.trim()) errors.push('شماره تماس هماهنگی الزامی است.');
  return errors;
}

export function validateLevelOneSubmit(verification = {}) {
  const draftErrors = validateLevelOneDraft(verification);
  const photos = verification.levels?.level1?.photos || [];
  if (photos.length < 3) draftErrors.push('برای سطح ۱ حداقل ۳ عکس از تولیدی لازم است.');
  if (photos.length > 10) draftErrors.push('برای سطح ۱ حداکثر ۱۰ عکس مجاز است.');
  return draftErrors;
}

export function validateLevelTwoSubmit(verification = {}) {
  const documents = verification.levels?.level2?.documents || [];
  if (documents.length < 1) return ['برای سطح ۲ حداقل یک مدرک تولیدی لازم است.'];
  return [];
}

export function validateLevelThreeVisitRequest(visitRequest = {}) {
  const errors = [];
  if (!visitRequest.productionName?.trim()) errors.push('نام تولیدی برای بازدید الزامی است.');
  if (!visitRequest.address?.province?.trim()) errors.push('استان محل بازدید الزامی است.');
  if (!visitRequest.address?.city?.trim()) errors.push('شهر محل بازدید الزامی است.');
  if (!visitRequest.address?.street?.trim()) errors.push('آدرس کامل بازدید الزامی است.');
  if (!visitRequest.coordinatorName?.trim()) errors.push('نام مسئول هماهنگی الزامی است.');
  if (!visitRequest.coordinatorPhone?.trim()) errors.push('شماره تماس هماهنگی الزامی است.');
  if (!Array.isArray(visitRequest.preferredDates) || visitRequest.preferredDates.length === 0) errors.push('حداقل یک تاریخ پیشنهادی الزامی است.');
  return errors;
}

export function deriveOverallStatus(publicLevel, levels = createDefaultLevels()) {
  const safeLevel = normalizePublicLevel(publicLevel);
  if (safeLevel === 3) return 'verified_level_3';
  if (safeLevel === 2) return 'verified_level_2';
  if (safeLevel === 1) return 'verified_level_1';
  if ([levels.level1?.status, levels.level2?.status, levels.level3?.status].includes(LEVEL_STATUS.PENDING)) return 'pending_review';
  if ([levels.level1?.status, levels.level2?.status].includes(LEVEL_STATUS.DRAFT)) return 'in_progress';
  return 'not_started';
}

export function applyLevelApprovalSnapshot(verification, level, reviewedBy, reviewedAt = new Date()) {
  const levelKey = getLevelKey(level);
  const next = structuredClone(verification || {});
  next.levels = next.levels || createDefaultLevels();
  next.levels[levelKey] = {
    ...(next.levels[levelKey] || {}),
    status: LEVEL_STATUS.APPROVED,
    reviewedAt,
    reviewedBy,
    rejectionReason: undefined,
  };
  next.publicLevel = Math.max(normalizePublicLevel(next.publicLevel), Number(level));
  if (Number(level) === 1 && next.levels.level2?.status === LEVEL_STATUS.LOCKED) next.levels.level2.status = LEVEL_STATUS.NOT_STARTED;
  if (Number(level) === 2 && next.levels.level3?.status === LEVEL_STATUS.LOCKED) next.levels.level3.status = LEVEL_STATUS.NOT_STARTED;
  next.overallStatus = deriveOverallStatus(next.publicLevel, next.levels);
  return next;
}
