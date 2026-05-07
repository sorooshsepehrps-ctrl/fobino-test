import Transaction from '../models/Transaction.js';
import { LEGACY_TYPE, REFERENCE_TYPE, TRANSACTION_DOMAIN } from '../constants/transactionTypes.js';

export async function recordConsultationPayment({
  userId,
  walletId,
  consultationRequestId,
  amount,
  durationMinutes,
  freeMinutesUsed,
  topic,
  metadata = {},
}) {
  const hours = Number(durationMinutes || 0) / 60;
  return Transaction.create({
    user: userId,
    wallet: walletId,
    amount,
    currency: 'IRR',
    domain: TRANSACTION_DOMAIN.CONSULTATION,
    type: LEGACY_TYPE.CONSULTATION_PAYMENT,
    referenceType: REFERENCE_TYPE.CONSULTATION_REQUEST,
    reference: consultationRequestId,
    relatedConsultationRequest: consultationRequestId,
    flow: 'wallet_payment',
    impact: 'available_decrease',
    title: 'پرداخت مشاوره آنلاین',
    subtitle: `${new Intl.NumberFormat('fa-IR').format(hours)} ساعت · موضوع ${topic || 'سایر'}`,
    explainer: 'هزینه مشاوره از کیف پول کسر شد و درخواست برای پشتیبانی ارسال شد.',
    metadata: {
      durationMinutes,
      freeMinutesUsed,
      topic,
      ...metadata,
    },
  });
}

export default {
  recordConsultationPayment,
};
