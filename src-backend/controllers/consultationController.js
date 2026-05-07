import { createInPersonConsultationRequest, createOnlineConsultationRequest, getConsultationDashboard } from '../services/consultationService.js';

function currentUser(req) {
  return req.user;
}

export async function getMyConsultations(req, res) {
  res.json(await getConsultationDashboard(currentUser(req)));
}

export async function createOnlineConsultation(req, res) {
  res.status(201).json({ request: await createOnlineConsultationRequest(currentUser(req), req.body) });
}

export async function createInPersonConsultation(req, res) {
  res.status(201).json({ request: await createInPersonConsultationRequest(currentUser(req), req.body) });
}
