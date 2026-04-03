import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as viralityService from '../services/viralityAnalysisService.js';
import * as swipeFileService from '../services/swipeFileService.js';

const router = Router();
router.use(authenticate);

// Analyze transcript for virality
router.post('/analyze', asyncHandler(async (req, res) => {
  const { transcript, caption, platform } = req.body;
  const result = await viralityService.analyzeVirality({ transcript, caption, platform });
  res.json(result);
}));

// Get cached virality analysis for a swipe file entry
router.get('/:swipeFileId', asyncHandler(async (req, res) => {
  const result = await viralityService.getAnalysisForEntry(req.params.swipeFileId, req.user.id);
  res.json(result);
}));

// Analyze + save to swipe file entry
router.post('/analyze-and-save/:swipeFileId', asyncHandler(async (req, res) => {
  const entry = await swipeFileService.getEntry(req.params.swipeFileId, req.user.id);
  const result = await viralityService.analyzeVirality({
    transcript: entry.transcript,
    caption: entry.caption,
    platform: entry.platform,
  });
  const updated = await swipeFileService.updateEntry(req.params.swipeFileId, req.user.id, {
    viralityScore: result.viralityScore,
    viralityAnalysis: result.analysis,
  });
  res.json({ entry: updated });
}));

export default router;
