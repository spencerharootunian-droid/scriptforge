import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateBody } from '../middleware/validateBody.js';
import * as scraperService from '../services/scraperService.js';

const router = Router();
router.use(authenticate);

router.post('/extract', validateBody(['url']), asyncHandler(async (req, res) => {
  const result = await scraperService.extractFromUrl(req.body.url);
  res.json(result);
}));

export default router;
