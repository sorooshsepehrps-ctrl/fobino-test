import { Router } from 'express';
import { createInPersonConsultation, createOnlineConsultation, getMyConsultations } from '../controllers/consultationController.js';

const router = Router();

router.get('/my', getMyConsultations);
router.post('/online', createOnlineConsultation);
router.post('/in-person', createInPersonConsultation);

export default router;
