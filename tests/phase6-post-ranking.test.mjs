import assert from 'node:assert/strict';
import test from 'node:test';
import {
  POST_RANKING_BUCKET,
  computePostRankingSnapshot,
  getDefaultPostSortOption,
  hasActiveNardeban,
  sortPostsByFobinoPriority,
} from '../src-backend/utils/postRanking.js';

const now = new Date('2026-05-07T00:00:00.000Z');

test('active nardeban always receives highest ranking bucket', () => {
  const snapshot = computePostRankingSnapshot({
    post: { nardeban: { active: true } },
    subscription: { plan: 'producer' },
    now,
  });
  assert.equal(snapshot.priorityBucket, POST_RANKING_BUCKET.NARDEBAN);
  assert.deepEqual(snapshot.reasons, ['active_nardeban']);
});

test('producer posts rank above vip and normal posts', () => {
  assert.equal(computePostRankingSnapshot({ subscription: { plan: 'producer' }, now }).priorityBucket, POST_RANKING_BUCKET.PRODUCER);
  assert.equal(computePostRankingSnapshot({ subscription: { plan: 'vip' }, now }).priorityBucket, POST_RANKING_BUCKET.VIP);
  assert.equal(computePostRankingSnapshot({ subscription: { plan: 'free' }, now }).priorityBucket, POST_RANKING_BUCKET.NORMAL);
});

test('producer level snapshot is stored for badge/ranking diagnostics', () => {
  const snapshot = computePostRankingSnapshot({
    subscription: { plan: 'producer' },
    producerVerification: { publicLevel: 2 },
    now,
  });
  assert.equal(snapshot.producerLevelSnapshot, 2);
  assert.equal(snapshot.subscriptionPlanSnapshot, 'producer');
});

test('nardeban expiration fields are recognized only while active', () => {
  assert.equal(hasActiveNardeban({ nardebanUntil: '2026-05-08T00:00:00.000Z' }, now), true);
  assert.equal(hasActiveNardeban({ nardebanUntil: '2026-05-06T00:00:00.000Z' }, now), false);
});

test('default post sort is database-level ranking bucket then createdAt desc', () => {
  assert.deepEqual(getDefaultPostSortOption(), {
    'ranking.priorityBucket': -1,
    createdAt: -1,
  });
});

test('priority sort keeps newest order inside each bucket', () => {
  const sorted = sortPostsByFobinoPriority([
    { id: 'normal-new', ranking: { priorityBucket: 1 }, createdAt: '2026-05-07T12:00:00.000Z' },
    { id: 'vip-old', ranking: { priorityBucket: 2 }, createdAt: '2026-05-05T12:00:00.000Z' },
    { id: 'producer-old', ranking: { priorityBucket: 3 }, createdAt: '2026-05-01T12:00:00.000Z' },
    { id: 'producer-new', ranking: { priorityBucket: 3 }, createdAt: '2026-05-06T12:00:00.000Z' },
    { id: 'nardeban', ranking: { priorityBucket: 4 }, createdAt: '2026-05-02T12:00:00.000Z' },
  ]).map((post) => post.id);

  assert.deepEqual(sorted, ['nardeban', 'producer-new', 'producer-old', 'vip-old', 'normal-new']);
});
