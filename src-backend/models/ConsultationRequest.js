import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema({
  province: String,
  city: String,
  street: String,
  postalCode: String,
  coordinates: { lat: Number, lng: Number },
}, { _id: false });

const consultationRequestSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  subscription: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription' },
  type: { type: String, enum: ['online', 'in_person'], required: true, index: true },
  topic: { type: String, enum: ['export', 'import', 'marketing', 'technical', 'financial', 'legal', 'business_development', 'other'], default: 'other', index: true },
  durationMinutes: Number,
  description: String,
  requesterInfo: {
    fullName: String,
    phone: String,
    email: String,
    companyName: String,
    role: String,
    city: String,
    province: String,
  },
  productionInfo: {
    productionName: String,
    address: addressSchema,
    website: String,
    description: String,
  },
  pricing: {
    pricePerHour: { type: Number, default: 10_000_000 },
    grossAmount: Number,
    freeMinutesReserved: Number,
    paidMinutes: Number,
    paidAmount: Number,
    currency: { type: String, default: 'IRR' },
  },
  payment: {
    method: { type: String, enum: ['free_quota', 'wallet', 'offline', 'none'], default: 'none' },
    walletTransaction: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction' },
    status: { type: String, enum: ['not_required', 'pending', 'paid', 'failed', 'refunded'], default: 'not_required' },
  },
  status: {
    type: String,
    enum: ['draft', 'pending_payment', 'submitted', 'support_review', 'needs_more_info', 'scheduled', 'completed', 'cancelled', 'rejected'],
    default: 'submitted',
    index: true,
  },
  admin: {
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    scheduledAt: Date,
    internalNotes: String,
    publicNote: String,
    rejectionReason: String,
  },
}, { timestamps: true });

consultationRequestSchema.index({ user: 1, createdAt: -1 });
consultationRequestSchema.index({ type: 1, status: 1, createdAt: -1 });

export default mongoose.models.ConsultationRequest || mongoose.model('ConsultationRequest', consultationRequestSchema);
