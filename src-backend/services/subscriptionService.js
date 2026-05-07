import Subscription from '../models/Subscription.js';
import { PURCHASABLE_SUBSCRIPTION_PLANS, getSubscriptionPlan } from '../config/constants.js';
import { buildSubscriptionPayload } from '../utils/subscriptionPayload.js';

export function listSubscriptionPlans() {
  return PURCHASABLE_SUBSCRIPTION_PLANS;
}

export function assertPurchasableSubscription(planName) {
  const plan = getSubscriptionPlan(planName);
  if (!plan || !plan.isPurchasable) {
    const error = new Error('پلن اشتراک انتخاب‌شده قابل خرید نیست.');
    error.statusCode = 400;
    throw error;
  }
  return plan;
}

export async function getActiveSubscriptionForUser(userId) {
  return Subscription.findOne({
    user: userId,
    status: 'active',
    endDate: { $gt: new Date() },
  }).sort({ endDate: -1 });
}

export async function createSubscription({ user, planName }) {
  const plan = assertPurchasableSubscription(planName);

  // Phase 0 product decision: buying VIP/Producer must not be blocked by generic
  // identity level or producer verification. Producer verification starts later
  // and should not create an incomplete Producer profile during purchase.
  const activeSubscription = await Subscription.create(buildSubscriptionPayload({
    userId: user._id || user.id,
    plan,
  }));

  return activeSubscription;
}

export default {
  listSubscriptionPlans,
  assertPurchasableSubscription,
  buildSubscriptionPayload,
  getActiveSubscriptionForUser,
  createSubscription,
};
