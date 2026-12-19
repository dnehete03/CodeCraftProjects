import { Router, Request, Response, NextFunction } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { protect } from '../middlewares/auth.middleware';
import rateLimit from 'express-rate-limit';

const router = Router();

// Rate limiting for auth routes to prevent brute force attacks
const authLimiter = (process.env.NODE_ENV === 'production')
  ? rateLimit({
      windowMs: 5 * 60 * 1000, // 5 minutes
      max: 20,
      standardHeaders: true,
      legacyHeaders: false,
      message: 'Too many authentication attempts from this IP, please try again after 5 minutes',
    })
  : (_req: Request, _res: Response, next: NextFunction) => next();

const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many forgot password attempts from this IP, please try again after 15 minutes',
});

const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many reset password attempts from this IP, please try again after 15 minutes',
});

// Apply rate limiter to all auth routes
router.use(authLimiter);

// Public Routes
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);
router.post('/verify-email', AuthController.verifyEmail);
router.post('/send-otp', AuthController.sendOtp);
router.post('/forgot-password', forgotPasswordLimiter, AuthController.forgotPassword);
router.post('/reset-password', resetPasswordLimiter, AuthController.resetPassword);
router.post('/logout', AuthController.logout);

// Protected Route Example
router.get('/me', protect, AuthController.getMe);

export default router;
