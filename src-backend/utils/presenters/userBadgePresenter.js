const BADGE_STATUSES = Object.freeze([
  'not_started',
  'pending',
  'approved',
  'revision_pending',
]);

function normalizeId(value) {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (value._id) return normalizeId(value._id);
  if (value.id) return normalizeId(value.id);
  return String(value);
}

function isActiveSubscription(subscription, now = new Date()) {
  if (!subscription) return false;
  if (subscription.status !== 'active') return false;
  if (!subscription.endDate) return true;
  return new Date(subscription.endDate) > now;
}

function normalizeVerificationLevel(level) {
  const numericLevel = Number(level || 0);
  if (numericLevel < 0) return 0;
  if (numericLevel > 3) return 3;
  return numericLevel;
}

function buildProducerStars(level) {
  const safeLevel = normalizeVerificationLevel(level);
  return [0, 1, 2].map((index) => index < safeLevel);
}

function normalizeProducerStatus(producerVerification, level) {
  if (!producerVerification) return 'not_started';
  if (level > 0) return 'approved';

  const status = producerVerification.overallStatus || producerVerification.status;
  if (status === 'pending_review' || status === 'in_progress') return 'pending';
  if (status === 'requires_resubmit' || status === 'revision_pending') return 'revision_pending';
  if (BADGE_STATUSES.includes(status)) return status;
  return 'not_started';
}

export function createEmptyBadges() {
  return {
    vip: {
      active: false,
      label: 'VIP',
      expiresAt: null,
    },
    producer: {
      active: false,
      verificationLevel: 0,
      stars: [false, false, false],
      label: 'تولیدکننده',
      status: 'not_started',
    },
  };
}

export function presentUserBadges({ subscription, producerVerification, now = new Date() } = {}) {
  const badges = createEmptyBadges();
  const active = isActiveSubscription(subscription, now);
  const plan = String(subscription?.plan || '').toLowerCase();

  if (active && plan === 'vip') {
    badges.vip = {
      active: true,
      label: 'VIP',
      expiresAt: subscription.endDate || null,
    };
  }

  if (active && plan === 'producer') {
    const level = normalizeVerificationLevel(producerVerification?.publicLevel);
    badges.producer = {
      active: true,
      verificationLevel: level,
      stars: buildProducerStars(level),
      label: level > 0 ? `تولیدکننده سطح ${level}` : 'تولیدکننده',
      status: normalizeProducerStatus(producerVerification, level),
    };
  }

  return badges;
}

export function attachBadgesToUser(user, badges) {
  if (!user) return null;
  const plainUser = typeof user.toObject === 'function' ? user.toObject() : { ...user };
  return {
    ...plainUser,
    badges: badges || createEmptyBadges(),
  };
}

export async function buildBadgesForUsers(userIds, { now = new Date() } = {}) {
  const uniqueUserIds = [...new Set((userIds || []).map(normalizeId).filter(Boolean))];
  const initialMap = new Map(uniqueUserIds.map((userId) => [userId, createEmptyBadges()]));
  if (uniqueUserIds.length === 0) return initialMap;

  const [{ default: Subscription }, { default: ProducerVerification }] = await Promise.all([
    import('../../models/Subscription.js'),
    import('../../models/ProducerVerification.js'),
  ]);

  const [subscriptions, producerVerifications] = await Promise.all([
    Subscription.find({
      user: { $in: uniqueUserIds },
      status: 'active',
      endDate: { $gt: now },
    }).sort({ endDate: -1 }).lean(),
    ProducerVerification.find({ user: { $in: uniqueUserIds } }).lean(),
  ]);

  const subscriptionByUser = new Map();
  for (const subscription of subscriptions) {
    const userId = normalizeId(subscription.user);
    if (!subscriptionByUser.has(userId)) subscriptionByUser.set(userId, subscription);
  }

  const verificationByUser = new Map();
  for (const verification of producerVerifications) {
    verificationByUser.set(normalizeId(verification.user), verification);
  }

  for (const userId of uniqueUserIds) {
    initialMap.set(userId, presentUserBadges({
      subscription: subscriptionByUser.get(userId),
      producerVerification: verificationByUser.get(userId),
      now,
    }));
  }

  return initialMap;
}

export default {
  createEmptyBadges,
  presentUserBadges,
  attachBadgesToUser,
  buildBadgesForUsers,
};
