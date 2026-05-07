import assert from 'node:assert/strict';
import test from 'node:test';
import {
  LEVEL_STATUS,
  applyLevelApprovalSnapshot,
  canSubmitLevel,
  createDefaultLevels,
  deriveOverallStatus,
  validateLevelOneSubmit,
  validateLevelThreeVisitRequest,
  validateLevelTwoSubmit,
} from '../src-backend/utils/producerVerificationWorkflow.js';

test('producer verification starts with level 1 open and levels 2/3 locked', () => {
  assert.deepEqual(createDefaultLevels(), {
    level1: { status: 'not_started', photos: [] },
    level2: { status: 'locked', documents: [] },
    level3: { status: 'locked' },
  });
});

test('submit guard requires active producer subscription and previous approvals', () => {
  const verification = { levels: createDefaultLevels() };
  assert.equal(canSubmitLevel(1, verification, { hasProducerSubscription: false }).ok, false);
  assert.equal(canSubmitLevel(1, verification, { hasProducerSubscription: true }).ok, true);
  assert.equal(canSubmitLevel(2, verification, { hasProducerSubscription: true }).ok, false);

  verification.levels.level1.status = LEVEL_STATUS.APPROVED;
  assert.equal(canSubmitLevel(2, verification, { hasProducerSubscription: true }).ok, true);
  assert.equal(canSubmitLevel(3, verification, { hasProducerSubscription: true }).ok, false);

  verification.levels.level2.status = LEVEL_STATUS.APPROVED;
  assert.equal(canSubmitLevel(3, verification, { hasProducerSubscription: true }).ok, true);
});

test('level 1 submit validation requires production info and 3 to 10 photos', () => {
  const validVerification = {
    production: {
      name: 'کارگاه فوبینو',
      address: { province: 'تهران', city: 'تهران', street: 'خیابان اصلی' },
      phone: '02100000000',
    },
    levels: { level1: { photos: [{ url: '1' }, { url: '2' }, { url: '3' }] } },
  };
  assert.deepEqual(validateLevelOneSubmit(validVerification), []);
  assert.ok(validateLevelOneSubmit({ production: {}, levels: { level1: { photos: [] } } }).length >= 2);
});

test('level 2 and level 3 validators enforce required documents and visit fields', () => {
  assert.deepEqual(validateLevelTwoSubmit({ levels: { level2: { documents: [{ url: 'doc' }] } } }), []);
  assert.equal(validateLevelTwoSubmit({ levels: { level2: { documents: [] } } }).length, 1);

  const visitErrors = validateLevelThreeVisitRequest({ productionName: '', address: {}, preferredDates: [] });
  assert.ok(visitErrors.length >= 5);
  assert.deepEqual(validateLevelThreeVisitRequest({
    productionName: 'کارخانه فوبینو',
    address: { province: 'تهران', city: 'تهران', street: 'آدرس کامل' },
    coordinatorName: 'هماهنگ‌کننده',
    coordinatorPhone: '09120000000',
    preferredDates: ['2026-05-20'],
  }), []);
});

test('admin level approval unlocks next level and updates public level/status', () => {
  const afterLevel1 = applyLevelApprovalSnapshot({ publicLevel: 0, levels: createDefaultLevels() }, 1, 'admin-1', new Date('2026-05-07T00:00:00.000Z'));
  assert.equal(afterLevel1.publicLevel, 1);
  assert.equal(afterLevel1.levels.level1.status, 'approved');
  assert.equal(afterLevel1.levels.level2.status, 'not_started');
  assert.equal(afterLevel1.overallStatus, 'verified_level_1');

  afterLevel1.levels.level2.status = 'pending';
  const afterLevel2 = applyLevelApprovalSnapshot(afterLevel1, 2, 'admin-1');
  assert.equal(afterLevel2.publicLevel, 2);
  assert.equal(afterLevel2.levels.level3.status, 'not_started');
  assert.equal(afterLevel2.overallStatus, 'verified_level_2');
});

test('overall status derives pending and in-progress states for user timeline', () => {
  const draftLevels = createDefaultLevels();
  draftLevels.level1.status = 'draft';
  assert.equal(deriveOverallStatus(0, draftLevels), 'in_progress');
  draftLevels.level1.status = 'pending';
  assert.equal(deriveOverallStatus(0, draftLevels), 'pending_review');
  assert.equal(deriveOverallStatus(3, draftLevels), 'verified_level_3');
});
