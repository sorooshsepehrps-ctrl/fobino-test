import mongoose from 'mongoose';
import { getRemainingOnlineConsultationHours, getRemainingOnlineConsultationMinutes } from '../utils/subscriptionQuota.js';

const consultationQuotaSchema = new mongoose.Schema({
  onlineIncludedMinutes: { type: Number, default: 0, min: 0 },
  onlineReservedMinutes: { type: Number, default: 0, min: 0 },
  onlineConsumedMinutes: { type: Number, default: 0, min: 0 },
  onlineReleasedMinutes: { type: Number, default: 0, min: 0 },
  inPersonEligible: { type: Boolean, default: false },
}, { _id: false });

const subscriptionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  plan: { type: String, enum: ['free', 'vip', 'producer', 'silver', 'gold'], required: true, default: 'free', index: true },
  status: { type: String, enum: ['active', 'expired', 'cancelled', 'pending_payment'], default: 'active', index: true },
  startDate: { type: Date },
  endDate: { type: Date, index: true },
  price: { type: Number, default: 0 },
  currency: { type: String, default: 'IRR' },
  usageLimit: { type: Number, default: 0 },
  usage: {
    contactsUsed: { type: Number, default: 0, min: 0 },
    lastResetDate: { type: Date, default: Date.now },
  },
  consultationQuota: { type: consultationQuotaSchema, default: () => ({}) },
  metadata: {
    badge: { type: String },
    entitlements: [{ type: String }],
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

subscriptionSchema.virtual('remainingOnlineConsultationMinutes').get(function remainingOnlineConsultationMinutes() {
  return getRemainingOnlineConsultationMinutes(this.consultationQuota);
});

subscriptionSchema.virtual('remainingOnlineConsultationHours').get(function remainingOnlineConsultationHours() {
  return getRemainingOnlineConsultationHours(this.consultationQuota);
});

subscriptionSchema.index({ user: 1, status: 1, endDate: 1 });

export default mongoose.models.Subscription || mongoose.model('Subscription', subscriptionSchema);
