import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';

export const PlayerWinScreen: React.FC = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const end = Date.now() + 3500;
        const frame = () => {
            confetti({ particleCount: 5, angle: 60, spread: 60, origin: { x: 0 }, colors: ['#10B981', '#34D399', '#F59E0B', '#6366F1'] });
            confetti({ particleCount: 5, angle: 120, spread: 60, origin: { x: 1 }, colors: ['#10B981', '#34D399', '#F59E0B', '#6366F1'] });
            if (Date.now() < end) requestAnimationFrame(frame);
        };
        frame();
    }, []);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden select-none text-white"
            style={{ background: '#0a0a0f' }}>

            {/* Background */}
            <div className="absolute inset-0 pointer-events-none">
                <motion.div
                    animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.35, 0.2] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full"
                    style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.3) 0%, transparent 65%)' }}
                />
            </div>

            <div className="relative z-10 flex flex-col items-center text-center gap-8 max-w-md w-full">
                {/* Trophy */}
                <motion.div
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 14 }}
                    className="text-8xl md:text-9xl filter drop-shadow-2xl"
                    style={{ animation: 'float 2.5s ease-in-out infinite' }}
                >
                    🏆
                </motion.div>

                {/* Title */}
                <motion.div
                    initial={{ y: 30, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="space-y-2"
                >
                    <p className="text-xs font-bold tracking-[0.25em] text-emerald-400 uppercase">Victory!</p>
                    <h1 className="text-5xl md:text-6xl font-display font-black leading-none"
                        style={{ background: 'linear-gradient(135deg, #10b981, #34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        YOU WIN!
                    </h1>
                    <p className="text-white/50 text-sm mt-2">You defeated Buddy in the virtual duel!</p>
                </motion.div>

                {/* Reward coupon */}
                <motion.div
                    initial={{ y: 40, opacity: 0, scale: 0.95 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    transition={{ delay: 0.35, type: 'spring', damping: 16 }}
                    className="w-full relative overflow-hidden rounded-3xl p-6"
                    style={{
                        background: 'linear-gradient(135deg, rgba(16,185,129,0.2), rgba(5,150,105,0.3))',
                        border: '1px solid rgba(16,185,129,0.35)',
                        boxShadow: '0 0 40px rgba(16,185,129,0.2)',
                    }}
                >
                    {/* Ticket notch */}
                    <div className="absolute top-1/2 -left-3 -translate-y-1/2 w-6 h-6 rounded-full" style={{ background: '#0a0a0f' }} />
                    <div className="absolute top-1/2 -right-3 -translate-y-1/2 w-6 h-6 rounded-full" style={{ background: '#0a0a0f' }} />
                    <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 border-t border-dashed border-emerald-500/20" />

                    <div className="flex flex-col items-center gap-1 py-3">
                        <span className="text-[10px] font-black tracking-[0.3em] text-emerald-400/70 uppercase">Store Reward</span>
                        <motion.span
                            animate={{ scale: [1, 1.04, 1] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                            className="text-5xl md:text-6xl font-display font-black text-white"
                            style={{ textShadow: '0 0 30px rgba(16,185,129,0.5)' }}
                        >
                            15% OFF
                        </motion.span>
                        <span className="text-xs font-bold text-white/40 bg-white/5 border border-white/10 px-3 py-1 rounded-full mt-1 uppercase tracking-wider">
                            Show to staff · Scan pending
                        </span>
                    </div>
                </motion.div>

                {/* Actions */}
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="flex flex-col gap-3 w-full"
                >
                    <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => navigate('/')}
                        className="w-full py-4 font-display font-black text-base text-white rounded-2xl"
                        style={{
                            background: 'linear-gradient(135deg, #10b981, #059669)',
                            boxShadow: '0 0 25px rgba(16,185,129,0.35), 0 6px 20px rgba(0,0,0,0.4)',
                        }}
                    >
                        PLAY AGAIN 🎮
                    </motion.button>
                </motion.div>
            </div>
        </div>
    );
};
export default PlayerWinScreen;
