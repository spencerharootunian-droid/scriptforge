import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateBody } from '../middleware/validateBody.js';
import * as instagramService from '../services/instagramService.js';

const router = Router();
router.use(authenticate);

router.post('/link', validateBody(['handle']), asyncHandler(async (req, res) => {
  const profile = await instagramService.linkProfile(req.user.id, req.body.handle);
  res.json({ profile });
}));

router.delete('/link', asyncHandler(async (req, res) => {
  await instagramService.unlinkProfile(req.user.id);
  res.json({ success: true });
}));

router.get('/profile', asyncHandler(async (req, res) => {
  const profile = await instagramService.getProfile(req.user.id);
  res.json({ profile });
}));

router.post('/sync', asyncHandler(async (req, res) => {
  const profile = await instagramService.syncProfile(req.user.id);
  res.json({ profile });
}));

export default router;
