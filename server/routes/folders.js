import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateBody } from '../middleware/validateBody.js';
import * as folderService from '../services/folderService.js';

const router = Router();
router.use(authenticate);

router.get('/', asyncHandler(async (req, res) => {
  const folders = await folderService.listFolders(req.user.id);
  res.json({ folders });
}));

router.post('/', validateBody(['name']), asyncHandler(async (req, res) => {
  const folder = await folderService.createFolder(req.user.id, req.body);
  res.status(201).json({ folder });
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const folder = await folderService.updateFolder(req.params.id, req.user.id, req.body);
  res.json({ folder });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  await folderService.deleteFolder(req.params.id, req.user.id);
  res.json({ success: true });
}));

export default router;
