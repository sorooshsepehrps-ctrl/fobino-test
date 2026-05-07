import { Router } from 'express';
import {
  assignConsultation,
  cancelConsultation,
  completeConsultation,
  getConsultation,
  listConsultations,
  rejectConsultation,
  requestMoreInfo,
  scheduleConsultation,
} from '../controllers/adminConsultationController.js';

const router = Router();

router.get('/consultations', listConsultations);
router.get('/consultations/:id', getConsultation);
router.patch('/consultations/:id/assign', assignConsultation);
router.patch('/consultations/:id/request-more-info', requestMoreInfo);
router.patch('/consultations/:id/schedule', scheduleConsultation);
router.patch('/consultations/:id/complete', completeConsultation);
router.patch('/consultations/:id/cancel', cancelConsultation);
router.patch('/consultations/:id/reject', rejectConsultation);

export default router;
