import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ConsultationConfirmModal from '../../components/consultations/ConsultationConfirmModal.jsx';
import ConsultationHero from '../../components/consultations/ConsultationHero.jsx';
import ConsultationInsufficientWalletModal from '../../components/consultations/ConsultationInsufficientWalletModal.jsx';
import ConsultationQuotaCard from '../../components/consultations/ConsultationQuotaCard.jsx';
import ConsultationRequestsList from '../../components/consultations/ConsultationRequestsList.jsx';
import InPersonConsultationForm from '../../components/consultations/InPersonConsultationForm.jsx';
import OnlineConsultationForm from '../../components/consultations/OnlineConsultationForm.jsx';
import { calculateSummary } from '../../components/consultations/ConsultationPaymentSummary.jsx';
import { createInPersonConsultation, createOnlineConsultation, getMyConsultations } from '../../services/consultationService.js';
import { getWalletSummary } from '../../services/walletService.js';

export default function Consultations() {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState({ requests: [], quota: null, remainingOnlineConsultationMinutes: 0, inPersonEligible: false });
  const [wallet, setWallet] = useState({ balance: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [insufficientAmount, setInsufficientAmount] = useState(0);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [dashboardResult, walletResult] = await Promise.all([getMyConsultations(), getWalletSummary()]);
      setDashboard(dashboardResult);
      setWallet(walletResult);
    } catch (requestError) {
      setError(requestError.message || 'خطا در دریافت اطلاعات مشاوره');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  async function submitConfirmed() {
    setIsSaving(true);
    setError('');
    try {
      if (confirm.type === 'online') await createOnlineConsultation(confirm.payload);
      else await createInPersonConsultation(confirm.payload);
      setConfirm(null);
      setMessage('درخواست شما ثبت شد و توسط پشتیبانی پیگیری می‌شود.');
      await refresh();
    } catch (requestError) {
      if (requestError.status === 402) setInsufficientAmount(calculateSummary(confirm.payload.durationMinutes, dashboard.remainingOnlineConsultationMinutes).paidAmount);
      else setError(requestError.message || 'ثبت درخواست مشاوره ناموفق بود');
    } finally {
      setIsSaving(false);
    }
  }

  function prepareOnline(payload) {
    const summary = calculateSummary(payload.durationMinutes, dashboard.remainingOnlineConsultationMinutes);
    if (summary.paidAmount > wallet.balance) {
      setInsufficientAmount(summary.paidAmount - wallet.balance);
      return;
    }
    setConfirm({ type: 'online', payload });
  }

  return (
    <main className="subscription-page consultations-page" dir="rtl">
      <ConsultationHero onSubscriptionClick={() => navigate('/dashboard/subscription')} />
      {isLoading && <div className="subscription-skeleton">در حال دریافت اطلاعات مشاوره...</div>}
      {error && <div className="subscription-error" role="alert">{error}</div>}
      {message && <div className="payment-result payment-result--success" role="status"><strong>{message}</strong></div>}
      {!isLoading && !error && (
        <>
          <ConsultationQuotaCard quota={dashboard.quota} remainingMinutes={dashboard.remainingOnlineConsultationMinutes} inPersonEligible={dashboard.inPersonEligible} />
          <OnlineConsultationForm remainingMinutes={dashboard.remainingOnlineConsultationMinutes} disabled={isSaving} onSubmit={prepareOnline} />
          <InPersonConsultationForm eligible={dashboard.inPersonEligible} disabled={isSaving} onSubmit={(payload) => setConfirm({ type: 'in_person', payload })} onBuyProducer={() => navigate('/dashboard/subscription?modal=purchase&plan=producer')} />
          <ConsultationRequestsList requests={dashboard.requests} />
        </>
      )}
      <ConsultationConfirmModal open={Boolean(confirm)} type={confirm?.type} form={confirm?.payload} remainingMinutes={dashboard.remainingOnlineConsultationMinutes} loading={isSaving} onClose={() => setConfirm(null)} onConfirm={submitConfirmed} />
      <ConsultationInsufficientWalletModal open={insufficientAmount > 0} amount={insufficientAmount} onClose={() => setInsufficientAmount(0)} onCharge={() => navigate(`/dashboard/wallet?returnTo=${encodeURIComponent('/dashboard/consultations')}`)} />
    </main>
  );
}
