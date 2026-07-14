import crypto from 'crypto';
import GameSession from '../models/GameSession.js';

// Determine the winner of a single round
const getRoundOutcome = (playerMove, mascotMove) => {
    if (playerMove === mascotMove) {
        return 'tie';
    }
    if (
        (playerMove === 'rock' && mascotMove === 'scissors') ||
        (playerMove === 'scissors' && mascotMove === 'paper') ||
        (playerMove === 'paper' && mascotMove === 'rock')
    ) {
        return 'win';
    }
    return 'loss';
};

// @desc    Initiate new game session
// @route   POST /api/sessions/initiate
// @access  Public
export const initiateSession = async (req, res) => {
    try {
        const sessionId = crypto.randomUUID();
        const session = await GameSession.create({
            sessionId,
            playerScore: 0,
            mascotScore: 0,
            rounds: [],
            status: 'in-progress',
            rewardClaimed: false,
        });

        return res.status(201).json({
            success: true,
            data: {
                sessionId: session.sessionId,
                playerScore: session.playerScore,
                mascotScore: session.mascotScore,
                status: session.status,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to initiate game session',
            error: error.message,
        });
    }
};

// @desc    Play a round of Rock-Paper-Scissors
// @route   POST /api/sessions/round
// @access  Public
export const playRound = async (req, res) => {
    const { sessionId, playerMove } = req.body;

    if (!sessionId || !playerMove) {
        return res.status(400).json({
            success: false,
            message: 'Please provide sessionId and playerMove',
        });
    }

    const validMoves = ['rock', 'paper', 'scissors'];
    if (!validMoves.includes(playerMove)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid playerMove. Must be rock, paper, or scissors',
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

        if (session.status !== 'in-progress') {
            return res.status(400).json({
                success: false,
                message: `Game session is already finished with status: ${session.status}`,
            });
        }

        // Generate Mascot Choice (purely random)
        const mascotMove = validMoves[Math.floor(Math.random() * validMoves.length)];
        const outcome = getRoundOutcome(playerMove, mascotMove);

        // Update session scores and rounds record
        session.rounds.push({
            playerMove,
            mascotMove,
            outcome,
        });

        if (outcome === 'win') {
            session.playerScore += 1;
        } else if (outcome === 'loss') {
            session.mascotScore += 1;
        }

        // Evaluate Win Conditions (Best of 3, first to score 2 wins)
        if (session.playerScore >= 2) {
            session.status = 'player-won';
        } else if (session.mascotScore >= 2) {
            session.status = 'mascot-won';
        }

        await session.save();

        return res.status(200).json({
            success: true,
            data: {
                sessionId: session.sessionId,
                outcome,
                playerMove,
                mascotMove,
                playerScore: session.playerScore,
                mascotScore: session.mascotScore,
                status: session.status,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to process round',
            error: error.message,
        });
    }
};
