import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as aiService from '../services/aiService.js';

const router = Router();

router.use(authenticate);

// Stream script generation via SSE
router.post('/generate', (req, res, next) => {
  aiService.streamGeneration(req, res).catch(next);
});

// Generate from an existing hook
router.post('/generate-from-hook', (req, res, next) => {
  aiService.generateFromHook(req, res).catch(next);
});

// Chat for notes sidebar (uses same streaming, different conversation_type)
router.post('/chat', (req, res, next) => {
  req.body.conversationType = 'notes_chat';
  aiService.streamGeneration(req, res).catch(next);
});

// List conversations
router.get(
  '/conversations',
  asyncHandler(async (req, res) => {
    const conversations = await aiService.listConversations(req.user.id, req.query.type);
    res.json({ conversations });
  })
);

// Get single conversation
router.get(
  '/conversations/:id',
  asyncHandler(async (req, res) => {
    const conversation = await aiService.getConversationById(req.params.id, req.user.id);
    res.json({ conversation });
  })
);

// Delete conversation
router.delete(
  '/conversations/:id',
  asyncHandler(async (req, res) => {
    await aiService.deleteConversation(req.params.id, req.user.id);
    res.json({ success: true });
  })
);

export default router;
