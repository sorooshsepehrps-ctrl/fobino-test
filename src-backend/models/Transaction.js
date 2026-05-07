import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  wallet: { type: mongoose.Schema.Types.ObjectId, ref: 'Wallet' },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'IRR' },
  domain: { type: String, index: true },
  type: { type: String, index: true },
  referenceType: { type: String, index: true },
  reference: { type: mongoose.Schema.Types.ObjectId },
  relatedConsultationRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'ConsultationRequest' },
  flow: { type: String },
  impact: { type: String },
  title: { type: String },
  subtitle: { type: String },
  explainer: { type: String },
  metadata: { type: mongoose.Schema.Types.Mixed },
}, { timestamps: true });

export default mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema);
