export default function PaymentResultBanner({ status, plan, onRetry, onWallet }) {
  if (!status) return null;

  const isSuccess = status === 'success';
  return (
    <div className={`payment-result payment-result--${isSuccess ? 'success' : 'failed'}`} role="status">
      <div>
        <strong>{isSuccess ? 'پرداخت اشتراک با موفقیت انجام شد.' : 'پرداخت اشتراک کامل نشد.'}</strong>
        <p>
          {isSuccess
            ? `اشتراک ${plan || ''} فعال شد و اطلاعات صفحه به‌روزرسانی شده است.`
            : 'می‌توانید دوباره تلاش کنید یا ابتدا کیف پول خود را شارژ کنید.'}
        </p>
      </div>
      {!isSuccess && (
        <div className="payment-result__actions">
          <button type="button" className="btn btn--primary" onClick={onRetry}>تلاش مجدد</button>
          <button type="button" className="btn btn--danger" onClick={onWallet}>شارژ کیف پول</button>
        </div>
      )}
    </div>
  );
}
