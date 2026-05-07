import { buildBadgesForUsers } from '../utils/presenters/userBadgePresenter.js';
import { presentPublicUser } from '../utils/presenters/publicUserPresenter.js';

export async function presentPublicUsersWithBadges(users) {
  const userList = Array.isArray(users) ? users : [users].filter(Boolean);
  const badgeMap = await buildBadgesForUsers(userList.map((user) => user._id || user.id));

  return userList.map((user) => {
    const userId = String(user._id || user.id);
    return presentPublicUser(user, { badges: badgeMap.get(userId) });
  });
}

export async function presentPublicUserWithBadges(user) {
  const [presentedUser] = await presentPublicUsersWithBadges(user);
  return presentedUser || null;
}

export default {
  presentPublicUserWithBadges,
  presentPublicUsersWithBadges,
};
