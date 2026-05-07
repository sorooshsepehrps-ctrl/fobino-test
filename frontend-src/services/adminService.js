import { apiRequest } from './httpClient.js';

function unwrapList(payload, key) {
  return payload?.[key] || payload?.data?.[key] || [];
}

function unwrapObject(payload, key) {
  return payload?.[key] || payload?.data?.[key] || payload?.data || payload;
}

export async function getProducerVerifications(filters = {}) {
  const params = new URLSearchParams(filters);
  return unwrapList(await apiRequest(`/admin/producer-verifications?${params.toString()}`), 'verifications');
}

export async function getProducerVerification(id) {
  return unwrapObject(await apiRequest(`/admin/producer-verifications/${id}`), 'verification');
}

export async function approveProducerVerificationLevel(id, level) {
  return unwrapObject(await apiRequest(`/admin/producer-verifications/${id}/level/${level}/approve`, { method: 'PATCH' }), 'verification');
}

export async function rejectProducerVerificationLevel(id, level, reason) {
  return unwrapObject(await apiRequest(`/admin/producer-verifications/${id}/level/${level}/reject`, { method: 'PATCH', body: JSON.stringify({ reason }) }), 'verification');
}

export async function requestProducerVerificationResubmit(id, level, reason) {
  return unwrapObject(await apiRequest(`/admin/producer-verifications/${id}/level/${level}/request-resubmit`, { method: 'PATCH', body: JSON.stringify({ reason }) }), 'verification');
}

export async function scheduleProducerVisit(id, scheduledAt) {
  return unwrapObject(await apiRequest(`/admin/producer-verifications/${id}/level/3/schedule`, { method: 'PATCH', body: JSON.stringify({ scheduledAt }) }), 'verification');
}

export async function markProducerVisitCompleted(id, adminVisitNotes) {
  return unwrapObject(await apiRequest(`/admin/producer-verifications/${id}/level/3/mark-visited`, { method: 'PATCH', body: JSON.stringify({ adminVisitNotes }) }), 'verification');
}

export async function addProducerVerificationNote(id, note) {
  return unwrapObject(await apiRequest(`/admin/producer-verifications/${id}/notes`, { method: 'POST', body: JSON.stringify({ note }) }), 'verification');
}

export async function getConsultations(filters = {}) {
  const params = new URLSearchParams(filters);
  return unwrapList(await apiRequest(`/admin/consultations?${params.toString()}`), 'consultations');
}

export async function getConsultation(id) {
  return unwrapObject(await apiRequest(`/admin/consultations/${id}`), 'request');
}

export async function assignConsultation(id, assignedTo) {
  return unwrapObject(await apiRequest(`/admin/consultations/${id}/assign`, { method: 'PATCH', body: JSON.stringify({ assignedTo }) }), 'request');
}

export async function requestConsultationMoreInfo(id, publicNote) {
  return unwrapObject(await apiRequest(`/admin/consultations/${id}/request-more-info`, { method: 'PATCH', body: JSON.stringify({ publicNote }) }), 'request');
}

export async function scheduleConsultation(id, scheduledAt, publicNote) {
  return unwrapObject(await apiRequest(`/admin/consultations/${id}/schedule`, { method: 'PATCH', body: JSON.stringify({ scheduledAt, publicNote }) }), 'request');
}

export async function completeConsultation(id, publicNote) {
  return unwrapObject(await apiRequest(`/admin/consultations/${id}/complete`, { method: 'PATCH', body: JSON.stringify({ publicNote }) }), 'request');
}

export async function cancelConsultation(id, reason, publicNote) {
  return unwrapObject(await apiRequest(`/admin/consultations/${id}/cancel`, { method: 'PATCH', body: JSON.stringify({ reason, publicNote }) }), 'request');
}

export async function rejectConsultation(id, reason, publicNote) {
  return unwrapObject(await apiRequest(`/admin/consultations/${id}/reject`, { method: 'PATCH', body: JSON.stringify({ reason, publicNote }) }), 'request');
}
