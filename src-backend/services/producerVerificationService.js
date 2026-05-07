import ProducerVerification from '../models/ProducerVerification.js';
import { uploadFile } from './fileUploadService.js';
import { getActiveSubscriptionForUser } from './subscriptionService.js';
import {
  LEVEL_STATUS,
  applyLevelApprovalSnapshot,
  canSubmitLevel,
  createDefaultLevels,
  deriveOverallStatus,
  getLevelKey,
  validateLevelOneDraft,
  validateLevelOneSubmit,
  validateLevelThreeVisitRequest,
  validateLevelTwoSubmit,
} from '../utils/producerVerificationWorkflow.js';

function throwValidation(errors) {
  if (errors.length === 0) return;
  const error = new Error(errors.join(' '));
  error.statusCode = 400;
  error.errors = errors;
  throw error;
}

export async function getOrCreateVerification(userId) {
  const existing = await ProducerVerification.findOne({ user: userId });
  if (existing) return existing;
  return ProducerVerification.create({ user: userId, levels: createDefaultLevels() });
}

export async function getMyProducerVerification(userId) {
  const verification = await getOrCreateVerification(userId);
  const subscription = await getActiveSubscriptionForUser(userId);
  return {
    verification,
    hasProducerSubscription: subscription?.plan === 'producer',
    subscription,
  };
}

export async function saveLevelOneDraft(userId, draft) {
  const verification = await getOrCreateVerification(userId);
  const production = draft.production || draft;
  throwValidation(validateLevelOneDraft({ production }));
  verification.production = production;
  if (verification.levels.level1.status !== LEVEL_STATUS.APPROVED) verification.levels.level1.status = LEVEL_STATUS.DRAFT;
  else verification.levels.level1.revision = { production, submittedAt: new Date(), status: LEVEL_STATUS.REVISION_PENDING };
  verification.overallStatus = deriveOverallStatus(verification.publicLevel, verification.levels);
  return verification.save();
}

export async function uploadLevelOnePhotos(userId, files = []) {
  const verification = await getOrCreateVerification(userId);
  const uploaded = await Promise.all(files.map(async (file) => {
    const result = await uploadFile(file, `producer-verifications/${userId}/level-1`, 'image');
    return { url: result.url, publicId: result.publicId, caption: file.originalname };
  }));
  verification.levels.level1.photos.push(...uploaded);
  if (verification.levels.level1.status === LEVEL_STATUS.NOT_STARTED) verification.levels.level1.status = LEVEL_STATUS.DRAFT;
  return verification.save();
}

export async function submitLevelOne(userId) {
  const { verification, hasProducerSubscription, subscription } = await getMyProducerVerification(userId);
  const guard = canSubmitLevel(1, verification, { hasProducerSubscription });
  if (!guard.ok) throwValidation([guard.reason]);
  throwValidation(validateLevelOneSubmit(verification));
  verification.activeSubscription = subscription?._id;
  verification.levels.level1.status = LEVEL_STATUS.PENDING;
  verification.levels.level1.submittedAt = new Date();
  verification.overallStatus = 'pending_review';
  return verification.save();
}

export async function saveLevelTwoDraft(userId) {
  const verification = await getOrCreateVerification(userId);
  if (verification.levels.level1.status !== LEVEL_STATUS.APPROVED) throwValidation(['سطح ۲ بعد از تایید سطح ۱ فعال می‌شود.']);
  verification.levels.level2.status = LEVEL_STATUS.DRAFT;
  verification.overallStatus = deriveOverallStatus(verification.publicLevel, verification.levels);
  return verification.save();
}

export async function uploadLevelTwoDocuments(userId, files = [], documentType = 'production_license') {
  const verification = await getOrCreateVerification(userId);
  if (verification.levels.level1.status !== LEVEL_STATUS.APPROVED) throwValidation(['سطح ۲ بعد از تایید سطح ۱ فعال می‌شود.']);
  const uploaded = await Promise.all(files.map(async (file) => {
    const result = await uploadFile(file, `producer-verifications/${userId}/level-2`, 'auto');
    return { type: documentType, title: file.originalname, url: result.url, publicId: result.publicId };
  }));
  verification.levels.level2.documents.push(...uploaded);
  verification.levels.level2.status = LEVEL_STATUS.DRAFT;
  return verification.save();
}

