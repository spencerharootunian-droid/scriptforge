import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

function generateTokens(user) {
  const payload = { id: user.id, email: user.email };
  const token = jwt.sign(payload, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
  const refreshToken = jwt.sign(payload, env.refreshTokenSecret, { expiresIn: env.refreshTokenExpiresIn });
  return { token, refreshToken };
}

function sanitizeUser(user) {
  const { password_hash, ...safe } = user;
  return safe;
}

export async function register({ email, password, displayName }) {
  // Check for existing user
  const existing = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
  if (existing.rows.length > 0) {
    throw new AppError('Email already in use', 409, 'EMAIL_EXISTS');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const { rows } = await query(
    `INSERT INTO users (email, password_hash, display_name)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [email.toLowerCase(), passwordHash, displayName || null]
  );

  const user = rows[0];

  // Create default subscription (free tier)
  await query(
    `INSERT INTO subscriptions (user_id, plan, status, ai_generations_limit, generations_reset_at)
     VALUES ($1, 'free', 'active', 5, NOW() + INTERVAL '30 days')`,
    [user.id]
  ).catch(() => {
    // subscriptions table may not exist yet during early phases
  });

  // Create empty content_dna row
  await query(
    `INSERT INTO content_dna (user_id) VALUES ($1)`,
    [user.id]
  ).catch(() => {
    // content_dna table may not exist yet during early phases
  });

  const tokens = generateTokens(user);
  return { user: sanitizeUser(user), ...tokens };
}

export async function login({ email, password }) {
  const { rows } = await query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
  if (rows.length === 0) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const user = rows[0];
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const tokens = generateTokens(user);
  return { user: sanitizeUser(user), ...tokens };
}

export async function refreshToken(token) {
  try {
    const payload = jwt.verify(token, env.refreshTokenSecret);
    const { rows } = await query('SELECT * FROM users WHERE id = $1', [payload.id]);
    if (rows.length === 0) {
      throw new AppError('User not found', 401, 'USER_NOT_FOUND');
    }

    const user = rows[0];
    const tokens = generateTokens(user);
    return { user: sanitizeUser(user), ...tokens };
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN');
  }
}

export async function getMe(userId) {
  const { rows } = await query('SELECT * FROM users WHERE id = $1', [userId]);
  if (rows.length === 0) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }
  return sanitizeUser(rows[0]);
}
