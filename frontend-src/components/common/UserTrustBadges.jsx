import ProducerBadge from './ProducerBadge.jsx';
import VipBadge from './VipBadge.jsx';

export default function UserTrustBadges({ badges, compact = false }) {
  const vip = badges?.vip || {};
  const producer = badges?.producer || {};

  if (!vip.active && !producer.active) return null;

  return (
    <span className={`user-trust-badges ${compact ? 'user-trust-badges--compact' : ''}`} aria-label="نشان‌های اعتماد کاربر">
      <VipBadge active={vip.active} expiresAt={vip.expiresAt} compact={compact} />
      <ProducerBadge
        active={producer.active}
        level={producer.verificationLevel}
        status={producer.status}
        compact={compact}
      />
    </span>
  );
}
