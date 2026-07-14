import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CountdownOverlayProps {
    count: number; // 3, 2, 1, or 0 = "GO!"
}

const COLORS: Record<number, string> = {
    3: 'from-amber-400 to-orange-500',
    2: 'from-orange-400 to-red-500',
    1: 'from-red-400 to-rose-600',
    0: 'from-emerald-400 to-cyan-500',
};

export const CountdownOverlay: React.FC<CountdownOverlayProps> = ({ count }) => {
    const displayText = count === 0 ? 'GO!' : count.toString();
    const gradient = COLORS[count] ?? 'from-white to-white';

    return (
        <div className="absolute inset-0 flex items-center justify-center z-30 rounded-3xl overflow-hidden pointer-events-none">
            {/* Dark radial blur backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-[3px]" />

            {/* Expanding ring pulse */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={`ring-${count}`}
                    initial={{ scale: 0.4, opacity: 0.8 }}
                    animate={{ scale: 3, opacity: 0 }}
                    transition={{ duration: 0.9, ease: 'easeOut' }}
                    className={`absolute w-32 h-32 rounded-full bg-gradient-to-br ${gradient} opacity-30`}
                />
            </AnimatePresence>

            {/* Number */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={count}
                    initial={{ scale: 0.2, opacity: 0, rotate: -15 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ scale: 1.8, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                    className="relative z-10 flex flex-col items-center"
                >
                    <span
                        className={`font-display font-black select-none tracking-tight leading-none bg-gradient-to-b ${gradient} bg-clip-text text-transparent drop-shadow-2xl
                            ${count === 0 ? 'text-7xl md:text-8xl' : 'text-9xl md:text-[10rem]'}`}
                        style={{ WebkitTextStroke: '1px rgba(255,255,255,0.15)' }}
                    >
                        {displayText}
                    </span>
                    {count === 0 && (
                        <motion.span
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-white/70 text-sm font-bold tracking-widest uppercase mt-1"
                        >
                            Show your hand!
                        </motion.span>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};
export default CountdownOverlay;
