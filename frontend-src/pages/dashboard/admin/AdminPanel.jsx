import { useCallback, useEffect, useMemo, useState } from 'react';
import AdminActionModal from '../../../components/admin/AdminActionModal.jsx';
import AdminConsultationDetail from '../../../components/admin/consultations/AdminConsultationDetail.jsx';
import AdminConsultationTable from '../../../components/admin/consultations/AdminConsultationTable.jsx';
import AdminProducerVerificationDetail from '../../../components/admin/producer-verifications/AdminProducerVerificationDetail.jsx';
import AdminProducerVerificationTable from '../../../components/admin/producer-verifications/AdminProducerVerificationTable.jsx';
import {
  approveProducerVerificationLevel,
  assignConsultation,
  cancelConsultation,
  completeConsultation,
  getConsultations,
  getProducerVerifications,
  markProducerVisitCompleted,
  rejectConsultation,
  rejectProducerVerificationLevel,
  requestConsultationMoreInfo,
  requestProducerVerificationResubmit,
  scheduleConsultation,
  scheduleProducerVisit,
} from '../../../services/adminService.js';

const PRODUCER_ACTION_META = {
  approve: { title: 'تایید سطح احراز', description: 'با تایید، ستاره این سطح در بخش‌های عمومی نمایش داده می‌شود.', fields: [] },
  reject: { title: 'رد سطح احراز', description: 'دلیل رد برای کاربر نمایش داده می‌شود.', fields: [{ name: 'reason', label: 'دلیل رد', type: 'textarea' }] },
  request_resubmit: { title: 'درخواست اصلاح', description: 'موارد ناقص را دقیق بنویسید.', fields: [{ name: 'reason', label: 'موارد نیازمند اصلاح', type: 'textarea' }] },
  schedule_visit: { title: 'زمان‌بندی بازدید حضوری', fields: [{ name: 'scheduledAt', label: 'زمان بازدید', type: 'datetime-local' }] },
  mark_visited: { title: 'ثبت انجام بازدید', fields: [{ name: 'adminVisitNotes', label: 'یادداشت بازدید', type: 'textarea' }] },
};

const CONSULTATION_ACTION_META = {
  assign: { title: 'ارجاع به پشتیبانی', fields: [{ name: 'assignedTo', label: 'شناسه مسئول پشتیبانی' }] },
  request_more_info: { title: 'درخواست اطلاعات بیشتر', fields: [{ name: 'publicNote', label: 'پیام قابل نمایش برای کاربر', type: 'textarea' }] },
  schedule: { title: 'زمان‌بندی مشاوره', fields: [{ name: 'scheduledAt', label: 'زمان مشاوره', type: 'datetime-local' }, { name: 'publicNote', label: 'پیام کاربر', type: 'textarea' }] },
  complete: { title: 'تکمیل مشاوره', description: 'سهمیه رزروشده مشاوره مصرف‌شده ثبت می‌شود.', fields: [{ name: 'publicNote', label: 'پیام نهایی کاربر', type: 'textarea' }] },
  cancel: { title: 'لغو مشاوره', description: 'سهمیه رزروشده آزاد می‌شود.', fields: [{ name: 'reason', label: 'دلیل لغو', type: 'textarea' }, { name: 'publicNote', label: 'پیام کاربر', type: 'textarea' }] },
  reject: { title: 'رد مشاوره', description: 'سهمیه رزروشده آزاد می‌شود.', fields: [{ name: 'reason', label: 'دلیل رد', type: 'textarea' }, { name: 'publicNote', label: 'پیام کاربر', type: 'textarea' }] },
};

