import express from 'express';
import { loginAdmin, getAnalytics, redeemCoupon } from '../controllers/adminController.js';
import { protect } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Apply rate limiter specifically to admin logins to avoid brute-forcing
router.post('/login', loginLimiter, loginAdmin);

// Protected KPI dashboard and verification actions
router.get('/analytics', protect, getAnalytics);
router.post('/redeem', protect, redeemCoupon);

export default router;
