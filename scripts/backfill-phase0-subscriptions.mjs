import mongoose from 'mongoose';
import Subscription from '../src-backend/models/Subscription.js';
import { getSubscriptionPlan } from '../src-backend/config/constants.js';
import { buildConsultationQuotaFromPlan } from '../src-backend/utils/subscriptionQuota.js';

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error('MONGODB_URI is required to run the Phase 0 subscription backfill.');
}

await mongoose.connect(mongoUri);

const cursor = Subscription.find({
  plan: { $in: ['vip', 'producer'] },
  status: 'active',
  $or: [
    { consultationQuota: { $exists: false } },
    { 'consultationQuota.onlineIncludedMinutes': { $exists: false } },
  ],
}).cursor();

let updated = 0;
for await (const subscription of cursor) {
  const plan = getSubscriptionPlan(subscription.plan);
  subscription.consultationQuota = buildConsultationQuotaFromPlan(plan);
  subscription.metadata = {
    ...(subscription.metadata || {}),
    badge: plan.badge,
    entitlements: plan.features,
  };
  subscription.usageLimit = plan.accessToBuyPosts;
  await subscription.save();
  updated += 1;
}

await mongoose.disconnect();
console.log(`Phase 0 subscription backfill completed. Updated ${updated} subscriptions.`);
