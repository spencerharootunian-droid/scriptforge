import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as hookService from '../services/hookScorerService.js';

const router = Router();
router.use(authenticate);

router.post('/score', asyncHandler(async (req, res) => {
  const result = await hookService.scoreHook(req.user.id, req.body.hookText);
  res.json(result);
}));

router.get('/', asyncHandler(async (req, res) => {
  const hooks = await hookService.listHookScores(req.user.id, req.query);
  res.json({ hooks });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const hook = await hookService.getHookScore(req.params.id, req.user.id);
  res.json({ hook });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  await hookService.deleteHookScore(req.params.id, req.user.id);
  res.json({ success: true });
}));

router.post('/from-swipe/:swipeFileId', asyncHandler(async (req, res) => {
  const result = await hookService.scoreFromSwipeFile(req.user.id, req.params.swipeFileId);
  res.json(result);
}));

export default router;
