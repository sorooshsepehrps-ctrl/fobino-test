import { Router } from 'express';
import {
  addNote,
  approveLevel,
  getProducerVerification,
  listProducerVerifications,
  markVisited,
  rejectLevel,
  requestResubmit,
  scheduleVisit,
} from '../controllers/adminProducerVerificationController.js';

const router = Router();

router.get('/producer-verifications', listProducerVerifications);
router.get('/producer-verifications/:id', getProducerVerification);
router.patch('/producer-verifications/:id/level/:level/approve', approveLevel);
router.patch('/producer-verifications/:id/level/:level/reject', rejectLevel);
router.patch('/producer-verifications/:id/level/:level/request-resubmit', requestResubmit);
router.patch('/producer-verifications/:id/level/3/schedule', scheduleVisit);
router.patch('/producer-verifications/:id/level/3/mark-visited', markVisited);
router.post('/producer-verifications/:id/notes', addNote);

export default router;
