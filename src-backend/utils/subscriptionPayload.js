import { buildConsultationQuotaFromPlan } from './subscriptionQuota.js';

export function buildSubscriptionPayload({ userId, plan, startDate = new Date() }) {
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + Number(plan.duration || 0));

  return {
    user: userId,
    plan: plan.name,
    status: 'active',
    startDate,
    endDate,
    price: plan.price,
    currency: plan.currency,
    usageLimit: plan.accessToBuyPosts,
    usage: {
      contactsUsed: 0,
      lastResetDate: startDate,
    },
    consultationQuota: buildConsultationQuotaFromPlan(plan),
    metadata: {
      badge: plan.badge,
      entitlements: plan.features,
    },
  };
}
