export default function VipBadge({ active = false, expiresAt, compact = false }) {
  if (!active) return null;

  const title = expiresAt
    ? `اشتراک VIP فعال تا ${new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(new Date(expiresAt))}`
    : 'اشتراک VIP فعال';

  return (
    <span className={`user-badge user-badge--vip ${compact ? 'user-badge--compact' : ''}`} title={title} aria-label={title}>
      <span aria-hidden="true">◆</span>
      VIP
    </span>
  );
}
