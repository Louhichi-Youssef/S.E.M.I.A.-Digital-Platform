import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authenticate } from '../middleware/authenticate.js';
import { registerUser, loginUser, getMe } from '../services/auth.service.js';

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: { status: 'error', message: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  nom: z.string().min(2),
  telephone: z.string().min(8),
  entreprise: z.string().optional(),
});

const LoginSchema = z.object({
  identifier: z.string().trim().min(1),
  password: z.string().min(1),
});

// POST /api/auth/register
authRouter.post(
  '/register',
  authLimiter,
  asyncHandler(async (req, res) => {
    const input = RegisterSchema.parse(req.body);
    const result = await registerUser(input);
    res.status(201).json({ status: 'ok', data: result });
  })
);

// POST /api/auth/login
authRouter.post(
  '/login',
  authLimiter,
  asyncHandler(async (req, res) => {
    const input = LoginSchema.parse(req.body);
    const result = await loginUser(input);
    res.status(200).json({ status: 'ok', data: result });
  })
);

// GET /api/auth/me
authRouter.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    const user = await getMe(req.user!.id);
    res.status(200).json({ status: 'ok', data: user });
  })
);
