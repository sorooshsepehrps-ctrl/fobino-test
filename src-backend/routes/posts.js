import { Router } from 'express';
import { getPosts, refreshPostRanking } from '../controllers/postController.js';

const router = Router();

router.get('/', getPosts);
router.patch('/:id/ranking/refresh', refreshPostRanking);

export default router;
