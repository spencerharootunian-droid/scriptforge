import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as contentDnaService from '../services/contentDnaService.js';

const router = Router();
router.use(authenticate);

router.get('/', asyncHandler(async (req, res) => {
  const contentDna = await contentDnaService.getContentDna(req.user.id);
  res.json({ contentDna });
}));

router.put('/', asyncHandler(async (req, res) => {
  const contentDna = await contentDnaService.updateContentDna(req.user.id, req.body);
  res.json({ contentDna });
}));

router.post('/analyze', asyncHandler(async (req, res) => {
  const contentDna = await contentDnaService.analyzeContentDna(req.user.id);
  res.json({ contentDna });
}));

export default router;
