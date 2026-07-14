import React from 'react';
import { useGame, type Move } from '../context/GameContext';
import { Scissors, StickyNote, Circle } from 'lucide-react';

const GamePage: React.FC = () => {
    const {
        playerScore,
        mascotScore,
        gameState,
        lastRoundOutcome,
        lastPlayerMove,
        lastMascotMove,
        submitMove,
    } = useGame();

    const handleMove = (move: Move) => {
        if (gameState === 'playing') {
            submitMove(move);
        }
    };

    const getMoveIcon = (move: Move | null, size = 32) => {
        if (!move) return null;
        switch (move) {
            case 'rock':
                return <Circle size={size} className="fill-current" />;
            case 'paper':
                return <StickyNote size={size} className="fill-current" />;
            case 'scissors':
                return <Scissors size={size} className="fill-current" />;
        }
    };

    return (
        <div className="flex flex-col items-center justify-between min-h-screen px-4 py-8 select-none bg-slate-900 text-white">
            {/* Scoreboard Header */}
            <div className="w-full max-w-md glass-panel-dark px-6 py-4 rounded-[24px] flex justify-between items-center">
                <div className="text-center">
                    <p className="text-xs uppercase tracking-wider text-slate-400">Player</p>
                    <p className="text-3xl font-extrabold text-green-400">{playerScore}</p>
                </div>
                <div className="h-8 w-px bg-slate-800"></div>
                <div className="text-center px-4 py-1.5 bg-slate-800/40 rounded-full border border-slate-700/30">
                    <p className="text-xs font-bold text-slate-350">Best of 3</p>
                </div>
                <div className="h-8 w-px bg-slate-800"></div>
                <div className="text-center">
                    <p className="text-xs uppercase tracking-wider text-slate-400">Nutri AI</p>
                    <p className="text-3xl font-extrabold text-orange-400">{mascotScore}</p>
                </div>
            </div>

            {/* Main Mascot / Gameplay View Arena */}
            <div className="my-8 flex flex-col items-center space-y-6 w-full max-w-sm">
                {/* Mascot Canvas */}
                <div className="relative w-48 h-48 flex items-center justify-center">
                    <div className="absolute inset-0 bg-green-500/10 blur-2xl rounded-full scale-90"></div>

                    {/* Reaction states for Mascot SVGs */}
                    {gameState === 'playing' && (
                        <svg className="w-40 h-40 mascot-breathe relative z-10" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="100" cy="100" r="50" fill="#4CBB17" />
                            {/* Eyes (Normal Idle) */}
                            <circle cx="85" cy="90" r="6" fill="black" />
                            <circle cx="115" cy="90" r="6" fill="black" />
                            {/* Mouth (Smiling / Welcoming) */}
                            <path d="M85 115C85 125 115 125 115 115" stroke="white" strokeWidth="4" strokeLinecap="round" />
                        </svg>
                    )}

                    {gameState === 'thinking' && (
                        <svg className="w-40 h-40 animate-bounce relative z-10" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="100" cy="100" r="50" fill="#4CBB17" />
                            {/* Eyes (Concentrating) */}
                            <path d="M75 90 L90 95" stroke="black" strokeWidth="4" strokeLinecap="round" />
                            <path d="M125 90 L110 95" stroke="black" strokeWidth="4" strokeLinecap="round" />
                            {/* Mouth (Worry / Concentrating) */}
                            <line x1="90" y1="115" x2="110" y2="115" stroke="white" strokeWidth="4" strokeLinecap="round" />
                        </svg>
                    )}

                    {gameState === 'round-result' && (
                        <svg className="w-40 h-40 relative z-10" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="100" cy="100" r="50" fill="#4CBB17" />
                            {lastRoundOutcome === 'loss' ? (
                                <>
                                    {/* Mascot Wins Round: Cheeky Winking Face */}
                                    <path d="M75 90 Q85 80 90 90" stroke="black" strokeWidth="4" strokeLinecap="round" fill="none" />
                                    <circle cx="115" cy="90" r="6" fill="black" />
                                    <path d="M85 110 Q100 130 115 110" stroke="white" strokeWidth="4" fill="white" />
                                </>
                            ) : lastRoundOutcome === 'win' ? (
                                <>
                                    {/* Mascot Loses Round: Surprised / Sweat Face */}
                                    <circle cx="85" cy="85" r="7" fill="black" />
                                    <circle cx="115" cy="85" r="7" fill="black" />
                                    <circle cx="100" cy="115" r="10" fill="white" />
                                    {/* Sweat drop SVG */}
                                    <path d="M135 60 C135 65 130 70 127 70 C124 70 126 65 130 60 Z" fill="#60a5fa" />
                                </>
                            ) : (
                                <>
                                    {/* Tie face */}
                                    <circle cx="85" cy="90" r="6" fill="black" />
                                    <circle cx="115" cy="90" r="6" fill="black" />
                                    <path d="M90 115 Q100 110 110 115" stroke="white" strokeWidth="4" fill="none" />
                                </>
                            )}
                        </svg>
                    )}
                </div>

                {/* Dynamic Display Text / Speech Bubble */}
                <div className="glass-panel-dark px-6 py-3 rounded-2xl w-full text-center border border-slate-800">
                    {gameState === 'playing' && (
                        <p className="text-slate-205 text-sm font-medium">Make your move!</p>
                    )}
                    {gameState === 'thinking' && (
                        <div className="flex items-center justify-center gap-1">
                            <span className="h-2 w-2 bg-green-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                            <span className="h-2 w-2 bg-green-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                            <span className="h-2 w-2 bg-green-400 rounded-full animate-bounce"></span>
                            <p className="text-slate-200 text-sm ml-2 font-bold">Nutri is thinking...</p>
                        </div>
                    )}
                    {gameState === 'round-result' && (
                        <div className="space-y-1">
                            <p className="text-slate-400 text-xs uppercase font-bold tracking-wider">
                                {lastRoundOutcome === 'win' ? 'You Scored!' : lastRoundOutcome === 'loss' ? 'Mascot Scored' : 'Stalemate'}
                            </p>
                            <div className="flex items-center justify-center gap-4 py-1">
                                <div className="flex flex-col items-center bg-slate-850 p-2 rounded-xl text-green-400 border border-slate-700/40">
                                    <span className="text-[10px] uppercase opacity-70 mb-1">You</span>
                                    {getMoveIcon(lastPlayerMove, 24)}
                                </div>
                                <span className="text-slate-500 font-extrabold text-sm">VS</span>
                                <div className="flex flex-col items-center bg-slate-850 p-2 rounded-xl text-orange-400 border border-slate-700/40">
                                    <span className="text-[10px] uppercase opacity-70 mb-1">Nutri</span>
                                    {getMoveIcon(lastMascotMove, 24)}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Move Buttons Panel */}
            <div className="w-full max-w-md pt-4 border-t border-slate-800/80">
                {gameState === 'playing' ? (
                    <div className="grid grid-cols-3 gap-4">
                        <button
                            onClick={() => handleMove('rock')}
                            className="flex flex-col items-center justify-center p-5 bg-slate-800/60 rounded-[20px] border border-slate-750 flex-1 hover:border-green-500/50 hover:bg-slate-800 transition duration-150 group tap-effect"
                        >
                            <span className="text-green-400 group-hover:scale-110 transition duration-200"><Circle size={38} className="fill-current" /></span>
                            <span className="text-xs font-bold uppercase tracking-widest mt-3 text-slate-300">Rock</span>
                        </button>

                        <button
                            onClick={() => handleMove('paper')}
                            className="flex flex-col items-center justify-center p-5 bg-slate-800/60 rounded-[20px] border border-slate-750 flex-1 hover:border-green-500/50 hover:bg-slate-800 transition duration-150 group tap-effect"
                        >
                            <span className="text-green-400 group-hover:scale-110 transition duration-200"><StickyNote size={38} className="fill-current" /></span>
                            <span className="text-xs font-bold uppercase tracking-widest mt-3 text-slate-300">Paper</span>
                        </button>

                        <button
                            onClick={() => handleMove('scissors')}
                            className="flex flex-col items-center justify-center p-5 bg-slate-800/60 rounded-[20px] border border-slate-750 flex-1 hover:border-green-500/50 hover:bg-slate-800 transition duration-150 group tap-effect"
                        >
                            <span className="text-green-400 group-hover:scale-110 transition duration-200"><Scissors size={38} className="fill-current" /></span>
                            <span className="text-xs font-bold uppercase tracking-widest mt-3 text-slate-300">Scissors</span>
                        </button>
                    </div>
                ) : (
                    <div className="flex items-center justify-center py-6 text-slate-500 font-semibold text-sm">
                        Waiting for outcome...
                    </div>
                )}
            </div>
        </div>
    );
};

export default GamePage;
