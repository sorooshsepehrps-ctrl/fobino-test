import { attachBadgesToUser, createEmptyBadges } from './userBadgePresenter.js';

export function presentPublicUser(user, { badges = createEmptyBadges() } = {}) {
  const userWithBadges = attachBadgesToUser(user, badges);
  if (!userWithBadges) return null;

  return {
    id: userWithBadges._id || userWithBadges.id,
    fullName: userWithBadges.fullName || userWithBadges.name || userWithBadges.username || '',
    username: userWithBadges.username || '',
    avatar: userWithBadges.avatar || userWithBadges.avatarUrl || null,
    badges: userWithBadges.badges,
  };
}

export default presentPublicUser;
