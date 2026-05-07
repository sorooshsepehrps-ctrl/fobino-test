export const CONSULTATION_PRICE_PER_HOUR_IRR = 10_000_000;
export const CONSULTATION_MIN_DURATION_MINUTES = 60;
export const CONSULTATION_DURATION_STEP_MINUTES = 60;

export function normalizeDurationMinutes(durationMinutes) {
  const duration = Number(durationMinutes || 0);
  if (!Number.isFinite(duration) || duration < CONSULTATION_MIN_DURATION_MINUTES) {
    const error = new Error('مدت مشاوره باید حداقل یک ساعت باشد.');
    error.statusCode = 400;
    throw error;
  }
  if (duration % CONSULTATION_DURATION_STEP_MINUTES !== 0) {
    const error = new Error('مدت مشاوره باید با گام یک ساعت ثبت شود.');
    error.statusCode = 400;
    throw error;
  }
  return duration;
}

export function getRemainingFreeConsultationMinutes(subscription) {
  const quota = subscription?.consultationQuota || {};
  const included = Number(quota.onlineIncludedMinutes || 0);
  const reserved = Number(quota.onlineReservedMinutes || 0);
  const consumed = Number(quota.onlineConsumedMinutes || 0);
  return Math.max(0, included - reserved - consumed);
}

export function calculateOnlineConsultationPricing({ durationMinutes, remainingFreeMinutes = 0, pricePerHour = CONSULTATION_PRICE_PER_HOUR_IRR }) {
  const normalizedDuration = normalizeDurationMinutes(durationMinutes);
  const freeMinutesReserved = Math.min(normalizedDuration, Math.max(0, Number(remainingFreeMinutes || 0)));
  const paidMinutes = Math.max(0, normalizedDuration - freeMinutesReserved);
  const grossAmount = Math.round((normalizedDuration / 60) * pricePerHour);
  const paidAmount = Math.round((paidMinutes / 60) * pricePerHour);

  return {
    pricePerHour,
    grossAmount,
    freeMinutesReserved,
    paidMinutes,
    paidAmount,
    currency: 'IRR',
  };
}

export function assertInPersonConsultationEligible(subscription) {
  const isEligible = subscription?.plan === 'producer'
    && subscription?.status === 'active'
    && subscription?.consultationQuota?.inPersonEligible === true;

  if (!isEligible) {
    const error = new Error('مشاوره حضوری فقط برای کاربران دارای اشتراک فعال تولیدکننده قابل ثبت است.');
    error.statusCode = 403;
    throw error;
  }

  return true;
}

export function releaseReservedConsultationMinutes(subscription, minutes) {
  const releasedMinutes = Math.max(0, Number(minutes || 0));
  const currentReserved = Number(subscription?.consultationQuota?.onlineReservedMinutes || 0);
  return {
    ...subscription.consultationQuota,
    onlineReservedMinutes: Math.max(0, currentReserved - releasedMinutes),
    onlineReleasedMinutes: Number(subscription?.consultationQuota?.onlineReleasedMinutes || 0) + releasedMinutes,
  };
}

export function consumeReservedConsultationMinutes(subscription, minutes) {
  const consumedMinutes = Math.max(0, Number(minutes || 0));
  const currentReserved = Number(subscription?.consultationQuota?.onlineReservedMinutes || 0);
  return {
    ...subscription.consultationQuota,
    onlineReservedMinutes: Math.max(0, currentReserved - consumedMinutes),
    onlineConsumedMinutes: Number(subscription?.consultationQuota?.onlineConsumedMinutes || 0) + consumedMinutes,
  };
}
