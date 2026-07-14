import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const GESTURES = [
    { emoji: '✊', name: 'Rock', beats: 'Scissors' },
    { emoji: '🖐️', name: 'Paper', beats: 'Rock' },
    { emoji: '✌️', name: 'Scissors', beats: 'Paper' },
];

export const WelcomeScreen: React.FC = () => {
    const navigate = useNavigate();
    const [showHelp, setShowHelp] = useState(false);

    return (
        <div className="min-h-screen bg-[#0a0a0f] text-white font-sans flex flex-col items-center justify-between p-6 relative overflow-hidden select-none">

            {/* Animated background orbs */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <motion.div
                    animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
                    transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full"
                    style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.18) 0%, transparent 70%)' }}
                />
                <motion.div
                    animate={{ x: [0, -20, 0], y: [0, 30, 0] }}
                    transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                    className="absolute -bottom-32 -right-32 w-[500px] h-[500px] rounded-full"
                    style={{ background: 'radial-gradient(circle, rgba(249,115,22,0.15) 0%, transparent 70%)' }}
                />
                <div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] rounded-full"
                    style={{ background: 'radial-gradient(ellipse, rgba(99,102,241,0.07) 0%, transparent 70%)' }}
                />
            </div>

            {/* Header */}
            <div className="w-full flex items-center justify-between z-10 max-w-4xl">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center font-black text-white text-sm shadow-lg" style={{ boxShadow: '0 0 14px rgba(16,185,129,0.5)' }}>
                        N
                    </div>
                    <span className="font-bold text-sm tracking-wide text-white/70">Nutri Delight</span>
                </div>
                <button
                    onClick={() => navigate('/lab')}
                    className="px-3 py-1.5 text-xs font-semibold text-white/40 hover:text-white/70 transition-colors border border-white/10 rounded-full hover:border-white/20"
                >
                    Dev Lab
                </button>
            </div>

            {/* Hero */}
            <div className="flex-1 flex flex-col items-center justify-center text-center z-10 gap-8 py-4 max-w-2xl w-full">

                {/* Mascot */}
                <motion.div
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', duration: 0.7 }}
                    className="relative"
                >
                    {/* Glow ring */}
                    <motion.div
                        animate={{ scale: [1, 1.12, 1], opacity: [0.5, 0.1, 0.5] }}
                        transition={{ duration: 2.5, repeat: Infinity }}
                        className="absolute inset-0 rounded-full"
                        style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.4) 0%, transparent 70%)' }}
                    />
                    <motion.div
                        animate={{ y: [0, -12, 0] }}
                        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                        className="relative w-36 h-36 md:w-44 md:h-44 rounded-full flex items-center justify-center"
                        style={{
                            background: 'linear-gradient(135deg, rgba(16,185,129,0.2) 0%, rgba(249,115,22,0.15) 100%)',
                            border: '2px solid rgba(16,185,129,0.3)',
                            boxShadow: '0 0 40px rgba(16,185,129,0.2), inset 0 0 30px rgba(255,255,255,0.03)',
                            backdropFilter: 'blur(10px)',
                        }}
                    >
                        <span className="text-7xl md:text-8xl filter drop-shadow-lg">🥑</span>
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.5, type: 'spring' }}
                            className="absolute -bottom-2 -right-2 bg-emerald-500 text-white font-black text-xs px-2.5 py-1 rounded-full shadow-lg"
                            style={{ boxShadow: '0 0 12px rgba(16,185,129,0.6)' }}
                        >
                            BUDDY
                        </motion.div>
                    </motion.div>
                </motion.div>

                {/* Title */}
                <motion.div
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.15, duration: 0.6 }}
                    className="space-y-2"
                >
                    <p className="text-xs font-bold tracking-[0.25em] text-emerald-400 uppercase">Nutri Delight Arcade</p>
                    <h1
                        className="text-5xl md:text-7xl font-display font-black leading-none tracking-tight"
                        style={{
                            background: 'linear-gradient(135deg, #ffffff 0%, rgba(255,255,255,0.6) 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}
                    >
                        ROCK PAPER<br />
                        <span style={{
                            background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}>SCISSORS</span>
                    </h1>
                    <p className="text-white/50 text-base font-medium mt-3">
                        vs. Buddy the Avocado · Best of 3 · Camera required
                    </p>
                </motion.div>

                {/* Gesture chips */}
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="flex gap-3"
                >
                    {GESTURES.map((g, i) => (
                        <motion.div
                            key={g.name}
                            initial={{ scale: 0, rotate: -10 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ delay: 0.4 + i * 0.08, type: 'spring' }}
                            className="flex flex-col items-center gap-1.5 px-4 py-3 rounded-2xl"
                            style={{
                                background: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.10)',
                                backdropFilter: 'blur(12px)',
                            }}
                        >
                            <span className="text-3xl">{g.emoji}</span>
                            <span className="text-[10px] font-black text-white/50 tracking-widest uppercase">{g.name}</span>
                        </motion.div>
                    ))}
                </motion.div>

                {/* CTAs */}
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.45 }}
                    className="flex flex-col items-center gap-3 w-full"
                >
                    <motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => navigate('/game')}
                        className="w-full max-w-xs py-4 px-8 font-display font-black text-lg rounded-2xl text-white relative overflow-hidden"
                        style={{
                            background: 'linear-gradient(135deg, #10b981, #059669)',
                            boxShadow: '0 0 30px rgba(16,185,129,0.4), 0 8px 24px rgba(0,0,0,0.4)',
                        }}
                    >
                        {/* shimmer overlay */}
                        <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12 animate-shimmer" />
                        <span className="relative">START PLAYING 🎮</span>
                    </motion.button>

                    <button
                        onClick={() => setShowHelp(true)}
                        className="text-xs text-white/35 hover:text-white/60 font-semibold transition-colors tracking-wide"
                    >
                        How to play?
                    </button>
                </motion.div>
            </div>

            {/* Footer */}
            <div className="text-[10px] text-white/20 font-semibold tracking-widest uppercase pb-2 z-10">
                © 2026 Nutri Delight Co. · All Rights Reserved
            </div>

            {/* Help Modal */}
            <AnimatePresence>
                {showHelp && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-6"
                        style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(12px)' }}
                        onClick={() => setShowHelp(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.92, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.92, y: 20 }}
                            transition={{ type: 'spring', damping: 18 }}
                            onClick={e => e.stopPropagation()}
                            className="w-full max-w-sm rounded-3xl p-7 relative"
                            style={{
                                background: 'rgba(20,20,30,0.95)',
                                border: '1px solid rgba(255,255,255,0.12)',
                                boxShadow: '0 25px 60px rgba(0,0,0,0.6)',
                            }}
                        >
                            <h3 className="text-xl font-display font-black text-white mb-5 flex items-center gap-2">
                                <span>📖</span> How to Play
                            </h3>

                            <div className="space-y-3.5 text-sm text-white/60">
                                {[
                                    'Grant camera permission so Buddy can see your hand.',
                                    'Click PLAY ROUND — countdown starts: 3 → 2 → 1 → GO!',
                                    'Hold your gesture steady at GO — the camera locks it in.',
                                    'First to win 2 rounds takes the match!',
                                ].map((step, i) => (
                                    <div key={i} className="flex gap-3 items-start">
                                        <span className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-black flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                                        <p>{step}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="grid grid-cols-3 gap-2 mt-6 p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                                {GESTURES.map(g => (
                                    <div key={g.name} className="text-center py-2">
                                        <span className="text-2xl">{g.emoji}</span>
                                        <p className="text-[9px] font-black text-white/40 uppercase tracking-wider mt-1">{g.name}</p>
                                        <p className="text-[9px] text-emerald-500/60 mt-0.5">beats {g.beats}</p>
                                    </div>
                                ))}
                            </div>

                            <button
                                onClick={() => setShowHelp(false)}
                                className="w-full mt-5 py-3 rounded-xl font-bold text-sm text-white/80 hover:text-white transition-colors"
                                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.10)' }}
                            >
                                Let's Go! 🚀
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
export default WelcomeScreen;
