import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as scriptService from '../services/scriptService.js';

const router = Router();
router.use(authenticate);

router.get('/', asyncHandler(async (req, res) => {
  const result = await scriptService.listScripts(req.user.id, req.query);
  res.json(result);
}));

router.post('/', asyncHandler(async (req, res) => {
  const script = await scriptService.createScript(req.user.id, req.body);
  res.status(201).json({ script });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const script = await scriptService.getScript(req.params.id, req.user.id);
  res.json({ script });
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const script = await scriptService.updateScript(req.params.id, req.user.id, req.body);
  res.json({ script });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  await scriptService.deleteScript(req.params.id, req.user.id);
  res.json({ success: true });
}));

router.put('/:id/favorite', asyncHandler(async (req, res) => {
  const script = await scriptService.toggleFavorite(req.params.id, req.user.id);
  res.json({ script });
}));

router.put('/:id/move', asyncHandler(async (req, res) => {
  const script = await scriptService.updateScript(req.params.id, req.user.id, { folderId: req.body.folderId });
  res.json({ script });
}));

export default router;
