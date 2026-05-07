import { addAdminNote, listAdminProducerVerifications, reviewLevel } from '../services/producerVerificationService.js';
import ProducerVerification from '../models/ProducerVerification.js';

function adminId(req) {
  return req.user.id || req.user._id;
}

export async function listProducerVerifications(req, res) {
  res.json({ verifications: await listAdminProducerVerifications(req.query) });
}

export async function getProducerVerification(req, res) {
  const verification = await ProducerVerification.findById(req.params.id).populate('user', 'fullName username phone email');
  if (!verification) {
    res.status(404).json({ message: 'درخواست احراز تولیدکننده پیدا نشد.' });
    return;
  }
  res.json({ verification });
}

export async function approveLevel(req, res) {
  res.json({ verification: await reviewLevel({ verificationId: req.params.id, level: req.params.level, adminId: adminId(req), action: 'approve' }) });
}

export async function rejectLevel(req, res) {
  res.json({ verification: await reviewLevel({ verificationId: req.params.id, level: req.params.level, adminId: adminId(req), action: 'reject', reason: req.body.reason }) });
}

export async function requestResubmit(req, res) {
  res.json({ verification: await reviewLevel({ verificationId: req.params.id, level: req.params.level, adminId: adminId(req), action: 'request_resubmit', reason: req.body.reason }) });
}

export async function scheduleVisit(req, res) {
  res.json({ verification: await reviewLevel({ verificationId: req.params.id, level: 3, adminId: adminId(req), action: 'schedule', scheduleAt: req.body.scheduledAt }) });
}

export async function markVisited(req, res) {
  res.json({ verification: await reviewLevel({ verificationId: req.params.id, level: 3, adminId: adminId(req), action: 'mark_visited', adminVisitNotes: req.body.adminVisitNotes }) });
}

export async function addNote(req, res) {
  res.json({ verification: await addAdminNote(req.params.id, req.body.note, adminId(req)) });
}
