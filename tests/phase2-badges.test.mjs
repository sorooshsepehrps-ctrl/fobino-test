import assert from 'node:assert/strict';
import test from 'node:test';
import { createEmptyBadges, presentUserBadges } from '../src-backend/utils/presenters/userBadgePresenter.js';
import { presentPublicUser } from '../src-backend/utils/presenters/publicUserPresenter.js';

const now = new Date('2026-05-07T00:00:00.000Z');
const future = new Date('2026-06-07T00:00:00.000Z');
const past = new Date('2026-04-07T00:00:00.000Z');

test('empty badge contract matches public badge shape', () => {
  assert.deepEqual(createEmptyBadges(), {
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
  });
});

test('active VIP subscription produces VIP badge only', () => {
  const badges = presentUserBadges({
    subscription: { plan: 'vip', status: 'active', endDate: future },
    now,
  });
  assert.equal(badges.vip.active, true);
  assert.equal(badges.vip.label, 'VIP');
  assert.equal(badges.producer.active, false);
});

test('active unverified producer subscription produces grey zero-star producer badge', () => {
  const badges = presentUserBadges({
    subscription: { plan: 'producer', status: 'active', endDate: future },
    now,
  });
  assert.equal(badges.producer.active, true);
  assert.equal(badges.producer.verificationLevel, 0);
  assert.deepEqual(badges.producer.stars, [false, false, false]);
  assert.equal(badges.producer.status, 'not_started');
});

test('producer public level maps to filled stars and level label', () => {
  const badges = presentUserBadges({
    subscription: { plan: 'producer', status: 'active', endDate: future },
    producerVerification: { publicLevel: 2, overallStatus: 'verified_level_2' },
    now,
  });
  assert.equal(badges.producer.label, 'تولیدکننده سطح 2');
  assert.deepEqual(badges.producer.stars, [true, true, false]);
  assert.equal(badges.producer.status, 'approved');
});

test('expired paid subscriptions do not expose public badges', () => {
  const badges = presentUserBadges({
    subscription: { plan: 'vip', status: 'active', endDate: past },
    now,
  });
  assert.deepEqual(badges, createEmptyBadges());
});

test('public user presenter attaches only safe user fields and badges', () => {
  const badges = presentUserBadges({
    subscription: { plan: 'producer', status: 'active', endDate: future },
    producerVerification: { publicLevel: 3 },
    now,
  });
  const publicUser = presentPublicUser({
    _id: 'user-1',
    fullName: 'فوبینو',
    password: 'secret',
    avatarUrl: 'https://example.test/avatar.png',
  }, { badges });

  assert.equal(publicUser.id, 'user-1');
  assert.equal(publicUser.fullName, 'فوبینو');
  assert.equal(publicUser.password, undefined);
  assert.equal(publicUser.badges.producer.verificationLevel, 3);
});
