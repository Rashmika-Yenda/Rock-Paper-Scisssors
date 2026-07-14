import React from 'react';
import { useGame } from '../context/GameContext';
import { playSound } from '../utils/soundHelper';

const WelcomePage: React.FC = () => {
    const { startNewGame } = useGame();

    const handleStart = () => {
        playSound('click');
        startNewGame();
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen px-4 text-center select-none bg-slate-900 text-white">
            <div className="max-w-md w-full space-y-8 glass-panel-dark p-8 rounded-[24px]">
                {/* Brand Header */}
                <div className="space-y-2">
                    <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-green-400 bg-green-400/10 rounded-full">
                        Nutri Delight Present
                    </span>
                    <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-green-400 to-emerald-500 bg-clip-text text-transparent">
                        NUTRI CHALLENGE
                    </h1>
                </div>

                {/* Mascot Area */}
                <div className="relative py-6 flex justify-center">
                    <div className="absolute inset-0 bg-green-500/10 blur-3xl rounded-full scale-75"></div>
                    {/* SVG representations for Mascot */}
                    <svg className="w-56 h-56 mascot-float mascot-breathe relative z-10" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="100" cy="110" r="60" fill="#4CBB17" />
                        <path d="M70 110C70 126.569 83.4315 140 100 140C116.569 140 130 126.569 130 110" stroke="white" strokeWidth="6" strokeLinecap="round" />
                        <circle cx="80" cy="90" r="8" fill="white" />
                        <circle cx="80" cy="90" r="4" fill="black" />
                        <circle cx="120" cy="90" r="8" fill="white" />
                        <circle cx="120" cy="90" r="4" fill="black" />
                        <path d="M85 70C95 65 105 65 115 70" stroke="white" strokeWidth="4" strokeLinecap="round" />
                        {/* Green apron details */}
                        <path d="M70 160 L130 160 L120 200 L80 200 Z" fill="#3ea012" />
                        <path d="M90 160 L100 180 L110 160" stroke="#FFD700" strokeWidth="3" />
                    </svg>
                </div>

                <div className="space-y-4">
                    <h2 className="text-2xl font-bold">Play Rock-Paper-Scissors!</h2>
                    <p className="text-sm text-slate-400">
                        Defeat Nutri, our friendly café host, in a Best-of-3 challenge and win instant rewards!
                    </p>
                </div>

                {/* Pulsing button */}
                <button
                    onClick={handleStart}
                    className="w-full py-4 text-lg font-bold text-slate-900 bg-gradient-to-r from-green-400 to-emerald-400 rounded-xl pulse-glow tap-effect shadow-lg hover:from-green-300 hover:to-emerald-300 transition duration-150"
                >
                    TAP TO PLAY
                </button>
            </div>
        </div>
    );
};

export default WelcomePage;
