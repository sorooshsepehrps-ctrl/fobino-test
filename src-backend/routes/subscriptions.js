import { Router } from 'express';
import { getMySubscription, getPlans, purchaseSubscription } from '../controllers/subscriptionController.js';

const router = Router();

router.get('/plans', getPlans);
router.get('/my', getMySubscription);
router.post('/purchase', purchaseSubscription);

export default router;
