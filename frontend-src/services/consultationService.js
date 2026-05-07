import { apiRequest } from './httpClient.js';

function unwrapRequest(payload) {
  return payload?.request || payload?.data?.request || payload?.data || payload;
}

export async function getMyConsultations() {
  return apiRequest('/consultations/my');
}

export async function createOnlineConsultation(payload) {
  return unwrapRequest(await apiRequest('/consultations/online', {
    method: 'POST',
    body: JSON.stringify(payload),
  }));
}

export async function createInPersonConsultation(payload) {
  return unwrapRequest(await apiRequest('/consultations/in-person', {
    method: 'POST',
    body: JSON.stringify(payload),
  }));
}
