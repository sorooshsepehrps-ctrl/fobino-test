import Post from '../models/Post.js';
import ProducerVerification from '../models/ProducerVerification.js';
import Subscription from '../models/Subscription.js';
import { computePostRankingSnapshot } from '../utils/postRanking.js';

export async function getActiveSubscriptionForRanking(userId, now = new Date()) {
  return Subscription.findOne({
    user: userId,
    status: 'active',
    endDate: { $gt: now },
  }).sort({ endDate: -1 }).lean();
}

export async function computePostPriority(post, { now = new Date() } = {}) {
  const userId = post.user?._id || post.user;
  const [subscription, producerVerification] = await Promise.all([
    getActiveSubscriptionForRanking(userId, now),
    ProducerVerification.findOne({ user: userId }).lean(),
  ]);

  return computePostRankingSnapshot({ post, subscription, producerVerification, now });
}

export async function updatePostRanking(postId, { now = new Date() } = {}) {
  const post = await Post.findById(postId);
  if (!post) return null;
  post.ranking = await computePostPriority(post, { now });
  return post.save();
}

export async function updateUserPostsRanking(userId, { now = new Date() } = {}) {
  const [subscription, producerVerification, posts] = await Promise.all([
    getActiveSubscriptionForRanking(userId, now),
    ProducerVerification.findOne({ user: userId }).lean(),
    Post.find({ user: userId, status: 'active' }),
  ]);

  await Promise.all(posts.map((post) => {
    post.ranking = computePostRankingSnapshot({ post, subscription, producerVerification, now });
    return post.save();
  }));

  return posts.length;
}

export async function refreshActivePostsRanking({ now = new Date(), limit = 1000 } = {}) {
  const posts = await Post.find({ status: 'active' }).limit(limit);
  await Promise.all(posts.map((post) => updatePostRanking(post._id, { now })));
  return posts.length;
}

export default {
  computePostPriority,
  updatePostRanking,
  updateUserPostsRanking,
  refreshActivePostsRanking,
};
