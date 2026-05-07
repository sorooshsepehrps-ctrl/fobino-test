import {
  getMyProducerVerification,
  requestLevelThreeVisit,
  saveLevelOneDraft,
  saveLevelTwoDraft,
  submitLevelOne,
  submitLevelTwo,
  submitRevision,
  uploadLevelOnePhotos,
  uploadLevelTwoDocuments,
} from '../services/producerVerificationService.js';

function userId(req) {
  return req.user.id || req.user._id;
}

export async function getMe(req, res) {
  res.json(await getMyProducerVerification(userId(req)));
}

export async function saveLevel1Draft(req, res) {
  res.json({ verification: await saveLevelOneDraft(userId(req), req.body) });
}

export async function uploadLevel1Photos(req, res) {
  res.json({ verification: await uploadLevelOnePhotos(userId(req), req.files || []) });
}

export async function submitLevel1(req, res) {
  res.json({ verification: await submitLevelOne(userId(req)) });
}

export async function saveLevel2Draft(req, res) {
  res.json({ verification: await saveLevelTwoDraft(userId(req), req.body) });
}

export async function uploadLevel2Documents(req, res) {
  res.json({ verification: await uploadLevelTwoDocuments(userId(req), req.files || [], req.body.documentType) });
}

export async function submitLevel2(req, res) {
  res.json({ verification: await submitLevelTwo(userId(req)) });
}

export async function requestVisit(req, res) {
  res.json({ verification: await requestLevelThreeVisit(userId(req), req.body) });
}

export async function sendRevision(req, res) {
  res.json({ verification: await submitRevision(userId(req), req.params.level, req.body) });
}
