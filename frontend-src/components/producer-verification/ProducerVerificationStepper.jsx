import VerificationStatusBadge from './VerificationStatusBadge.jsx';

export default function ProducerVerificationStepper({ levels = {} }) {
  const items = [
    ['level1', 'سطح ۱', 'عکس‌ها و اطلاعات تولیدی'],
    ['level2', 'سطح ۲', 'مدارک تولیدی'],
    ['level3', 'سطح ۳', 'بازدید حضوری'],
  ];
  return (
    <div className="verification-stepper">
      {items.map(([key, label, description]) => (
        <div className="verification-step" key={key}>
          <strong>{label}</strong>
          <span>{description}</span>
          <VerificationStatusBadge status={levels[key]?.status} />
        </div>
      ))}
    </div>
  );
}
