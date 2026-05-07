import { createSubscription, getActiveSubscriptionForUser, listSubscriptionPlans } from '../services/subscriptionService.js';

export async function getPlans(req, res) {
  res.json({ plans: listSubscriptionPlans() });
}

export async function getMySubscription(req, res) {
  const subscription = await getActiveSubscriptionForUser(req.user.id || req.user._id);
  res.json({ subscription });
}

export async function purchaseSubscription(req, res) {
  const { plan, paymentMethod, returnTo } = req.body;

  if (paymentMethod === 'zarinpal') {
    res.status(202).json({
      payment: {
        plan,
        method: paymentMethod,
        redirectUrl: `/api/subscriptions/zarinpal/start?plan=${encodeURIComponent(plan)}&returnTo=${encodeURIComponent(returnTo || '')}`,
      },
    });
    return;
  }

  const subscription = await createSubscription({ user: req.user, planName: plan });
  res.status(201).json({ subscription });
}
