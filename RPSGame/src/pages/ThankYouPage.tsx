import React, { useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { Heart } from 'lucide-react';

const ThankYouPage: React.FC = () => {
    const { resetAll } = useGame();

    // Automatic back to welcome redirect after 8 seconds
    useEffect(() => {
        const timer = setTimeout(() => {
            resetAll();
        }, 8000);

        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen px-4 text-center select-none bg-slate-900 text-white">
            <div className="max-w-md w-full space-y-6 glass-panel-dark p-8 rounded-[24px]">
                {/* Animated Heart */}
                <div className="flex justify-center">
                    <div className="p-4 bg-green-500/10 rounded-full text-green-400 animate-pulse">
                        <Heart size={48} className="fill-current" />
                    </div>
                </div>

                <div className="space-y-3">
                    <h1 className="text-3xl font-extrabold text-green-400">THANK YOU!</h1>
                    <p className="text-lg font-semibold text-slate-200">Thanks for playing with Nutri</p>
                    <p className="text-sm text-slate-400">
                        Show your claims ticket to the cashier to redeem your delicious discount!
                    </p>
                </div>

                <div className="pt-4 border-t border-slate-800/80">
                    <button
                        onClick={resetAll}
                        className="w-full py-3 font-bold text-slate-900 bg-gradient-to-r from-green-400 to-emerald-400 rounded-xl tap-effect hover:from-green-300 hover:to-emerald-300 transition"
                    >
                        Play Again
                    </button>
                    <p className="text-xs text-slate-500 mt-3">Returning to home screen automatically...</p>
                </div>
            </div>
        </div>
    );
};

export default ThankYouPage;
