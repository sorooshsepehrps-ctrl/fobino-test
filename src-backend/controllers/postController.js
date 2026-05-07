import Post from '../models/Post.js';
import { getDefaultPostSortOption } from '../utils/postRanking.js';
import { updatePostRanking } from '../services/postRankingService.js';

function buildPostFilter(query = {}) {
  const filter = { status: 'active' };
  if (query.type) filter.type = query.type;
  if (query.user) filter.user = query.user;
  return filter;
}

function getSortOption(sort) {
  if (sort === 'newest') return { createdAt: -1 };
  if (sort === 'oldest') return { createdAt: 1 };
  return getDefaultPostSortOption();
}

export async function getPosts(req, res) {
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(50, Math.max(1, Number(req.query.limit || 20)));
  const skip = (page - 1) * limit;
  const filter = buildPostFilter(req.query);
  const sortOption = getSortOption(req.query.sort);

  const [posts, total] = await Promise.all([
    Post.find(filter)
      .populate('user', 'fullName username avatar badges')
      .sort(sortOption)
      .skip(skip)
      .limit(limit),
    Post.countDocuments(filter),
  ]);

  res.json({
    posts,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
    sort: req.query.sort || 'fobino_priority',
  });
}

export async function refreshPostRanking(req, res) {
  const post = await updatePostRanking(req.params.id);
  if (!post) {
    res.status(404).json({ message: 'آگهی پیدا نشد.' });
    return;
  }
  res.json({ post });
}
