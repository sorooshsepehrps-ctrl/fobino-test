import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import CurrentSubscriptionCard from '../../components/subscription/CurrentSubscriptionCard.jsx';
import InsufficientWalletModal from '../../components/subscription/InsufficientWalletModal.jsx';
import PaymentResultBanner from '../../components/subscription/PaymentResultBanner.jsx';
import PlanComparisonGrid from '../../components/subscription/PlanComparisonGrid.jsx';
import PurchaseSubscriptionModal from '../../components/subscription/PurchaseSubscriptionModal.jsx';
import SubscriptionHero from '../../components/subscription/SubscriptionHero.jsx';
import { getMySubscription, getSubscriptionPlans, purchaseSubscription } from '../../services/subscriptionService.js';
import { getWalletSummary } from '../../services/walletService.js';
import { normalizePlanName } from '../../utils.js';

function buildWalletReturnTo(plan) {
  const params = new URLSearchParams({ modal: 'purchase', plan, method: 'wallet', walletReturn: '1' });
  return `/dashboard/subscription?${params.toString()}`;
}

export default function Subscription() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const plansRef = useRef(null);
  const [plans, setPlans] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [wallet, setWallet] = useState({ balance: 0, currency: 'IRR' });
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [selectedPlanName, setSelectedPlanName] = useState(null);
  const [showInsufficientWallet, setShowInsufficientWallet] = useState(false);
  const [purchaseLoading, setPurchaseLoading] = useState(false);
  const [purchaseError, setPurchaseError] = useState('');

  const status = searchParams.get('status');
  const statusPlan = searchParams.get('plan');
  const requestedModal = searchParams.get('modal');
  const requestedMethod = searchParams.get('method') || 'wallet';

  const purchasablePlans = useMemo(
    () => plans.filter((plan) => ['vip', 'producer'].includes(normalizePlanName(plan)) && plan.isPurchasable !== false),
    [plans],
  );

  const selectedPlan = useMemo(
    () => purchasablePlans.find((plan) => normalizePlanName(plan) === selectedPlanName),
    [purchasablePlans, selectedPlanName],
  );

  const currentPlan = normalizePlanName(subscription?.plan) || 'free';

  const refreshData = useCallback(async () => {
    setLoadError('');
    setIsLoading(true);
    try {
      const [plansResult, subscriptionResult, walletResult] = await Promise.all([
        getSubscriptionPlans(),
        getMySubscription(),
        getWalletSummary(),
      ]);
      setPlans(plansResult);
      setSubscription(subscriptionResult);
      setWallet(walletResult);
    } catch (error) {
      setLoadError(error.message || 'خطا در دریافت اطلاعات اشتراک');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  useEffect(() => {
    if (requestedModal === 'purchase' && searchParams.get('plan')) {
      setSelectedPlanName(searchParams.get('plan').toLowerCase());
    }
  }, [requestedModal, searchParams]);

  function updatePurchaseParams(planName, method = requestedMethod) {
    const next = new URLSearchParams(searchParams);
    next.set('modal', 'purchase');
    next.set('plan', planName);
    next.set('method', method || 'wallet');
    setSearchParams(next, { replace: false });
  }

  function openPurchase(planOrName) {
    const planName = typeof planOrName === 'string' ? planOrName : normalizePlanName(planOrName);
    setPurchaseError('');
    setSelectedPlanName(planName);
    updatePurchaseParams(planName, requestedMethod || 'wallet');
  }

  function closePurchase() {
    setPurchaseError('');
    setSelectedPlanName(null);
    const next = new URLSearchParams(searchParams);
    next.delete('modal');
    next.delete('method');
    next.delete('walletReturn');
    setSearchParams(next, { replace: true });
  }

  function goWallet(planName = selectedPlanName || statusPlan || 'vip') {
    const returnTo = buildWalletReturnTo(planName);
    navigate(`/dashboard/wallet?returnTo=${encodeURIComponent(returnTo)}&plan=${planName}&modal=purchase`);
  }

  async function submitPurchase({ plan, method }) {
    setPurchaseLoading(true);
    setPurchaseError('');
    try {
      const result = await purchaseSubscription({
        plan,
        method,
        returnTo: `/dashboard/subscription?status=success&plan=${plan}`,
      });

      if (method === 'zarinpal' && result?.redirectUrl) {
        window.location.assign(result.redirectUrl);
        return;
      }

      await refreshData();
      const next = new URLSearchParams({ status: 'success', plan });
      setSearchParams(next, { replace: true });
      setSelectedPlanName(null);
    } catch (error) {
      setPurchaseError(error.message || 'پرداخت اشتراک ناموفق بود');
    } finally {
      setPurchaseLoading(false);
    }
  }

  function scrollToPlans() {
    plansRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <main className="subscription-page" dir="rtl">
      <SubscriptionHero
        onPlansClick={scrollToPlans}
        onConsultationsClick={() => navigate('/dashboard/consultations')}
        onProducerVerificationClick={() => navigate('/dashboard/producer-verification')}
      />

      <PaymentResultBanner
        status={status}
        plan={statusPlan}
        onRetry={() => openPurchase(statusPlan || 'vip')}
        onWallet={() => goWallet(statusPlan || 'vip')}
      />

      {searchParams.get('walletReturn') === '1' && (
        <div className="payment-result payment-result--success" role="status">
          <div>
            <strong>از کیف پول به صفحه اشتراک برگشتید.</strong>
            <p>اگر شارژ کیف پول موفق بوده است، می‌توانید خرید انتخاب‌شده را از همین پنجره ادامه دهید.</p>
          </div>
        </div>
      )}

      {isLoading && <div className="subscription-skeleton" aria-live="polite">در حال دریافت اطلاعات اشتراک...</div>}
      {loadError && <div className="subscription-error" role="alert">{loadError}</div>}

      {!isLoading && !loadError && (
        <>
          <CurrentSubscriptionCard
            subscription={subscription}
            plans={purchasablePlans}
            onPurchasePlan={openPurchase}
            onProducerVerification={() => navigate('/dashboard/producer-verification')}
          />

          <div ref={plansRef}>
            <PlanComparisonGrid plans={purchasablePlans} currentPlan={currentPlan} onPurchase={openPurchase} />
          </div>
        </>
      )}

      <PurchaseSubscriptionModal
        open={Boolean(selectedPlan)}
        plan={selectedPlan}
        wallet={wallet}
        initialMethod={requestedMethod}
        loading={purchaseLoading}
        error={purchaseError}
        onClose={closePurchase}
        onConfirm={submitPurchase}
        onInsufficientWallet={() => setShowInsufficientWallet(true)}
      />

      <InsufficientWalletModal
        open={showInsufficientWallet}
        plan={selectedPlan}
        walletBalance={wallet.balance}
        onClose={() => setShowInsufficientWallet(false)}
        onCharge={() => goWallet(selectedPlanName)}
      />
    </main>
  );
}
