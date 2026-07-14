import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ScoreHUDProps {
    playerScore: number;
    buddyScore: number;
    roundsCount: number;
}

const Pip: React.FC<{ filled: boolean; color: string }> = ({ filled, color }) => (
    <motion.div
        animate={{ scale: filled ? 1 : 0.7, opacity: filled ? 1 : 0.25 }}
        transition={{ type: 'spring', stiffness: 300 }}
        className={`w-3 h-3 rounded-full border ${filled ? color : 'border-white/20 bg-transparent'} ${filled ? 'shadow-lg' : ''}`}
    />
);

const ScoreBlock: React.FC<{
    label: string; score: number; maxScore?: number;
    emoji: string; accent: string; pipColor: string; reverse?: boolean;
}> = ({ label, score, maxScore = 2, emoji, accent, pipColor, reverse }) => (
    <div className={`flex items-center gap-3 ${reverse ? 'flex-row-reverse' : ''}`}>
        <div className={`w-10 h-10 rounded-full ${accent} flex items-center justify-center text-lg shadow-md`}>
            {emoji}
        </div>
        <div className={`flex flex-col ${reverse ? 'items-end' : 'items-start'}`}>
            <span className="text-[9px] font-black tracking-widest text-white/40 uppercase">{label}</span>
            <AnimatePresence mode="wait">
                <motion.span
                    key={score}
                    initial={{ scale: 1.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    className="font-display font-black text-2xl text-white leading-none"
                >
                    {score}
                </motion.span>
            </AnimatePresence>
            <div className={`flex gap-1 mt-1 ${reverse ? 'flex-row-reverse' : ''}`}>
                {Array.from({ length: maxScore }).map((_, i) => (
                    <Pip key={i} filled={i < score} color={pipColor} />
                ))}
            </div>
        </div>
    </div>
);

export const ScoreHUD: React.FC<ScoreHUDProps> = ({ playerScore, buddyScore, roundsCount }) => {
    return (
        <div className="w-full flex items-center justify-between px-4 py-3 glass rounded-2xl border border-white/10">
            <ScoreBlock
                label="YOU" score={playerScore} emoji="👤"
                accent="bg-emerald-500/20 border border-emerald-500/40 text-emerald-300"
                pipColor="bg-emerald-400 border-emerald-400"
            />

            <div className="flex flex-col items-center">
                <span className="text-[9px] font-black text-white/30 tracking-widest uppercase">Best of 3</span>
                <div className="font-display font-black text-sm text-white/40 mt-0.5">
                    RND {roundsCount + 1}
                </div>
            </div>

            <ScoreBlock
                label="BUDDY" score={buddyScore} emoji="🥑"
                accent="bg-orange-500/20 border border-orange-500/40 text-orange-300"
                pipColor="bg-orange-400 border-orange-400"
                reverse
            />
        </div>
    );
};
export default ScoreHUD;
