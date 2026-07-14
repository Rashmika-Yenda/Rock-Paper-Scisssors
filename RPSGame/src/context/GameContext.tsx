import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import API from '../services/api';
import { playSound } from '../utils/soundHelper';

export type GameStatus = 'welcome' | 'rules' | 'playing' | 'thinking' | 'round-result' | 'player-won' | 'mascot-won' | 'expired' | 'loading';
export type Move = 'rock' | 'paper' | 'scissors';
export type Outcome = 'win' | 'loss' | 'tie';

export interface Round {
    playerMove: Move;
    mascotMove: Move;
    outcome: Outcome;
}

export interface CouponDetails {
    code: string;
    rewardDescription: string;
    status: string;
    expiresAt: string;
}

interface GameContextType {
    sessionId: string | null;
    playerScore: number;
    mascotScore: number;
    rounds: Round[];
    gameState: GameStatus;
    lastRoundOutcome: Outcome | null;
    lastPlayerMove: Move | null;
    lastMascotMove: Move | null;
    coupon: CouponDetails | null;
    error: string | null;
    startNewGame: () => Promise<void>;
    submitMove: (move: Move) => Promise<void>;
    requestReward: () => Promise<void>;
    setGameState: (state: GameStatus) => void;
    resetAll: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [playerScore, setPlayerScore] = useState<number>(0);
    const [mascotScore, setMascotScore] = useState<number>(0);
    const [rounds, setRounds] = useState<Round[]>([]);
    const [gameState, setGameStateInner] = useState<GameStatus>('welcome');
    const [lastRoundOutcome, setLastRoundOutcome] = useState<Outcome | null>(null);
    const [lastPlayerMove, setLastPlayerMove] = useState<Move | null>(null);
    const [lastMascotMove, setLastMascotMove] = useState<Move | null>(null);
    const [coupon, setCoupon] = useState<CouponDetails | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Inactivity timeout handler: Reset game if idle for 60 seconds
    useEffect(() => {
        if (gameState === 'welcome') return;

        const timer = setTimeout(() => {
            resetAll();
        }, 60000); // 60s inactivity

        return () => clearTimeout(timer);
    }, [gameState, playerScore, mascotScore, rounds]);

    const setGameState = (state: GameStatus) => {
        setGameStateInner(state);
    };

    const resetAll = () => {
        setSessionId(null);
        setPlayerScore(0);
        setMascotScore(0);
        setRounds([]);
        setGameStateInner('welcome');
        setLastRoundOutcome(null);
        setLastPlayerMove(null);
        setLastMascotMove(null);
        setCoupon(null);
        setError(null);
    };

    const startNewGame = async () => {
        setError(null);
        setGameStateInner('loading');
        try {
            const response = await API.post('/sessions/initiate');
            if (response.data.success) {
                setSessionId(response.data.data.sessionId);
                setPlayerScore(0);
                setMascotScore(0);
                setRounds([]);
                setGameStateInner('rules');
            } else {
                setError('Failed to initialize session.');
                setGameStateInner('welcome');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error connecting to game server.');
            setGameStateInner('welcome');
        }
    };

    const submitMove = async (move: Move) => {
        if (!sessionId) {
            setError('Game session not initialized.');
            setGameStateInner('welcome');
            return;
        }

        setError(null);
        setLastPlayerMove(move);
        setGameStateInner('thinking');

        try {
            const response = await API.post('/sessions/round', {
                sessionId,
                playerMove: move,
            });

            if (response.data.success) {
                const { outcome, mascotMove, playerScore: pScore, mascotScore: mScore, status } = response.data.data;

                setLastMascotMove(mascotMove as Move);
                setLastRoundOutcome(outcome as Outcome);

                // Keep intermediate round values before concluding
                setTimeout(() => {
                    setPlayerScore(pScore);
                    setMascotScore(mScore);
                    setRounds((prev) => [...prev, { playerMove: move, mascotMove: mascotMove as Move, outcome: outcome as Outcome }]);

                    setGameStateInner('round-result');
                    playSound(outcome === 'win' ? 'win' : outcome === 'loss' ? 'loss' : 'click');

                    // Transition to final result page after showing round result for 2 seconds
                    setTimeout(() => {
                        if (status === 'player-won') {
                            playSound('reward');
                            setGameStateInner('player-won');
                        } else if (status === 'mascot-won') {
                            playSound('loss');
                            setGameStateInner('mascot-won');
                        } else {
                            setGameStateInner('playing');
                        }
                    }, 2000);
                }, 1500); // Mascot thinking animation duration
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to submit move.');
            setGameStateInner('playing');
        }
    };

    const requestReward = async () => {
        if (!sessionId) {
            setError('Game session invalid.');
            return;
        }

        setGameStateInner('loading');
        try {
            const response = await API.post('/rewards/claim', { sessionId });
            if (response.data.success) {
                setCoupon(response.data.data);
            } else {
                setError('Coupon selection failed.');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error claiming coupon reward.');
        } finally {
            setGameStateInner('welcome'); // Re-enable welcome after reward state resolves (controlled screen side)
        }
    };

    return (
        <GameContext.Provider
            value={{
                sessionId,
                playerScore,
                mascotScore,
                rounds,
                gameState,
                lastRoundOutcome,
                lastPlayerMove,
                lastMascotMove,
                coupon,
                error,
                startNewGame,
                submitMove,
                requestReward,
                setGameState,
                resetAll,
            }}
        >
            {children}
        </GameContext.Provider>
    );
};

export const useGame = () => {
    const context = useContext(GameContext);
    if (!context) {
        throw new Error('useGame must be used within a GameProvider');
    }
    return context;
};
