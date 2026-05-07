import ConsultationRequest from '../models/ConsultationRequest.js';
import { listAdminConsultations, updateConsultationAdminStatus } from '../services/consultationService.js';

export async function listConsultations(req, res) {
  res.json({ consultations: await listAdminConsultations(req.query) });
}

export async function getConsultation(req, res) {
  const request = await ConsultationRequest.findById(req.params.id).populate('user', 'fullName username phone email').populate('subscription');
  if (!request) {
    res.status(404).json({ message: 'درخواست مشاوره پیدا نشد.' });
    return;
  }
  res.json({ request });
}

export async function assignConsultation(req, res) {
  res.json({ request: await updateConsultationAdminStatus({ requestId: req.params.id, status: 'support_review', admin: { assignedTo: req.body.assignedTo } }) });
}

export async function requestMoreInfo(req, res) {
  res.json({ request: await updateConsultationAdminStatus({ requestId: req.params.id, status: 'needs_more_info', admin: { publicNote: req.body.publicNote } }) });
}

export async function scheduleConsultation(req, res) {
  res.json({ request: await updateConsultationAdminStatus({ requestId: req.params.id, status: 'scheduled', admin: { scheduledAt: req.body.scheduledAt, publicNote: req.body.publicNote } }) });
}

export async function completeConsultation(req, res) {
  res.json({ request: await updateConsultationAdminStatus({ requestId: req.params.id, status: 'completed', admin: { publicNote: req.body.publicNote }, consumeFreeQuota: true }) });
}

export async function cancelConsultation(req, res) {
  res.json({ request: await updateConsultationAdminStatus({ requestId: req.params.id, status: 'cancelled', admin: { rejectionReason: req.body.reason, publicNote: req.body.publicNote }, releaseFreeQuota: true }) });
}

export async function rejectConsultation(req, res) {
  res.json({ request: await updateConsultationAdminStatus({ requestId: req.params.id, status: 'rejected', admin: { rejectionReason: req.body.reason, publicNote: req.body.publicNote }, releaseFreeQuota: true }) });
}
