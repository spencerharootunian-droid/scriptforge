import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as swipeFileService from '../services/swipeFileService.js';

const router = Router();
router.use(authenticate);

router.get('/', asyncHandler(async (req, res) => {
  const result = await swipeFileService.listEntries(req.user.id, req.query);
  res.json(result);
}));

router.post('/', asyncHandler(async (req, res) => {
  const entry = await swipeFileService.createEntry(req.user.id, req.body);
  res.status(201).json({ entry });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const entry = await swipeFileService.getEntry(req.params.id, req.user.id);
  res.json({ entry });
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const entry = await swipeFileService.updateEntry(req.params.id, req.user.id, req.body);
  res.json({ entry });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  await swipeFileService.deleteEntry(req.params.id, req.user.id);
  res.json({ success: true });
}));

export default router;
