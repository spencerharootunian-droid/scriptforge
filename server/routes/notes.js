import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as noteService from '../services/noteService.js';

const router = Router();
router.use(authenticate);

router.get('/', asyncHandler(async (req, res) => {
  const notes = await noteService.listNotes(req.user.id, req.query);
  res.json({ notes });
}));

router.post('/', asyncHandler(async (req, res) => {
  const note = await noteService.createNote(req.user.id, req.body);
  res.status(201).json({ note });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const note = await noteService.getNote(req.params.id, req.user.id);
  res.json({ note });
}));

router.put('/:id', asyncHandler(async (req, res) => {
  const note = await noteService.updateNote(req.params.id, req.user.id, req.body);
  res.json({ note });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  await noteService.deleteNote(req.params.id, req.user.id);
  res.json({ success: true });
}));

router.put('/:id/pin', asyncHandler(async (req, res) => {
  const note = await noteService.togglePin(req.params.id, req.user.id);
  res.json({ note });
}));

export default router;
