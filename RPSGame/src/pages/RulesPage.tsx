import React from 'react';
import { useGame } from '../context/GameContext';
import { Shield, Sparkles, Trophy } from 'lucide-react';
import { playSound } from '../utils/soundHelper';

const RulesPage: React.FC = () => {
    const { setGameState } = useGame();

    const handleBack = () => {
        playSound('click');
        setGameState('welcome');
    };

    const handleStart = () => {
        playSound('click');
        setGameState('playing');
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen px-4 text-center select-none bg-slate-900 text-white">
            <div className="max-w-md w-full space-y-6 glass-panel-dark p-8 rounded-[24px]">
                <div className="space-y-1">
                    <h1 className="text-3xl font-extrabold text-green-400">GAME RULES</h1>
                    <p className="text-sm text-slate-400">Read carefully before you initiate the duel</p>
                </div>

                <div className="space-y-4 text-left">
                    {/* Rule Item 1 */}
                    <div className="flex items-start p-3 bg-slate-800/50 rounded-xl border border-slate-700/50">
                        <span className="p-2 bg-green-500/10 rounded-lg text-green-400 mr-3">
                            <Trophy size={20} />
                        </span>
                        <div>
                            <h3 className="font-bold text-slate-200 text-sm">Best-of-3 Format</h3>
                            <p className="text-xs text-slate-400">The player who scores 2 wins first wins the match.</p>
                        </div>
                    </div>

                    {/* Rule Item 2 */}
                    <div className="flex items-start p-3 bg-slate-800/50 rounded-xl border border-slate-700/50">
                        <span className="p-2 bg-orange-500/10 rounded-lg text-orange-400 mr-3">
                            <Sparkles size={20} />
                        </span>
                        <div>
                            <h3 className="font-bold text-slate-200 text-sm">Instant Win Coupons</h3>
                            <p className="text-xs text-slate-400">Defeated the mascot? Instantly unlock your reward scan-slip.</p>
                        </div>
                    </div>

                    {/* Rule Item 3 */}
                    <div className="flex items-start p-3 bg-slate-800/50 rounded-xl border border-slate-700/50">
                        <span className="p-2 bg-amber-500/10 rounded-lg text-amber-400 mr-3">
                            <Shield size={20} />
                        </span>
                        <div>
                            <h3 className="font-bold text-slate-200 text-sm">Expiration limits</h3>
                            <p className="text-xs text-slate-400">Prizes must be claimed on this kiosk within 15 minutes.</p>
                        </div>
                    </div>
                </div>

                <div className="flex gap-4">
                    <button
                        onClick={handleBack}
                        className="flex-1 py-3 font-semibold text-slate-350 bg-slate-800 rounded-xl tap-effect hover:bg-slate-750 transition"
                    >
                        Go Back
                    </button>

                    <button
                        onClick={handleStart}
                        className="flex-1 py-3 font-bold text-slate-900 bg-gradient-to-r from-green-400 to-emerald-400 rounded-xl tap-effect hover:from-green-300 hover:to-emerald-300 transition"
                    >
                        Start Battle
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RulesPage;
