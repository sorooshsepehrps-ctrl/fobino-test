export const POST_RANKING_BUCKET = Object.freeze({
  NORMAL: 1,
  VIP: 2,
  PRODUCER: 3,
  NARDEBAN: 4,
});

export const POST_RANKING_REASON = Object.freeze({
  NORMAL: 'normal',
  VIP: 'vip_subscription',
  PRODUCER: 'producer_subscription',
  NARDEBAN: 'active_nardeban',
});

function isFuture(value, now) {
  if (!value) return false;
  return new Date(value) > now;
}

export function hasActiveNardeban(post = {}, now = new Date()) {
  return Boolean(
    post.nardeban?.active
    || post.ladder?.active
    || post.promotions?.nardeban?.active
    || isFuture(post.nardeban?.expiresAt, now)
    || isFuture(post.ladder?.expiresAt, now)
    || isFuture(post.promotions?.nardeban?.expiresAt, now)
    || isFuture(post.nardebanUntil, now)
    || isFuture(post.ladderUntil, now),
  );
}

export function normalizePlanName(plan) {
  if (!plan) return '';
  if (typeof plan === 'string') return plan.toLowerCase();
  return String(plan.name || plan.plan || '').toLowerCase();
}

export function getSubscriptionPlanSnapshot({ subscription, badges } = {}) {
  if (badges?.producer?.active) return 'producer';
  if (badges?.vip?.active) return 'vip';
  return normalizePlanName(subscription?.plan);
}

export function getProducerLevelSnapshot({ producerVerification, badges } = {}) {
  return Number(badges?.producer?.verificationLevel ?? producerVerification?.publicLevel ?? 0);
}

export function computePostRankingSnapshot({ post = {}, subscription, producerVerification, badges, now = new Date() } = {}) {
  const reasons = [];
  let priorityBucket = POST_RANKING_BUCKET.NORMAL;
  let subscriptionPlanSnapshot = getSubscriptionPlanSnapshot({ subscription, badges });
  const producerLevelSnapshot = getProducerLevelSnapshot({ producerVerification, badges });

  if (hasActiveNardeban(post, now)) {
    priorityBucket = POST_RANKING_BUCKET.NARDEBAN;
    reasons.push(POST_RANKING_REASON.NARDEBAN);
  } else if (subscriptionPlanSnapshot === 'producer') {
    priorityBucket = POST_RANKING_BUCKET.PRODUCER;
    reasons.push(POST_RANKING_REASON.PRODUCER);
  } else if (subscriptionPlanSnapshot === 'vip') {
    priorityBucket = POST_RANKING_BUCKET.VIP;
    reasons.push(POST_RANKING_REASON.VIP);
  } else {
    subscriptionPlanSnapshot = subscriptionPlanSnapshot || 'free';
    reasons.push(POST_RANKING_REASON.NORMAL);
  }

  return {
    priorityBucket,
    reasons,
    computedAt: now,
    subscriptionPlanSnapshot,
    producerLevelSnapshot,
  };
}

export function getDefaultPostSortOption() {
  return {
    'ranking.priorityBucket': -1,
    createdAt: -1,
  };
}

export function sortPostsByFobinoPriority(posts = []) {
  return [...posts].sort((a, b) => {
    const bucketDiff = Number(b.ranking?.priorityBucket || POST_RANKING_BUCKET.NORMAL) - Number(a.ranking?.priorityBucket || POST_RANKING_BUCKET.NORMAL);
    if (bucketDiff !== 0) return bucketDiff;
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });
}
