export default function ProducerSubscriptionNotice({ compact = false }) {
  return (
    <div className={`producer-notice ${compact ? 'producer-notice--compact' : ''}`}>
      <strong>نکته مهم درباره اشتراک تولیدکننده</strong>
      <p>خرید اشتراک تولیدکننده به معنی تأیید تولیدی نیست. نشان ستاره‌دار تولیدکننده بعد از احراز سطح‌های تولیدی نمایش داده می‌شود.</p>
    </div>
  );
}
