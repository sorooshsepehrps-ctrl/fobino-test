export const TRANSACTION_DOMAINS = Object.freeze(['subscription', 'wallet', 'consultation']);
export const REFERENCE_TYPES = Object.freeze(['subscription', 'wallet_topup', 'consultation_request']);
export const LEGACY_TYPES = Object.freeze(['subscription_purchase', 'wallet_charge', 'consultation_payment']);

export const TRANSACTION_DOMAIN = Object.freeze({
  CONSULTATION: 'consultation',
});

export const REFERENCE_TYPE = Object.freeze({
  CONSULTATION_REQUEST: 'consultation_request',
});

export const LEGACY_TYPE = Object.freeze({
  CONSULTATION_PAYMENT: 'consultation_payment',
});
