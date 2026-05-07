function normalizeLevel(level) {
  const numericLevel = Number(level || 0);
  if (numericLevel < 0) return 0;
  if (numericLevel > 3) return 3;
  return numericLevel;
}

export default function ProducerBadge({ active = false, level = 0, status = 'not_started', compact = false }) {
  if (!active) return null;

  const safeLevel = normalizeLevel(level);
  const title = safeLevel > 0
    ? `تولیدکننده احرازشده سطح ${safeLevel}`
    : 'اشتراک تولیدکننده فعال؛ احراز هنوز تکمیل نشده';

  return (
    <span
      className={`user-badge user-badge--producer user-badge--producer-level-${safeLevel} ${compact ? 'user-badge--compact' : ''}`}
      title={title}
      aria-label={title}
      data-status={status}
    >
      <span className="user-badge__label">تولیدکننده</span>
      <span className="producer-stars" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <span key={index} className={index < safeLevel ? 'producer-star producer-star--full' : 'producer-star producer-star--empty'}>★</span>
        ))}
      </span>
    </span>
  );
}
