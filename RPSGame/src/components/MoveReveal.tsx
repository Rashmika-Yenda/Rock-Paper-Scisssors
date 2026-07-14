import React from 'react';
import { motion } from 'framer-motion';
import { type Move } from '../gesture/gestureTypes';

interface MoveRevealProps {
    playerMove: Move | 'none';
    buddyMove: Move;
    outcome: 'win' | 'loss' | 'tie' | 'timeout';
}

const GESTURE_EMOJIS: Record<string, string> = {
    rock: '✊', paper: '🖐️', scissors: '✌️', none: '❓',
};

const OUTCOME_CONFIG = {
    win: { text: '🏆 You Won!', bg: 'from-emerald-500/20 to-emerald-900/40', border: 'border-emerald-500/40', color: 'text-emerald-300' },
    loss: { text: '🥑 Buddy Wins!', bg: 'from-orange-500/20 to-orange-900/40', border: 'border-orange-500/40', color: 'text-orange-300' },
    tie: { text: '🤝 Draw!', bg: 'from-blue-500/20 to-blue-900/40', border: 'border-blue-500/40', color: 'text-blue-300' },
    timeout: { text: '⏱ Time\'s Up!', bg: 'from-red-500/20 to-red-900/40', border: 'border-red-500/40', color: 'text-red-300' },
};

const Card: React.FC<{
    label: string; move: string; direction: number; accent: string;
}> = ({ label, move, direction, accent }) => (
    <motion.div
        initial={{ x: direction * 100, opacity: 0, rotate: direction * 8 }}
        animate={{ x: 0, opacity: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 160, damping: 18, delay: 0.05 }}
        className="flex-1 flex flex-col items-center justify-center gap-2 py-5 px-3 rounded-2xl glass border border-white/10"
    >
        <span className={`text-[9px] font-black tracking-widest uppercase ${accent}`}>{label}</span>
        <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.2 }}
            className="text-6xl md:text-7xl filter drop-shadow-lg select-none"
        >
            {GESTURE_EMOJIS[move]}
        </motion.span>
        <span className="text-xs font-bold text-white/60 uppercase tracking-wide">{move === 'none' ? 'No Hand' : move}</span>
    </motion.div>
);

export const MoveReveal: React.FC<MoveRevealProps> = ({ playerMove, buddyMove, outcome }) => {
    const cfg = OUTCOME_CONFIG[outcome];

    return (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-4 bg-black/70 backdrop-blur-md rounded-3xl z-40">
            {/* Cards row */}
            <div className="flex items-center gap-3 w-full max-w-xs">
                <Card label="You" move={playerMove} direction={-1} accent="text-emerald-400" />

                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', delay: 0.15 }}
                    className="text-white/60 font-black text-lg shrink-0"
                >
                    VS
                </motion.div>

                <Card label="Buddy" move={buddyMove} direction={1} accent="text-orange-400" />
            </div>

            {/* Outcome banner */}
            <motion.div
                initial={{ y: 30, opacity: 0, scale: 0.9 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, type: 'spring', damping: 14 }}
                className={`w-full max-w-xs py-3.5 px-6 rounded-2xl border bg-gradient-to-br ${cfg.bg} ${cfg.border} text-center`}
            >
                <span className={`font-display font-black text-base tracking-wide ${cfg.color}`}>
                    {cfg.text}
                </span>
            </motion.div>
        </div>
    );
};
export default MoveReveal;
