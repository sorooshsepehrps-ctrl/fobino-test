export function buildConsultationQuotaFromPlan(plan) {
  return {
    onlineIncludedMinutes: Number(plan?.consultationOnlineIncludedMinutes || 0),
    onlineReservedMinutes: 0,
    onlineConsumedMinutes: 0,
    onlineReleasedMinutes: 0,
    inPersonEligible: Boolean(plan?.consultationInPersonEligible),
  };
}

export function getRemainingOnlineConsultationMinutes(consultationQuota = {}) {
  const included = Number(consultationQuota.onlineIncludedMinutes || 0);
  const reserved = Number(consultationQuota.onlineReservedMinutes || 0);
  const consumed = Number(consultationQuota.onlineConsumedMinutes || 0);
  return Math.max(0, included - reserved - consumed);
}

export function getRemainingOnlineConsultationHours(consultationQuota = {}) {
  return Math.floor(getRemainingOnlineConsultationMinutes(consultationQuota) / 60);
}
