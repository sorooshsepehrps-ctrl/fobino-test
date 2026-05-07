import mongoose from 'mongoose';
import { createDefaultLevels } from '../utils/producerVerificationWorkflow.js';

const fileSchema = new mongoose.Schema({
  type: { type: String },
  title: { type: String },
  url: { type: String, required: true },
  publicId: { type: String },
  caption: { type: String },
  uploadedAt: { type: Date, default: Date.now },
}, { _id: false });

const addressSchema = new mongoose.Schema({
  province: String,
  city: String,
  street: String,
  postalCode: String,
  coordinates: {
    lat: Number,
    lng: Number,
  },
}, { _id: false });

const levelReviewSchema = {
  submittedAt: Date,
  reviewedAt: Date,
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectionReason: String,
  revision: mongoose.Schema.Types.Mixed,
};

const producerVerificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
  activeSubscription: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription' },
  publicLevel: { type: Number, enum: [0, 1, 2, 3], default: 0, index: true },
  overallStatus: {
    type: String,
    enum: ['not_started', 'in_progress', 'pending_review', 'verified_level_1', 'verified_level_2', 'verified_level_3', 'rejected', 'suspended'],
    default: 'not_started',
    index: true,
  },
  production: {
    name: String,
    address: addressSchema,
    phone: String,
    description: String,
  },
  levels: {
    level1: {
      status: { type: String, enum: ['not_started', 'draft', 'pending', 'approved', 'rejected', 'requires_resubmit', 'revision_pending'], default: 'not_started', index: true },
      photos: [fileSchema],
      ...levelReviewSchema,
    },
    level2: {
      status: { type: String, enum: ['locked', 'not_started', 'draft', 'pending', 'approved', 'rejected', 'requires_resubmit', 'revision_pending'], default: 'locked', index: true },
      documents: [fileSchema],
      ...levelReviewSchema,
    },
    level3: {
      status: { type: String, enum: ['locked', 'not_started', 'pending', 'scheduled', 'visited', 'approved', 'rejected', 'cancelled'], default: 'locked', index: true },
      visitRequest: {
        productionName: String,
        address: addressSchema,
        coordinatorName: String,
        coordinatorPhone: String,
        preferredDates: [Date],
        workingHours: String,
        notes: String,
      },
      scheduledAt: Date,
      visitedAt: Date,
      reviewedAt: Date,
      reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      adminVisitNotes: String,
      rejectionReason: String,
    },
  },
  adminNotes: [{
    note: { type: String, required: true },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    addedAt: { type: Date, default: Date.now },
  }],
}, { timestamps: true });

producerVerificationSchema.pre('validate', function ensureDefaultLevels(next) {
  this.levels = {
    ...createDefaultLevels(),
    ...(this.levels?.toObject ? this.levels.toObject() : this.levels || {}),
  };
  next();
});

export default mongoose.models.ProducerVerification || mongoose.model('ProducerVerification', producerVerificationSchema);
