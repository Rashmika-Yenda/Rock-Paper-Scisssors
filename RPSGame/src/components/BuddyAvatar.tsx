import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export type BuddyState =
    | 'idle'
    | 'thinking'
    | 'rock'
    | 'paper'
    | 'scissors'
    | 'happy'
    | 'disappointed'
    | 'draw';

interface BuddyAvatarProps {
    state: BuddyState;
    promptText?: string;
    className?: string;
    large?: boolean;
}

const STATE_CONFIG: Record<BuddyState, { emoji: string; ring: string; glow: string; label: string }> = {
    idle: { emoji: '🥑', ring: 'border-emerald-500/40', glow: 'shadow-emerald-500/20', label: 'Buddy' },
    thinking: { emoji: '🤔', ring: 'border-amber-400/50', glow: 'shadow-amber-400/20', label: 'Thinking...' },
    rock: { emoji: '✊', ring: 'border-slate-400/50', glow: 'shadow-slate-400/20', label: 'Rock' },
    paper: { emoji: '🖐️', ring: 'border-sky-400/50', glow: 'shadow-sky-400/20', label: 'Paper' },
    scissors: { emoji: '✌️', ring: 'border-purple-400/50', glow: 'shadow-purple-400/20', label: 'Scissors' },
    happy: { emoji: '🥳', ring: 'border-emerald-400/60', glow: 'shadow-emerald-400/30', label: 'BUDDY WINS!' },
    disappointed: { emoji: '😭', ring: 'border-red-400/50', glow: 'shadow-red-400/20', label: 'Aww...' },
    draw: { emoji: '😅', ring: 'border-blue-400/50', glow: 'shadow-blue-400/20', label: "It's a Tie" },
};

const BUBBLE_COLOR: Partial<Record<BuddyState, string>> = {
    thinking: 'bg-amber-900/40 border-amber-500/30 text-amber-200',
    happy: 'bg-emerald-900/40 border-emerald-500/30 text-emerald-200',
    disappointed: 'bg-red-900/40 border-red-500/30 text-red-200',
    draw: 'bg-blue-900/40 border-blue-500/30 text-blue-200',
};

const ANIM_VARIANTS: any = {
    idle: {
        y: [0, -10, 0],
        transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
    },
    thinking: {
        rotate: [-4, 4, -4],
        transition: { duration: 0.25, repeat: Infinity },
    },
    happy: {
        y: [0, -20, 0, -10, 0],
        rotate: [-3, 3, 0],
        transition: { duration: 0.7, repeat: Infinity },
    },
    disappointed: {
        y: [0, 5, 0],
        rotate: [-3, 3, -3],
        transition: { duration: 2, repeat: Infinity },
    },
    draw: {
        scale: [1, 0.96, 1],
        transition: { duration: 1.5, repeat: Infinity },
    },
};

export const BuddyAvatar: React.FC<BuddyAvatarProps> = ({
    state,
    promptText = '',
    className = '',
    large = false,
}) => {
    const cfg = STATE_CONFIG[state];
    const bubbleColor = BUBBLE_COLOR[state] ?? 'bg-white/8 border-white/10 text-white/80';
    const anim = ANIM_VARIANTS[state] ?? ANIM_VARIANTS.idle;
    const size = large ? 'w-44 h-44 md:w-52 md:h-52' : 'w-28 h-28 md:w-36 md:h-36';
    const fontSize = large ? 'text-7xl md:text-8xl' : 'text-5xl md:text-6xl';

    return (
        <div className={`flex flex-col items-center justify-center gap-4 ${className}`}>
            {/* Speech bubble */}
            <AnimatePresence mode="wait">
                {promptText && (
                    <motion.div
                        key={promptText}
                        initial={{ scale: 0.8, opacity: 0, y: 8 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.8, opacity: 0, y: 8 }}
                        transition={{ type: 'spring', duration: 0.3 }}
                        className={`relative px-4 py-2.5 rounded-2xl border backdrop-blur-sm text-xs font-semibold text-center max-w-[220px] leading-snug ${bubbleColor}`}
                    >
                        {promptText}
                        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-inherit border-b border-r border-inherit rotate-45" />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Avatar circle */}
            <div className="relative">
                {/* Pulsing outer ring for active states */}
                {(state === 'thinking' || state === 'idle') && (
                    <motion.div
                        className={`absolute inset-0 rounded-full border-2 ${cfg.ring}`}
                        animate={{ scale: [1, 1.15, 1], opacity: [0.6, 0, 0.6] }}
                        transition={{ duration: 2, repeat: Infinity }}
                    />
                )}

                <motion.div
                    animate={anim}
                    className={`${size} rounded-full flex items-center justify-center relative select-none
                        bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm
                        border-2 ${cfg.ring} shadow-2xl ${cfg.glow}`}
                >
                    <span className={`${fontSize} filter drop-shadow-lg`}>{cfg.emoji}</span>

                    {/* State label badge */}
                    <motion.div
                        key={state}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="absolute -bottom-1 -right-1 bg-neutral-900 border border-white/10 text-white/70 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                    >
                        {cfg.label}
                    </motion.div>
                </motion.div>
            </div>
        </div>
    );
};

export default BuddyAvatar;
