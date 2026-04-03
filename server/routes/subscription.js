import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as stripeService from '../services/stripeService.js';

const router = Router();
router.use(authenticate);

router.get('/', asyncHandler(async (req, res) => {
  const subscription = await stripeService.getSubscription(req.user.id);
  res.json({ subscription });
}));

router.post('/checkout', asyncHandler(async (req, res) => {
  const sessionUrl = await stripeService.createCheckoutSession(req.user.id, req.body.priceId);
  res.json({ sessionUrl });
}));

router.post('/portal', asyncHandler(async (req, res) => {
  const portalUrl = await stripeService.createPortalSession(req.user.id);
  res.json({ portalUrl });
}));

router.get('/usage', asyncHandler(async (req, res) => {
  const usage = await stripeService.getUsage(req.user.id);
  res.json(usage);
}));

export default router;
