import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LevelOneProductionPhotosForm from '../../components/producer-verification/LevelOneProductionPhotosForm.jsx';
import LevelThreeVisitRequestForm from '../../components/producer-verification/LevelThreeVisitRequestForm.jsx';
import LevelTwoDocumentsForm from '../../components/producer-verification/LevelTwoDocumentsForm.jsx';
import ProducerVerificationHero from '../../components/producer-verification/ProducerVerificationHero.jsx';
import ProducerVerificationStepper from '../../components/producer-verification/ProducerVerificationStepper.jsx';
import VerificationLevelCard from '../../components/producer-verification/VerificationLevelCard.jsx';
import VerificationSubmitModal from '../../components/producer-verification/VerificationSubmitModal.jsx';
import {
  getMyProducerVerification,
  requestLevelThreeVisit,
  saveLevelOneDraft,
  submitLevelOne,
  submitLevelTwo,
  uploadLevelOnePhotos,
  uploadLevelTwoDocuments,
} from '../../services/producerVerificationService.js';

export default function ProducerVerification() {
  const navigate = useNavigate();
  const [state, setState] = useState({ verification: null, hasProducerSubscription: false, subscription: null });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [confirmAction, setConfirmAction] = useState(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      setState(await getMyProducerVerification());
    } catch (requestError) {
      setError(requestError.message || 'خطا در دریافت وضعیت احراز تولیدکننده');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  async function runAction(action, successMessage) {
    setIsSaving(true);
    setError('');
    setMessage('');
    try {
      await action();
      setMessage(successMessage);
      await refresh();
      setConfirmAction(null);
    } catch (requestError) {
      setError(requestError.message || 'عملیات ناموفق بود');
    } finally {
      setIsSaving(false);
    }
  }

  const verification = state.verification || {};
  const levels = verification.levels || {};

  return (
    <main className="subscription-page producer-verification-page" dir="rtl">
      <ProducerVerificationHero
        publicLevel={verification.publicLevel || 0}
        hasProducerSubscription={state.hasProducerSubscription}
        onBuyProducer={() => navigate('/dashboard/subscription?modal=purchase&plan=producer')}
      />

      {isLoading && <div className="subscription-skeleton">در حال دریافت اطلاعات احراز...</div>}
      {error && <div className="subscription-error" role="alert">{error}</div>}
      {message && <div className="payment-result payment-result--success" role="status"><strong>{message}</strong></div>}

      {!isLoading && !error && (
        <>
          <ProducerVerificationStepper levels={levels} />

          <VerificationLevelCard title="سطح ۱: عکس‌ها و اطلاعات تولیدی" description="نام تولیدی، آدرس، شماره تماس و حداقل ۳ عکس واقعی از تولیدی را ثبت کنید." status={levels.level1?.status}>
            <LevelOneProductionPhotosForm
              verification={verification}
              disabled={isSaving}
              onSaveDraft={(production) => runAction(() => saveLevelOneDraft(production), 'پیش‌نویس سطح ۱ ذخیره شد.')}
              onUploadPhotos={(files) => runAction(() => uploadLevelOnePhotos(files), 'عکس‌های تولیدی آپلود شد.')}
              onSubmit={() => setConfirmAction({
                title: 'ارسال سطح ۱ برای بررسی؟',
                checklist: ['نام تولیدی کامل است.', 'آدرس واقعی و قابل بازدید وارد شده است.', 'حداقل ۳ عکس متعلق به تولیدی خودتان آپلود شده است.'],
                confirmText: 'ارسال سطح ۱ برای بررسی',
                action: () => submitLevelOne(),
                successMessage: 'سطح ۱ برای بررسی ارسال شد.',
              })}
            />
          </VerificationLevelCard>

          <VerificationLevelCard title="سطح ۲: مدارک تولیدی" description="مجوزها، شناسه‌ها، کاتالوگ یا گواهی‌های تولیدی را برای بررسی خصوصی ارسال کنید." status={levels.level2?.status} locked={levels.level1?.status !== 'approved'}>
            <LevelTwoDocumentsForm
              verification={verification}
              disabled={isSaving}
              onUploadDocuments={(files, documentType) => runAction(() => uploadLevelTwoDocuments(files, documentType), 'مدارک سطح ۲ آپلود شد.')}
              onSubmit={() => setConfirmAction({
                title: 'ارسال مدارک سطح ۲؟',
                checklist: ['مدارک خوانا هستند.', 'اطلاعات حساس فقط برای تیم فوبینو ارسال می‌شود.', 'حداقل یک مدرک تولیدی معتبر آپلود شده است.'],
                confirmText: 'ارسال سطح ۲ برای بررسی',
                action: () => submitLevelTwo(),
                successMessage: 'سطح ۲ برای بررسی ارسال شد.',
              })}
            />
          </VerificationLevelCard>

          <VerificationLevelCard title="سطح ۳: بازدید حضوری" description="بعد از تایید سطح ۱ و ۲، درخواست بازدید حضوری ثبت می‌شود و ادامه فرایند توسط تیم فوبینو هماهنگ خواهد شد." status={levels.level3?.status} locked={levels.level1?.status !== 'approved' || levels.level2?.status !== 'approved'}>
            <LevelThreeVisitRequestForm
              verification={verification}
              disabled={isSaving}
              onSubmit={(visitRequest) => setConfirmAction({
                title: 'ثبت درخواست بازدید حضوری؟',
                checklist: ['آدرس دقیق و قابل بازدید است.', 'مسئول هماهنگی و شماره تماس صحیح است.', 'حداقل یک تاریخ پیشنهادی وارد شده است.'],
                confirmText: 'ثبت درخواست بازدید',
                action: () => requestLevelThreeVisit(visitRequest),
                successMessage: 'درخواست بازدید حضوری ثبت شد.',
              })}
            />
          </VerificationLevelCard>
        </>
      )}

      <VerificationSubmitModal
        open={Boolean(confirmAction)}
        title={confirmAction?.title}
        checklist={confirmAction?.checklist}
        confirmText={confirmAction?.confirmText}
        loading={isSaving}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => runAction(confirmAction.action, confirmAction.successMessage)}
      />
    </main>
  );
}
