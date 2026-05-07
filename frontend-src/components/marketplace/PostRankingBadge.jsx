const RANKING_LABELS = {
  active_nardeban: 'نردبان شده',
  producer_subscription: 'تولیدکننده',
  vip_subscription: 'VIP',
};

export default function PostRankingBadge({ ranking }) {
  const reason = ranking?.reasons?.find((item) => RANKING_LABELS[item]);
  if (!reason) return null;
  return <span className={`post-ranking-badge post-ranking-badge--${reason}`}>{RANKING_LABELS[reason]}</span>;
}
