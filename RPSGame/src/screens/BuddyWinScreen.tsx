import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

export const BuddyWinScreen: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden select-none text-white"
            style={{ background: '#0a0a0f' }}>

            {/* Background */}
            <div className="absolute inset-0 pointer-events-none">
                <motion.div
                    animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.28, 0.15] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full"
                    style={{ background: 'radial-gradient(circle, rgba(249,115,22,0.3) 0%, transparent 65%)' }}
                />
            </div>

            <div className="relative z-10 flex flex-col items-center text-center gap-8 max-w-md w-full">

                {/* Buddy */}
                <motion.div
                    initial={{ scale: 0, rotate: 15 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 180, damping: 14 }}
                >
                    <motion.div
                        animate={{ y: [0, -14, 0], rotate: [-4, 4, -4] }}
                        transition={{ duration: 1.2, repeat: Infinity }}
                        className="w-36 h-36 md:w-44 md:h-44 rounded-full flex items-center justify-center"
                        style={{
                            background: 'linear-gradient(135deg, rgba(249,115,22,0.2), rgba(239,68,68,0.15))',
                            border: '2px solid rgba(249,115,22,0.35)',
                            boxShadow: '0 0 50px rgba(249,115,22,0.25)',
                            backdropFilter: 'blur(10px)',
                        }}
                    >
                        <span className="text-7xl md:text-8xl">🥑</span>
                    </motion.div>
                </motion.div>

                {/* Title */}
                <motion.div
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="space-y-2"
                >
                    <p className="text-xs font-bold tracking-[0.25em] text-orange-400/70 uppercase">Match Over</p>
                    <h1 className="text-5xl md:text-6xl font-display font-black leading-none"
                        style={{ background: 'linear-gradient(135deg, #f97316, #fb923c)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        BUDDY WINS!
                    </h1>
                    <p className="text-white/50 text-sm mt-2">Buddy played a masterclass round! 🥑</p>
                </motion.div>

                {/* Taunt card */}
                <motion.div
                    initial={{ y: 30, opacity: 0, scale: 0.95 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3, type: 'spring', damping: 16 }}
                    className="w-full px-6 py-5 rounded-3xl text-center"
                    style={{
                        background: 'rgba(249,115,22,0.08)',
                        border: '1px solid rgba(249,115,22,0.2)',
                    }}
                >
                    <p className="text-2xl mb-1">😏</p>
                    <p className="text-white/60 text-sm font-semibold leading-relaxed">
                        "Think you can beat an avocado? Shake hands and try again!"
                    </p>
                    <p className="text-orange-400/60 font-bold text-xs mt-3 uppercase tracking-wider">— Buddy</p>
                </motion.div>

                {/* Actions */}
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.45 }}
                    className="flex flex-col gap-3 w-full"
                >
                    <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => navigate('/')}
                        className="w-full py-4 font-display font-black text-base text-white rounded-2xl"
                        style={{
                            background: 'rgba(255,255,255,0.08)',
                            border: '1px solid rgba(255,255,255,0.12)',
                            boxShadow: '0 6px 20px rgba(0,0,0,0.4)',
                        }}
                    >
                        REMATCH 🔥
                    </motion.button>
                </motion.div>
            </div>
        </div>
    );
};
export default BuddyWinScreen;
