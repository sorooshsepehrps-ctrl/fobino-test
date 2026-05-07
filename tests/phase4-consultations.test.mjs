import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CONSULTATION_PRICE_PER_HOUR_IRR,
  assertInPersonConsultationEligible,
  calculateOnlineConsultationPricing,
  consumeReservedConsultationMinutes,
  getRemainingFreeConsultationMinutes,
  releaseReservedConsultationMinutes,
} from '../src-backend/utils/consultationPricing.js';
import { REFERENCE_TYPES, TRANSACTION_DOMAINS } from '../src-backend/constants/transactionTypes.js';

test('online consultation pricing uses free quota before wallet payment', () => {
  const pricing = calculateOnlineConsultationPricing({ durationMinutes: 180, remainingFreeMinutes: 60 });
  assert.equal(pricing.pricePerHour, CONSULTATION_PRICE_PER_HOUR_IRR);
  assert.equal(pricing.grossAmount, 30_000_000);
  assert.equal(pricing.freeMinutesReserved, 60);
  assert.equal(pricing.paidMinutes, 120);
  assert.equal(pricing.paidAmount, 20_000_000);
});

test('online consultation pricing is fully free when quota covers duration', () => {
  const pricing = calculateOnlineConsultationPricing({ durationMinutes: 120, remainingFreeMinutes: 1200 });
  assert.equal(pricing.freeMinutesReserved, 120);
  assert.equal(pricing.paidMinutes, 0);
  assert.equal(pricing.paidAmount, 0);
});

test('consultation duration must be at least one hour and one-hour stepped', () => {
  assert.throws(() => calculateOnlineConsultationPricing({ durationMinutes: 30, remainingFreeMinutes: 0 }), /حداقل/);
  assert.throws(() => calculateOnlineConsultationPricing({ durationMinutes: 90, remainingFreeMinutes: 0 }), /گام یک ساعت/);
});

test('remaining quota subtracts reserved and consumed minutes', () => {
  const subscription = { consultationQuota: { onlineIncludedMinutes: 1200, onlineReservedMinutes: 180, onlineConsumedMinutes: 120 } };
  assert.equal(getRemainingFreeConsultationMinutes(subscription), 900);
});

test('cancel/reject releases reserved minutes and complete consumes them', () => {
  const subscription = { consultationQuota: { onlineIncludedMinutes: 1200, onlineReservedMinutes: 180, onlineConsumedMinutes: 60, onlineReleasedMinutes: 0 } };
  assert.equal(releaseReservedConsultationMinutes(subscription, 120).onlineReservedMinutes, 60);
  assert.equal(releaseReservedConsultationMinutes(subscription, 120).onlineReleasedMinutes, 120);
  assert.equal(consumeReservedConsultationMinutes(subscription, 120).onlineReservedMinutes, 60);
  assert.equal(consumeReservedConsultationMinutes(subscription, 120).onlineConsumedMinutes, 180);
});

test('in-person consultation is producer subscription only', () => {
  assert.equal(assertInPersonConsultationEligible({ plan: 'producer', status: 'active', consultationQuota: { inPersonEligible: true } }), true);
  assert.throws(() => assertInPersonConsultationEligible({ plan: 'vip', status: 'active', consultationQuota: { inPersonEligible: false } }), /مشاوره حضوری/);
});

test('ledger constants include consultation domain and reference type', () => {
  assert.ok(TRANSACTION_DOMAINS.includes('consultation'));
  assert.ok(REFERENCE_TYPES.includes('consultation_request'));
});
