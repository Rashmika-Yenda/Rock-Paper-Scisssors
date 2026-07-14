import mongoose from 'mongoose';

const CouponSchema = new mongoose.Schema(
    {
        code: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true,
        },
        rewardDescription: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            enum: ['issued', 'redeemed', 'expired'],
            default: 'issued',
        },
        sessionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'GameSession',
            required: true,
        },
        expiresAt: {
            type: Date,
            required: true,
        },
        redeemedAt: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes
CouponSchema.index({ status: 1 });

const Coupon = mongoose.model('Coupon', CouponSchema);
export default Coupon;
