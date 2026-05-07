import { Router } from 'express';
import upload from '../middleware/upload.js';
import {
  getMe,
  requestVisit,
  saveLevel1Draft,
  saveLevel2Draft,
  sendRevision,
  submitLevel1,
  submitLevel2,
  uploadLevel1Photos,
  uploadLevel2Documents,
} from '../controllers/producerVerificationController.js';

const router = Router();

router.get('/me', getMe);
router.post('/level/1/draft', saveLevel1Draft);
router.post('/level/1/photos', upload.array('photos', 10), uploadLevel1Photos);
router.post('/level/1/submit', submitLevel1);
router.post('/level/2/draft', saveLevel2Draft);
router.post('/level/2/documents', upload.array('documents', 10), uploadLevel2Documents);
router.post('/level/2/submit', submitLevel2);
router.post('/level/3/request-visit', requestVisit);
router.post('/level/:level/revision', sendRevision);

export default router;
