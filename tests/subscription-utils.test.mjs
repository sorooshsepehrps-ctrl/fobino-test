import assert from 'node:assert/strict';
import test from 'node:test';
import { daysUntil, normalizePlanName, toHours } from '../frontend-src/utils.js';

test('normalizePlanName supports backend string and object shapes', () => {
  assert.equal(normalizePlanName('VIP'), 'vip');
  assert.equal(normalizePlanName({ name: 'producer' }), 'producer');
  assert.equal(normalizePlanName({ key: 'vip' }), 'vip');
});

test('toHours floors included consultation minutes', () => {
  assert.equal(toHours(1200), 20);
  assert.equal(toHours(119), 1);
});

test('daysUntil never returns negative values for expired subscriptions', () => {
  assert.equal(daysUntil('2000-01-01T00:00:00.000Z'), 0);
});
