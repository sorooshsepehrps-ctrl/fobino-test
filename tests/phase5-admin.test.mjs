import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ADMIN_CONSULTATION_ACTIONS,
  ADMIN_PRODUCER_VERIFICATION_ACTIONS,
  getConsultationActionMeta,
  getProducerVerificationActionMeta,
  validateAdminActionPayload,
} from '../src-backend/utils/adminWorkflow.js';

test('producer verification approve meta explains public star effect', () => {
  const meta = getProducerVerificationActionMeta(ADMIN_PRODUCER_VERIFICATION_ACTIONS.APPROVE, 2);
  assert.equal(meta.requiresReason, false);
  assert.match(meta.confirmation, /ستاره سطح 2/);
});

test('producer verification reject and resubmit require a reason', () => {
  const rejectMeta = getProducerVerificationActionMeta(ADMIN_PRODUCER_VERIFICATION_ACTIONS.REJECT, 1);
  const resubmitMeta = getProducerVerificationActionMeta(ADMIN_PRODUCER_VERIFICATION_ACTIONS.REQUEST_RESUBMIT, 1);
  assert.deepEqual(validateAdminActionPayload(rejectMeta, {}), ['ثبت دلیل الزامی است.']);
  assert.deepEqual(validateAdminActionPayload(resubmitMeta, { reason: 'مدرک ناقص است' }), []);
});

test('level 3 visit admin actions require scheduling and visit notes', () => {
  const scheduleMeta = getProducerVerificationActionMeta(ADMIN_PRODUCER_VERIFICATION_ACTIONS.SCHEDULE_VISIT, 3);
  const visitedMeta = getProducerVerificationActionMeta(ADMIN_PRODUCER_VERIFICATION_ACTIONS.MARK_VISITED, 3);
  assert.deepEqual(validateAdminActionPayload(scheduleMeta, {}), ['تاریخ و ساعت زمان‌بندی الزامی است.']);
  assert.deepEqual(validateAdminActionPayload(visitedMeta, { adminVisitNotes: 'بازدید انجام شد' }), []);
});

test('consultation cancel/reject release reserved quota and require reason', () => {
  const cancelMeta = getConsultationActionMeta(ADMIN_CONSULTATION_ACTIONS.CANCEL);
  const rejectMeta = getConsultationActionMeta(ADMIN_CONSULTATION_ACTIONS.REJECT);
  assert.equal(cancelMeta.releasesReservedQuota, true);
  assert.equal(rejectMeta.destructive, true);
  assert.deepEqual(validateAdminActionPayload(cancelMeta, {}), ['ثبت دلیل الزامی است.']);
});

test('consultation complete consumes reserved quota and schedule requires date', () => {
  const completeMeta = getConsultationActionMeta(ADMIN_CONSULTATION_ACTIONS.COMPLETE);
  const scheduleMeta = getConsultationActionMeta(ADMIN_CONSULTATION_ACTIONS.SCHEDULE);
  assert.equal(completeMeta.consumesReservedQuota, true);
  assert.deepEqual(validateAdminActionPayload(scheduleMeta, {}), ['تاریخ و ساعت زمان‌بندی الزامی است.']);
  assert.deepEqual(validateAdminActionPayload(scheduleMeta, { scheduledAt: '2026-05-10T10:00' }), []);
});
