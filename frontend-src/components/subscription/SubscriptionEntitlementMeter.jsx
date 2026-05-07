export default function SubscriptionEntitlementMeter({ label, used = 0, total = 0, suffix = '', helper }) {
  const safeTotal = Number(total || 0);
  const safeUsed = Math.max(0, Number(used || 0));
  const percent = safeTotal > 0 ? Math.min(100, Math.round((safeUsed / safeTotal) * 100)) : 0;

  return (
    <div className="entitlement-meter">
      <div className="entitlement-meter__header">
        <span>{label}</span>
        <strong>{new Intl.NumberFormat('fa-IR').format(safeUsed)} / {new Intl.NumberFormat('fa-IR').format(safeTotal)} {suffix}</strong>
      </div>
      <div className="entitlement-meter__track" aria-hidden="true">
        <span style={{ width: `${percent}%` }} />
      </div>
      {helper && <small>{helper}</small>}
    </div>
  );
}