export default function AdminPanel() {
  const [tab, setTab] = useState('producer-verifications');
  const [producerVerifications, setProducerVerifications] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [selectedProducer, setSelectedProducer] = useState(null);
  const [selectedConsultation, setSelectedConsultation] = useState(null);
  const [modal, setModal] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [verificationResult, consultationResult] = await Promise.all([getProducerVerifications(), getConsultations()]);
      setProducerVerifications(verificationResult);
      setConsultations(consultationResult);
      setSelectedProducer((current) => current ? verificationResult.find((item) => item._id === current._id) || verificationResult[0] : verificationResult[0]);
      setSelectedConsultation((current) => current ? consultationResult.find((item) => item._id === current._id) || consultationResult[0] : consultationResult[0]);
    } catch (requestError) {
      setError(requestError.message || 'خطا در دریافت اطلاعات ادمین');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const modalConfig = useMemo(() => {
    if (!modal) return null;
    return modal.domain === 'producer' ? PRODUCER_ACTION_META[modal.action] : CONSULTATION_ACTION_META[modal.action];
  }, [modal]);

  async function submitModal(form) {
    setIsSaving(true);
    setError('');
    try {
      if (modal.domain === 'producer') {
        const id = selectedProducer._id;
        if (modal.action === 'approve') await approveProducerVerificationLevel(id, modal.level);
        if (modal.action === 'reject') await rejectProducerVerificationLevel(id, modal.level, form.reason);
        if (modal.action === 'request_resubmit') await requestProducerVerificationResubmit(id, modal.level, form.reason);
        if (modal.action === 'schedule_visit') await scheduleProducerVisit(id, form.scheduledAt);
        if (modal.action === 'mark_visited') await markProducerVisitCompleted(id, form.adminVisitNotes);
      } else {
        const id = selectedConsultation._id;
        if (modal.action === 'assign') await assignConsultation(id, form.assignedTo);
        if (modal.action === 'request_more_info') await requestConsultationMoreInfo(id, form.publicNote);
        if (modal.action === 'schedule') await scheduleConsultation(id, form.scheduledAt, form.publicNote);
        if (modal.action === 'complete') await completeConsultation(id, form.publicNote);
        if (modal.action === 'cancel') await cancelConsultation(id, form.reason, form.publicNote);
        if (modal.action === 'reject') await rejectConsultation(id, form.reason, form.publicNote);
      }
      setMessage('اقدام ادمین با موفقیت ثبت شد.');
      setModal(null);
      await refresh();
    } catch (requestError) {
      setError(requestError.message || 'ثبت اقدام ادمین ناموفق بود');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="subscription-page admin-panel-page" dir="rtl">
      <section className="subscription-hero">
        <div>
          <span className="subscription-eyebrow">پنل مدیریت</span>
          <h1>بررسی احراز تولیدکننده و مشاوره‌ها</h1>
          <p>درخواست‌های احراز تولیدکننده و مشاوره را بررسی، تایید، رد، زمان‌بندی و پیگیری کنید.</p>
        </div>
      </section>

      <div className="admin-tabs" role="tablist">
        <button type="button" className={tab === 'producer-verifications' ? 'admin-tab admin-tab--active' : 'admin-tab'} onClick={() => setTab('producer-verifications')}>احراز تولیدکننده</button>
        <button type="button" className={tab === 'consultations' ? 'admin-tab admin-tab--active' : 'admin-tab'} onClick={() => setTab('consultations')}>درخواست‌های مشاوره</button>
      </div>

      {isLoading && <div className="subscription-skeleton">در حال دریافت صف ادمین...</div>}
      {error && <div className="subscription-error" role="alert">{error}</div>}
      {message && <div className="payment-result payment-result--success" role="status"><strong>{message}</strong></div>}

      {!isLoading && !error && tab === 'producer-verifications' && (
        <div className="admin-workspace">
          <AdminProducerVerificationTable verifications={producerVerifications} selectedId={selectedProducer?._id} onSelect={setSelectedProducer} />
          <AdminProducerVerificationDetail verification={selectedProducer} onAction={(action, level) => setModal({ domain: 'producer', action, level })} />
        </div>
      )}

      {!isLoading && !error && tab === 'consultations' && (
        <div className="admin-workspace">
          <AdminConsultationTable consultations={consultations} selectedId={selectedConsultation?._id} onSelect={setSelectedConsultation} />
          <AdminConsultationDetail request={selectedConsultation} onAction={(action) => setModal({ domain: 'consultation', action })} />
        </div>
      )}

      <AdminActionModal
        open={Boolean(modal)}
        title={modalConfig?.title}
        description={modalConfig?.description}
        fields={modalConfig?.fields || []}
        loading={isSaving}
        onClose={() => setModal(null)}
        onSubmit={submitModal}
      />
    </main>
  );
}
