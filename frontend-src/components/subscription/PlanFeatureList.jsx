const FEATURE_LABELS = {
  '85_contacts_per_month': '۸۵ دسترسی تماس در هر دوره مصرف',
  'vip_badge': 'نشان VIP در بخش‌های عمومی',
  'producer_badge': 'نشان تولیدکننده با سطح‌بندی ستاره‌ای',
  '20_hours_online_consultation': '۲۰ ساعت مشاوره آنلاین رایگان',
  'priority_support': 'پشتیبانی اولویت‌دار',
  'in_person_consultation_request': 'امکان درخواست مشاوره حضوری',
  'producer_verification_flow': 'دسترسی به فرایند احراز تولیدکننده',
};

export function getFeatureLabel(feature) {
  return FEATURE_LABELS[feature] || feature;
}

export default function PlanFeatureList({ features = [] }) {
  return (
    <ul className="plan-features">
      {features.map((feature) => (
        <li key={feature}>
          <span aria-hidden="true">✓</span>
          {getFeatureLabel(feature)}
        </li>
      ))}
    </ul>
  );
}
