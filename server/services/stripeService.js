import { stripe } from '../config/stripe.js';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { logger } from '../utils/logger.js';

export async function getSubscription(userId) {
  const { rows } = await query('SELECT * FROM subscriptions WHERE user_id = $1', [userId]);
  if (rows.length === 0) {
    // Create default free subscription
    const { rows: newRows } = await query(
      `INSERT INTO subscriptions (user_id, plan, status, ai_generations_limit)
       VALUES ($1, 'free', 'active', 5) RETURNING *`,
      [userId]
    );
    return newRows[0];
  }
  return rows[0];
}

export async function createCheckoutSession(userId, priceId) {
  if (!stripe) throw new AppError('Stripe not configured', 500, 'STRIPE_NOT_CONFIGURED');

  const sub = await getSubscription(userId);
  const { rows: users } = await query('SELECT email FROM users WHERE id = $1', [userId]);
  const email = users[0]?.email;

  // Get or create Stripe customer
  let customerId = sub.stripe_customer_id;
  if (!customerId) {
    const customer = await stripe.customers.create({ email, metadata: { userId } });
    customerId = customer.id;
    await query('UPDATE subscriptions SET stripe_customer_id = $1 WHERE user_id = $2', [customerId, userId]);
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${env.clientUrl}/subscription?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.clientUrl}/subscription`,
    subscription_data: {
      trial_period_days: sub.plan === 'free' ? 7 : undefined,
    },
    metadata: { userId },
  });

  return session.url;
}

export async function createPortalSession(userId) {
  if (!stripe) throw new AppError('Stripe not configured', 500, 'STRIPE_NOT_CONFIGURED');

  const sub = await getSubscription(userId);
  if (!sub.stripe_customer_id) throw new AppError('No Stripe customer', 400, 'NO_CUSTOMER');

  const session = await stripe.billingPortal.sessions.create({
    customer: sub.stripe_customer_id,
    return_url: `${env.clientUrl}/subscription`,
  });

  return session.url;
}

export async function getUsage(userId) {
  const sub = await getSubscription(userId);
  return {
    used: sub.ai_generations_used,
    limit: sub.ai_generations_limit,
    plan: sub.plan,
    resetsAt: sub.generations_reset_at,
  };
}

export async function handleWebhookEvent(event) {
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      const userId = session.metadata?.userId;
      if (!userId) break;

      const subscription = await stripe.subscriptions.retrieve(session.subscription);
      await query(
        `UPDATE subscriptions SET
           stripe_subscription_id = $1, plan = 'pro', status = $2,
           current_period_start = to_timestamp($3), current_period_end = to_timestamp($4),
           trial_ends_at = $5, ai_generations_limit = NULL, updated_at = NOW()
         WHERE user_id = $6`,
        [
          subscription.id,
          subscription.status,
          subscription.current_period_start,
          subscription.current_period_end,
          subscription.trial_end ? new Date(subscription.trial_end * 1000) : null,
          userId,
        ]
      );
      break;
    }

    case 'customer.subscription.updated': {
      const subscription = event.data.object;
      await query(
        `UPDATE subscriptions SET
           status = $1, current_period_start = to_timestamp($2), current_period_end = to_timestamp($3),
           cancel_at_period_end = $4, updated_at = NOW()
         WHERE stripe_subscription_id = $5`,
        [
          subscription.status,
          subscription.current_period_start,
          subscription.current_period_end,
          subscription.cancel_at_period_end,
          subscription.id,
        ]
      );
      break;
    }

    case 'customer.subscription.deleted': {
      const subscription = event.data.object;
      await query(
        `UPDATE subscriptions SET plan = 'free', status = 'canceled', ai_generations_limit = 5, updated_at = NOW()
         WHERE stripe_subscription_id = $1`,
        [subscription.id]
      );
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object;
      if (invoice.subscription) {
        await query(
          `UPDATE subscriptions SET status = 'past_due', updated_at = NOW()
           WHERE stripe_subscription_id = $1`,
          [invoice.subscription]
        );
      }
      break;
    }
  }
}
