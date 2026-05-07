import { apiRequest } from './httpClient.js';

function unwrapVerification(payload) {
  return payload?.verification || payload?.data?.verification || payload?.data || payload;
}

export async function getMyProducerVerification() {
  return apiRequest('/producer-verification/me');
}

export async function saveLevelOneDraft(production) {
  return unwrapVerification(await apiRequest('/producer-verification/level/1/draft', {
    method: 'POST',
    body: JSON.stringify({ production }),
  }));
}

export async function uploadLevelOnePhotos(files) {
  const formData = new FormData();
  [...files].forEach((file) => formData.append('photos', file));
  return unwrapVerification(await apiRequest('/producer-verification/level/1/photos', {
    method: 'POST',
    body: formData,
  }));
}

export async function submitLevelOne() {
  return unwrapVerification(await apiRequest('/producer-verification/level/1/submit', { method: 'POST' }));
}

export async function uploadLevelTwoDocuments(files, documentType) {
  const formData = new FormData();
  [...files].forEach((file) => formData.append('documents', file));
  if (documentType) formData.append('documentType', documentType);
  return unwrapVerification(await apiRequest('/producer-verification/level/2/documents', {
    method: 'POST',
    body: formData,
  }));
}

export async function submitLevelTwo() {
  return unwrapVerification(await apiRequest('/producer-verification/level/2/submit', { method: 'POST' }));
}

export async function requestLevelThreeVisit(visitRequest) {
  return unwrapVerification(await apiRequest('/producer-verification/level/3/request-visit', {
    method: 'POST',
    body: JSON.stringify(visitRequest),
  }));
}
