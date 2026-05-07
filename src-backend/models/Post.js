import mongoose from 'mongoose';

const postSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true },
  type: { type: String, enum: ['buy', 'sell'], index: true },
  status: { type: String, enum: ['draft', 'active', 'inactive', 'deleted'], default: 'active', index: true },
  nardeban: {
    active: { type: Boolean, default: false, index: true },
    expiresAt: Date,
  },
  ladder: {
    active: { type: Boolean, default: false },
    expiresAt: Date,
  },
  nardebanUntil: Date,
  ladderUntil: Date,
  ranking: {
    priorityBucket: { type: Number, default: 1, index: true },
    reasons: [{ type: String }],
    computedAt: Date,
    subscriptionPlanSnapshot: String,
    producerLevelSnapshot: { type: Number, default: 0 },
  },
}, { timestamps: true });

postSchema.index({ status: 1, 'ranking.priorityBucket': -1, createdAt: -1 });
postSchema.index({ user: 1, status: 1 });

export default mongoose.models.Post || mongoose.model('Post', postSchema);
