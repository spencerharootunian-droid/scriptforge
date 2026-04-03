import { Router } from 'express';
import { stripe } from '../config/stripe.js';
import { env } from '../config/env.js';
import { handleWebhookEvent } from '../services/stripeService.js';
import { logger } from '../utils/logger.js';

const router = Router();

// This route receives raw body (express.raw applied in index.js)
router.post('/', async (req, res) => {
  if (!stripe) return res.status(200).json({ received: true });

  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, env.stripeWebhookSecret);
  } catch (err) {
    logger.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    await handleWebhookEvent(event);
  } catch (err) {
    logger.error('Webhook handler error:', err);
  }

  res.json({ received: true });
});

export default router;
