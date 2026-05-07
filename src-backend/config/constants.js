export const CURRENCY = 'IRR';
export const CONSULTATION_ONLINE_INCLUDED_MINUTES = 20 * 60;

export const SUBSCRIPTION_PLANS = Object.freeze({
  FREE: Object.freeze({
    name: 'free',
    nameFa: 'رایگان',
    duration: 0,
    price: 0,
    currency: CURRENCY,
    isPurchasable: false,
    accessToBuyPosts: 0,
    consultationOnlineIncludedMinutes: 0,
    consultationInPersonEligible: false,
    badge: null,
    features: [],
  }),
  VIP: Object.freeze({
    name: 'vip',
    nameFa: 'ویژه',
    duration: 365,
    price: 2_800_000,
    currency: CURRENCY,
    isPurchasable: true,
    accessToBuyPosts: 85,
    consultationOnlineIncludedMinutes: CONSULTATION_ONLINE_INCLUDED_MINUTES,
    consultationInPersonEligible: false,
    badge: 'vip',
    features: Object.freeze([
      '85_contacts_per_month',
      'vip_badge',
      '20_hours_online_consultation',
      'priority_support',
    ]),
  }),
  PRODUCER: Object.freeze({
    name: 'producer',
    nameFa: 'تولیدکننده',
    duration: 365,
    price: 10_000_000,
    currency: CURRENCY,
    isPurchasable: true,
    accessToBuyPosts: 85,
    consultationOnlineIncludedMinutes: CONSULTATION_ONLINE_INCLUDED_MINUTES,
    consultationInPersonEligible: true,
    badge: 'producer',
    features: Object.freeze([
      '85_contacts_per_month',
      'producer_badge',
      '20_hours_online_consultation',
      'in_person_consultation_request',
      'producer_verification_flow',
    ]),
  }),
});

export const PURCHASABLE_SUBSCRIPTION_PLANS = Object.freeze(
  Object.values(SUBSCRIPTION_PLANS).filter((plan) => plan.isPurchasable),
);

export function getSubscriptionPlan(planName) {
  if (!planName) return null;
  return Object.values(SUBSCRIPTION_PLANS).find((plan) => plan.name === String(planName).toLowerCase()) || null;
}
