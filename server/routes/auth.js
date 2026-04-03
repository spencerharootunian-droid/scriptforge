import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validateBody } from '../middleware/validateBody.js';
import { authenticate } from '../middleware/auth.js';
import * as authService from '../services/authService.js';

const router = Router();

router.post(
  '/register',
  validateBody(['email', 'password']),
  asyncHandler(async (req, res) => {
    const { email, password, displayName } = req.body;

    if (password.length < 8) {
      return res.status(400).json({
        error: { message: 'Password must be at least 8 characters', code: 'VALIDATION_ERROR' },
      });
    }

    const result = await authService.register({ email, password, displayName });
    res.status(201).json(result);
  })
);

router.post(
  '/login',
  validateBody(['email', 'password']),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const result = await authService.login({ email, password });
    res.json(result);
  })
);

router.post(
  '/refresh',
  validateBody(['refreshToken']),
  asyncHandler(async (req, res) => {
    const result = await authService.refreshToken(req.body.refreshToken);
    res.json(result);
  })
);

router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    const user = await authService.getMe(req.user.id);
    res.json({ user });
  })
);

export default router;
