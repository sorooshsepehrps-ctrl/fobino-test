import ConsultationRequest from '../models/ConsultationRequest.js';
import Wallet from '../models/Wallet.js';
import { getActiveSubscriptionForUser } from './subscriptionService.js';
import { recordConsultationPayment } from './transactionLedgerService.js';
import {
  assertInPersonConsultationEligible,
  calculateOnlineConsultationPricing,
  consumeReservedConsultationMinutes,
  getRemainingFreeConsultationMinutes,
  releaseReservedConsultationMinutes,
} from '../utils/consultationPricing.js';

function throwStatus(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  throw error;
}

function userId(user) {
  return user.id || user._id;
}

export async function getConsultationDashboard(user) {
  const subscription = await getActiveSubscriptionForUser(userId(user));
  const requests = await ConsultationRequest.find({ user: userId(user) }).sort({ createdAt: -1 }).limit(25);
  return {
    subscription,
    quota: subscription?.consultationQuota || null,
    remainingOnlineConsultationMinutes: getRemainingFreeConsultationMinutes(subscription),
    inPersonEligible: subscription?.plan === 'producer' && subscription?.consultationQuota?.inPersonEligible === true,
    requests,
  };
}

export async function createOnlineConsultationRequest(user, payload) {
  const subscription = await getActiveSubscriptionForUser(userId(user));
  const remainingFreeMinutes = getRemainingFreeConsultationMinutes(subscription);
  const pricing = calculateOnlineConsultationPricing({
    durationMinutes: payload.durationMinutes,
    remainingFreeMinutes,
  });

  let wallet = null;
  if (pricing.paidAmount > 0) {
    wallet = await Wallet.findOne({ user: userId(user) });
    if (!wallet || wallet.balance < pricing.paidAmount) {
      throwStatus('موجودی کیف پول برای پرداخت مشاوره کافی نیست.', 402);
    }
  }

  if (subscription && pricing.freeMinutesReserved > 0) {
    subscription.consultationQuota.onlineReservedMinutes = Number(subscription.consultationQuota.onlineReservedMinutes || 0) + pricing.freeMinutesReserved;
    await subscription.save();
  }

  const request = await ConsultationRequest.create({
    user: userId(user),
    subscription: subscription?._id,
    type: 'online',
    topic: payload.topic || 'other',
    durationMinutes: payload.durationMinutes,
    description: payload.description,
    requesterInfo: payload.requesterInfo,
    productionInfo: payload.productionInfo,
    pricing,
    payment: {
      method: pricing.paidAmount > 0 ? 'wallet' : 'free_quota',
      status: pricing.paidAmount > 0 ? 'paid' : 'not_required',
    },
    status: 'submitted',
  });

  if (pricing.paidAmount > 0) {
    wallet.balance -= pricing.paidAmount;
    await wallet.save();
    const transaction = await recordConsultationPayment({
      userId: userId(user),
      walletId: wallet._id,
      consultationRequestId: request._id,
      amount: pricing.paidAmount,
      durationMinutes: payload.durationMinutes,
      freeMinutesUsed: pricing.freeMinutesReserved,
      topic: payload.topic,
    });
    request.payment.walletTransaction = transaction._id;
    await request.save();
  }

  return request;
}

export async function createInPersonConsultationRequest(user, payload) {
  const subscription = await getActiveSubscriptionForUser(userId(user));
  assertInPersonConsultationEligible(subscription);

  return ConsultationRequest.create({
    user: userId(user),
    subscription: subscription._id,
    type: 'in_person',
    topic: payload.topic || 'other',
    description: payload.description,
    requesterInfo: payload.requesterInfo,
    productionInfo: payload.productionInfo,
    pricing: {
      pricePerHour: 0,
      grossAmount: 0,
      freeMinutesReserved: 0,
      paidMinutes: 0,
      paidAmount: 0,
      currency: 'IRR',
    },
    payment: {
      method: 'offline',
      status: 'not_required',
    },
    status: 'submitted',
  });
}

export async function listAdminConsultations(filters = {}) {
  const query = {};
  if (filters.type) query.type = filters.type;
  if (filters.status) query.status = filters.status;
  return ConsultationRequest.find(query).populate('user', 'fullName username phone email').sort({ createdAt: -1 }).limit(Number(filters.limit || 50));
}

export async function updateConsultationAdminStatus({ requestId, status, admin = {}, releaseFreeQuota = false, consumeFreeQuota = false }) {
  const request = await ConsultationRequest.findById(requestId);
  if (!request) throwStatus('درخواست مشاوره پیدا نشد.', 404);

  request.status = status;
  request.admin = { ...request.admin, ...admin };

  if (request.subscription && request.pricing?.freeMinutesReserved > 0 && (releaseFreeQuota || consumeFreeQuota)) {
    const subscription = await request.populate('subscription').then((doc) => doc.subscription);
    subscription.consultationQuota = releaseFreeQuota
      ? releaseReservedConsultationMinutes(subscription, request.pricing.freeMinutesReserved)
      : consumeReservedConsultationMinutes(subscription, request.pricing.freeMinutesReserved);
    await subscription.save();
  }

  return request.save();
}

export default {
  getConsultationDashboard,
  createOnlineConsultationRequest,
  createInPersonConsultationRequest,
  listAdminConsultations,
  updateConsultationAdminStatus,
};
