import VerificationStatusBadge from './VerificationStatusBadge.jsx';

export default function VerificationLevelCard({ title, description, status, locked, children }) {
  return (
    <section className={`verification-level-card ${locked ? 'verification-level-card--locked' : ''}`}>
      <header>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <VerificationStatusBadge status={locked ? 'locked' : status} />
      </header>
      {locked ? <div className="inline-warning">این مرحله بعد از تایید سطح‌های قبلی فعال می‌شود.</div> : children}
    </section>
  );
}
