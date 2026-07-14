import React from 'react';
import { useGame } from '../context/GameContext';
import { QRCodeSVG } from 'qrcode.react';
import { Sparkles, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';

const RewardPage: React.FC = () => {
    const { coupon, requestReward, setGameState } = useGame();

    const handleClaim = async () => {
        // Confetti pop on claim
        confetti({
            particleCount: 150,
            spread: 80,
            origin: { y: 0.6 },
            colors: ['#4CBB17', '#FF7F50', '#FFD700', '#FF69B4'],
        });

        await requestReward();
        setGameState('welcome');
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen px-4 text-center select-none bg-slate-900 text-white">
            <div className="max-w-md w-full space-y-6 glass-panel-dark p-8 rounded-[24px]">
                {/* Congratulations Header */}
                <div className="space-y-2">
                    <div className="flex justify-center">
                        <span className="p-3 bg-amber-500/10 rounded-full text-amber-400 animate-bounce">
                            <Trophy size={36} className="fill-current" />
                        </span>
                    </div>
                    <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-amber-400 to-yellow-300 bg-clip-text text-transparent">
                        YOU DEFEATED NUTRI!
                    </h1>
                    <p className="text-sm text-slate-400">Excellent gameplay! Claim your instant reward card below</p>
                </div>

                {/* The Voucher Coupon display card */}
                <div className="relative py-4">
                    <div className="absolute inset-0 bg-gradient-to-r from-green-500/20 to-emerald-500/20 blur-2xl rounded-full scale-90"></div>

                    <div className="relative bg-gradient-to-br from-green-500 to-emerald-600 p-6 rounded-[20px] text-left shadow-2xl border border-green-400/20 overflow-hidden">
                        {/* Decors */}
                        <div className="absolute -right-8 -top-8 w-24 h-24 bg-white/10 rounded-full"></div>
                        <div className="absolute -left-12 -bottom-12 w-32 h-32 bg-white/5 rounded-full"></div>

                        <div className="flex justify-between items-start">
                            <div>
                                <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-white/20 rounded-full text-white">
                                    Nutri Delight Inst-Prize
                                </span>
                                <h3 className="text-xl font-extrabold text-white mt-2 leading-tight">
                                    {coupon?.rewardDescription || 'Nutri Delight Smoothie Special'}
                                </h3>
                            </div>
                            <Sparkles className="text-yellow-300 fill-current animate-pulse" size={24} />
                        </div>

                        <div className="mt-6 pt-4 border-t border-white/20 flex justify-between items-end">
                            <div>
                                <p className="text-[10px] uppercase text-white/70">Coupon Code</p>
                                <p className="text-lg font-mono font-extrabold text-white tracking-widest mt-0.5">
                                    {coupon?.code || 'NUTRI-XXXX-XXXX'}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-[10px] uppercase text-white/70">Expires</p>
                                <p className="text-xs font-bold text-white mt-0.5">
                                    {coupon?.expiresAt ? new Date(coupon.expiresAt).toLocaleDateString() : '7 Days'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* QR Code section */}
                {coupon?.code && (
                    <div className="bg-white p-4 rounded-2xl inline-block shadow-md mx-auto">
                        <QRCodeSVG value={coupon.code} size={128} level="H" />
                        <p className="text-[10px] font-bold text-slate-800 mt-2 font-mono">{coupon.code}</p>
                    </div>
                )}

                {/* Submit Actions */}
                <div className="pt-2">
                    <button
                        onClick={handleClaim}
                        className="w-full py-4 text-base font-bold text-slate-900 bg-gradient-to-r from-green-400 to-emerald-400 rounded-xl tap-effect hover:from-green-300 hover:to-emerald-300 transition shadow-lg"
                    >
                        PRINT / CLAIM SLIP
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RewardPage;
