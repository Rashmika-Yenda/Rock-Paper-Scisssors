import Coupon from '../models/Coupon.js';
import GameSession from '../models/GameSession.js';
import { rollReward } from '../utils/rewardRules.js';

// Generate code format: NUTRI-XXXX-XXXX
const generateUniqueCode = async () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let isUnique = false;
    let code = '';

    while (!isUnique) {
        const part1 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
        const part2 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
        code = `NUTRI-${part1}-${part2}`;

        const exists = await Coupon.findOne({ code });
        if (!exists) {
            isUnique = true;
        }
    }

    return code;
};

// @desc    Claim reward for winning game session
// @route   POST /api/rewards/claim
// @access  Public (Rate limited)
export const claimReward = async (req, res) => {
    const { sessionId } = req.body;

    if (!sessionId) {
        return res.status(400).json({
            success: false,
            message: 'Please provide sessionId',
        });
    }

    try {
        const session = await GameSession.findOne({ sessionId });

        if (!session) {
            return res.status(404).json({
                success: false,
                message: 'Game session not found',
            });
        }

        // Verify session state
        if (session.status !== 'player-won') {
            return res.status(400).json({
                success: false,
                message: 'Only winning sessions can claim a reward',
            });
        }

        if (session.rewardClaimed) {
            return res.status(400).json({
                success: false,
                message: 'Reward has already been claimed for this session',
            });
        }

        // Session expiry check (15 minutes lifespan)
        const sessionAgeMs = Date.now() - new Date(session.createdAt).getTime();
        const isExpired = sessionAgeMs > 15 * 60 * 1000;
        if (isExpired) {
            session.status = 'expired';
            await session.save();
            return res.status(400).json({
                success: false,
                message: 'Game session has expired. Rewards must be claimed within 15 minutes',
            });
        }

        // Roll reward and generate unique code
        const rolledReward = rollReward();
        const couponCode = await generateUniqueCode();

        // Validity: 7 days
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 7);

        const coupon = await Coupon.create({
            code: couponCode,
            rewardDescription: rolledReward.description,
            status: 'issued',
            sessionId: session._id,
            expiresAt,
        });

        // Mark session as claimed
        session.rewardClaimed = true;
        await session.save();

        return res.status(201).json({
            success: true,
            data: {
                code: coupon.code,
                rewardDescription: coupon.rewardDescription,
                status: coupon.status,
                expiresAt: coupon.expiresAt,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to claim reward',
            error: error.message,
        });
    }
};
