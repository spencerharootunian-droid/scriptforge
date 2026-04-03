import { query } from '../config/db.js';
import { AppError } from '../utils/AppError.js';

export async function requirePro(req, res, next) {
  try {
    const { rows } = await query('SELECT plan, status FROM subscriptions WHERE user_id = $1', [req.user.id]);
    if (rows.length === 0 || rows[0].plan !== 'pro' || !['active', 'trialing'].includes(rows[0].status)) {
      throw new AppError('Pro subscription required', 403, 'PRO_REQUIRED');
    }
    next();
  } catch (err) {
    if (err instanceof AppError) return next(err);
    next();
  }
}
