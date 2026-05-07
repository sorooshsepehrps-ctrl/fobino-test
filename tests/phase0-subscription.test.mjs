import assert from 'node:assert/strict';
import test from 'node:test';
import { PURCHASABLE_SUBSCRIPTION_PLANS, SUBSCRIPTION_PLANS, getSubscriptionPlan } from '../src-backend/config/constants.js';
import { buildConsultationQuotaFromPlan, getRemainingOnlineConsultationHours, getRemainingOnlineConsultationMinutes } from '../src-backend/utils/subscriptionQuota.js';
import { buildSubscriptionPayload } from '../src-backend/utils/subscriptionPayload.js';

test('phase 0 exposes only VIP and Producer as purchasable backend plans', () => {
  assert.deepEqual(PURCHASABLE_SUBSCRIPTION_PLANS.map((plan) => plan.name), ['vip', 'producer']);
  assert.equal(SUBSCRIPTION_PLANS.FREE.isPurchasable, false);
});

test('VIP and Producer entitlements include 85 contacts and 20 online consultation hours', () => {
  for (const planName of ['vip', 'producer']) {
    const plan = getSubscriptionPlan(planName);
    assert.equal(plan.accessToBuyPosts, 85);
    assert.equal(plan.consultationOnlineIncludedMinutes, 1200);
    assert.ok(plan.features.includes('20_hours_online_consultation'));
  }
  assert.equal(getSubscriptionPlan('producer').consultationInPersonEligible, true);
  assert.equal(getSubscriptionPlan('vip').consultationInPersonEligible, false);
});

test('consultation quota reserves minutes before consumption and computes remaining quota', () => {
  const quota = buildConsultationQuotaFromPlan(getSubscriptionPlan('vip'));
  quota.onlineReservedMinutes = 180;
  quota.onlineConsumedMinutes = 120;
  assert.equal(getRemainingOnlineConsultationMinutes(quota), 900);
  assert.equal(getRemainingOnlineConsultationHours(quota), 15);
});

test('subscription payload is created without requiring identity level or producer verification', () => {
  const payload = buildSubscriptionPayload({
    userId: '507f1f77bcf86cd799439011',
    plan: getSubscriptionPlan('producer'),
    startDate: new Date('2026-05-07T00:00:00.000Z'),
  });
  assert.equal(payload.plan, 'producer');
  assert.equal(payload.usageLimit, 85);
  assert.equal(payload.consultationQuota.onlineIncludedMinutes, 1200);
  assert.equal(payload.consultationQuota.inPersonEligible, true);
  assert.deepEqual(payload.metadata.entitlements, getSubscriptionPlan('producer').features);
});