export async function submitLevelTwo(userId) {
  const { verification, hasProducerSubscription } = await getMyProducerVerification(userId);
  const guard = canSubmitLevel(2, verification, { hasProducerSubscription });
  if (!guard.ok) throwValidation([guard.reason]);
  throwValidation(validateLevelTwoSubmit(verification));
  verification.levels.level2.status = LEVEL_STATUS.PENDING;
  verification.levels.level2.submittedAt = new Date();
  verification.overallStatus = 'pending_review';
  return verification.save();
}

export async function requestLevelThreeVisit(userId, visitRequest) {
  const { verification, hasProducerSubscription } = await getMyProducerVerification(userId);
  const guard = canSubmitLevel(3, verification, { hasProducerSubscription });
  if (!guard.ok) throwValidation([guard.reason]);
  throwValidation(validateLevelThreeVisitRequest(visitRequest));
  verification.levels.level3.visitRequest = visitRequest;
  verification.levels.level3.status = LEVEL_STATUS.PENDING;
  verification.overallStatus = 'pending_review';
  return verification.save();
}

export async function submitRevision(userId, level, revision) {
  const verification = await getOrCreateVerification(userId);
  const levelKey = getLevelKey(level);
  verification.levels[levelKey].revision = { ...revision, submittedAt: new Date(), status: LEVEL_STATUS.REVISION_PENDING };
  verification.levels[levelKey].status = LEVEL_STATUS.REVISION_PENDING;
  verification.overallStatus = 'pending_review';
  return verification.save();
}

export async function listAdminProducerVerifications(filters = {}) {
  const query = {};
  if (filters.status) query.overallStatus = filters.status;
  if (filters.level) query.publicLevel = Number(filters.level);
  return ProducerVerification.find(query).populate('user', 'fullName username phone').sort({ updatedAt: -1 }).limit(Number(filters.limit || 50));
}

export async function reviewLevel({ verificationId, level, adminId, action, reason, scheduleAt, adminVisitNotes }) {
  const verification = await ProducerVerification.findById(verificationId);
  if (!verification) {
    const error = new Error('درخواست احراز تولیدکننده پیدا نشد.');
    error.statusCode = 404;
    throw error;
  }
  const levelKey = getLevelKey(level);

  if (action === 'approve') {
    const next = applyLevelApprovalSnapshot(verification.toObject(), level, adminId);
    verification.set(next);
  } else if (action === 'reject') {
    verification.levels[levelKey].status = LEVEL_STATUS.REJECTED;
    verification.levels[levelKey].rejectionReason = reason;
    verification.levels[levelKey].reviewedBy = adminId;
    verification.levels[levelKey].reviewedAt = new Date();
    verification.overallStatus = 'rejected';
  } else if (action === 'request_resubmit') {
    verification.levels[levelKey].status = LEVEL_STATUS.REQUIRES_RESUBMIT;
    verification.levels[levelKey].rejectionReason = reason;
    verification.levels[levelKey].reviewedBy = adminId;
    verification.levels[levelKey].reviewedAt = new Date();
  } else if (action === 'schedule' && Number(level) === 3) {
    verification.levels.level3.status = LEVEL_STATUS.SCHEDULED;
    verification.levels.level3.scheduledAt = scheduleAt;
  } else if (action === 'mark_visited' && Number(level) === 3) {
    verification.levels.level3.status = LEVEL_STATUS.VISITED;
    verification.levels.level3.visitedAt = new Date();
    verification.levels.level3.adminVisitNotes = adminVisitNotes;
  }

  return verification.save();
}

export async function addAdminNote(verificationId, note, adminId) {
  const verification = await ProducerVerification.findById(verificationId);
  if (!verification) throwValidation(['درخواست احراز تولیدکننده پیدا نشد.']);
  verification.adminNotes.push({ note, addedBy: adminId });
  return verification.save();
}
