import mongoose from 'mongoose';

const RoundSchema = new mongoose.Schema({
    playerMove: {
        type: String,
        enum: ['rock', 'paper', 'scissors'],
        required: true,
    },
    mascotMove: {
        type: String,
        enum: ['rock', 'paper', 'scissors'],
        required: true,
    },
    outcome: {
        type: String,
        enum: ['win', 'loss', 'tie'],
        required: true,
    },
}, { timestamps: true });

const GameSessionSchema = new mongoose.Schema(
    {
        sessionId: {
            type: String,
            required: true,
            unique: true,
        },
        playerScore: {
            type: Number,
            default: 0,
        },
        mascotScore: {
            type: Number,
            default: 0,
        },
        rounds: [RoundSchema],
        status: {
            type: String,
            enum: ['in-progress', 'player-won', 'mascot-won', 'expired'],
            default: 'in-progress',
        },
        rewardClaimed: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes
GameSessionSchema.index({ createdAt: 1 });

const GameSession = mongoose.model('GameSession', GameSessionSchema);
export default GameSession;
