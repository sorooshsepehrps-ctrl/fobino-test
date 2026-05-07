import UserTrustBadges from '../../common/UserTrustBadges.jsx';
import PostRankingBadge from '../PostRankingBadge.jsx';

export default function PosterInfo({ user, ranking }) {
  return (
    <div className="poster-info">
      <div className="poster-info__avatar" aria-hidden="true">{user?.avatar ? <img src={user.avatar} alt="" /> : 'ف'}</div>
      <div>
        <strong>{user?.fullName || user?.username || 'کاربر فوبینو'}</strong>
        <div className="poster-info__badges">
          <UserTrustBadges badges={user?.badges} compact />
          <PostRankingBadge ranking={ranking} />
        </div>
      </div>
    </div>
  );
}
