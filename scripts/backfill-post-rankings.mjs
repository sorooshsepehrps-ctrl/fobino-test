import mongoose from 'mongoose';
import { refreshActivePostsRanking } from '../src-backend/services/postRankingService.js';

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error('MONGODB_URI is required to run the post ranking backfill.');
}

await mongoose.connect(mongoUri);
const count = await refreshActivePostsRanking({ limit: Number(process.env.POST_RANKING_BACKFILL_LIMIT || 5000) });
await mongoose.disconnect();
console.log(`Post ranking backfill completed. Updated ${count} active posts.`);
