import jwt from 'jsonwebtoken';
import AdminUser from '../models/AdminUser.js';
import GameSession from '../models/GameSession.js';
import Coupon from '../models/Coupon.js';

// @desc    Admin authentication & token signing
// @route   POST /api/admin/login
// @access  Public (Rate limited)
export const loginAdmin = async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ success: false, message: 'Please provide username and password' });
    }

    try {
        const user = await AdminUser.findOne({ username });
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid admin credentials' });
        }

        // Sign JWT
        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET || 'supersecretnutridelightkey123',
            { expiresIn: '8h' }
        );

        return res.status(200).json({
            success: true,
            token,
            message: 'Authentication successful',
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Server Authentication Error', error: error.message });
    }
};

// @desc    Get aggregated session statistics for the dashboard
// @route   GET /api/admin/analytics
// @access  Protected (Admin JWT header verification)
export const getAnalytics = async (req, res) => {
    try {
        const totalGamesCount = await GameSession.countDocuments();
        const playerWinsCount = await GameSession.countDocuments({ status: 'player-won' });
        const mascotWinsCount = await GameSession.countDocuments({ status: 'mascot-won' });
        const couponsIssuedCount = await Coupon.countDocuments();
        const couponsRedeemedCount = await Coupon.countDocuments({ status: 'redeemed' });

        const winPercentage = totalGamesCount > 0 ? (playerWinsCount / totalGamesCount) * 100 : 0;

        return res.status(200).json({
            success: true,
            data: {
                totalGamesCount,
                playerWinsCount,
                mascotWinsCount,
                winPercentage,
                couponsIssuedCount,
                couponsRedeemedCount,
            },
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to aggregate analytics', error: error.message });
    }
};

// @desc    Redeem a store coupon by cashier code search
// @route   POST /api/admin/redeem
// @access  Protected (Admin JWT header verification)
export const redeemCoupon = async (req, res) => {
    const { code } = req.body;

    if (!code) {
        return res.status(400).json({ success: false, message: 'Please provide coupon code' });
    }

    try {
        const coupon = await Coupon.findOne({ code: code.toUpperCase() });

        if (!coupon) {
            return res.status(404).json({ success: false, message: 'Coupon not found' });
        }

        if (coupon.status === 'redeemed') {
            return res.status(400).json({ success: false, message: 'This coupon has already been redeemed' });
        }

        // Verify expiration limits
        const isExpired = new Date(coupon.expiresAt).getTime() < Date.now();
        if (coupon.status === 'expired' || isExpired) {
            if (coupon.status !== 'expired') {
                coupon.status = 'expired';
                await coupon.save();
            }
            return res.status(400).json({ success: false, message: 'This coupon has expired' });
        }

        // Mark as redeemed
        coupon.status = 'redeemed';
        coupon.redeemedAt = new Date();
        await coupon.save();

        return res.status(200).json({
            success: true,
            message: 'Coupon redeemed successfully',
            data: {
                code: coupon.code,
                rewardDescription: coupon.rewardDescription,
                redeemedAt: coupon.redeemedAt,
            },
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Redemption processing fail', error: error.message });
    }
};
