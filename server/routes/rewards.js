import express from 'express';
import { claimReward } from '../controllers/rewardController.js';
import { claimLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/claim', claimLimiter, claimReward);

export default router;
