import React, { useEffect, useReducer, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCamera } from '../camera/useCamera';
import CameraView from '../components/CameraView';
import ScoreHUD from '../components/ScoreHUD';
import BuddyAvatar, { type BuddyState } from '../components/BuddyAvatar';
import CountdownOverlay from '../components/CountdownOverlay';
import MoveReveal from '../components/MoveReveal';
import { useGestureDetection } from '../gesture/useGestureDetection';
import { gameReducer, INITIAL_STATE } from '../game/gameReducer';
import { generateBuddyMove } from '../game/gameEngine';
import AudioManager from '../audio/AudioManager';
import { useVoiceStart } from '../voice/useVoiceStart';

export const GameScreen: React.FC = () => {
    const navigate = useNavigate();
    const [gameState, dispatch] = useReducer(gameReducer, INITIAL_STATE);
    const audio = AudioManager.getInstance();

    const [isMuted, setIsMuted] = useState(audio.getMuted());
    const toggleMute = () => {
        const next = !isMuted;
        setIsMuted(next);
        audio.setMuted(next);
        audio.playClick();
    };

    const { videoRef, error: cameraError, isLoading: cameraLoading, startCamera, stopCamera } = useCamera();

    const isGestureActive =
        gameState.gameState === 'cameraReady' ||
        gameState.gameState === 'countdown' ||
        gameState.gameState === 'capture';

    const { isModelLoading, isHandPresent, stableGesture, detectionPrompt, loadModel, resetPipeline } =
        useGestureDetection({ videoRef, isActive: isGestureActive });

    const stableGestureRef = useRef(stableGesture);
    useEffect(() => { stableGestureRef.current = stableGesture; }, [stableGesture]);

    const [countdownTick, setCountdownTick] = useState<number>(3);
    const countdownIntervalRef = useRef<number | null>(null);
    const captureTimeoutRef = useRef<number | null>(null);

    useEffect(() => {
        const initGame = async () => {
            dispatch({ type: 'INITIATE_CAMERA' });
            try {
                await startCamera();
                await loadModel();
                dispatch({ type: 'CAMERA_READY' });
            } catch (err: any) {
                dispatch({ type: 'SET_ERROR', message: err.message || 'Camera / model initialization failed.' });
            }
        };
        initGame();
        return () => { stopCamera(); cleanupTimers(); };
    }, [startCamera, loadModel, stopCamera]);

    const cleanupTimers = () => {
        if (countdownIntervalRef.current) { clearInterval(countdownIntervalRef.current); countdownIntervalRef.current = null; }
        if (captureTimeoutRef.current) { clearTimeout(captureTimeoutRef.current); captureTimeoutRef.current = null; }
    };

    const startCapturePhase = () => {
        cleanupTimers();
        let attempts = 0;
        const verifyGesture = () => {
            const g = stableGestureRef.current;
            if (g && g !== 'none') {
                cleanupTimers();
                dispatch({ type: 'CAPTURE_PLAYER_MOVE', playerMove: g });
                dispatch({ type: 'RESOLVE_ROUND' });
            } else if (++attempts >= 20) {
                cleanupTimers();
                dispatch({ type: 'CAPTURE_PLAYER_MOVE', playerMove: 'none' });
                dispatch({ type: 'RESOLVE_ROUND' });
                audio.playDraw();
            } else {
                captureTimeoutRef.current = window.setTimeout(verifyGesture, 100);
            }
        };
        captureTimeoutRef.current = window.setTimeout(verifyGesture, 100);
    };

    const triggerMatchCountdown = () => {
        if (gameState.gameState !== 'cameraReady' || isModelLoading || cameraLoading) return;
        cleanupTimers();
        resetPipeline();
        const buddyMove = generateBuddyMove();
        dispatch({ type: 'START_ROUND_COUNTDOWN', preCommittedBuddyMove: buddyMove });
        audio.playTick();
        setCountdownTick(3);
        let tick = 3;
        countdownIntervalRef.current = window.setInterval(() => {
            tick--;
            if (tick > 0) { setCountdownTick(tick); audio.playTick(); }
            else if (tick === 0) {
                setCountdownTick(0);
                audio.playGo();
                dispatch({ type: 'CAPTURE_PLAYER_MOVE', playerMove: 'none' });
                clearInterval(countdownIntervalRef.current!);
                countdownIntervalRef.current = null;
                startCapturePhase();
            }
        }, 1000);
    };

    useVoiceStart({ onStartGame: triggerMatchCountdown, enabled: gameState.gameState === 'cameraReady' });

    useEffect(() => {
        if (gameState.gameState === 'roundResult') {
            const o = gameState.lastRoundOutcome;
            if (o === 'win') audio.playVictory();
            else if (o === 'loss') audio.playLoss();
            else audio.playDraw();
            const t = setTimeout(() => dispatch({ type: 'CAMERA_READY' }), 2800);
            return () => clearTimeout(t);
        }
        if (gameState.gameState === 'matchResult') {
            const won = gameState.playerScore >= 2;
            if (won) audio.playVictory(); else audio.playLoss();
            setTimeout(() => navigate(won ? '/win' : '/lose'), 1800);
        }
    }, [gameState.gameState, gameState.lastRoundOutcome, navigate]);

    let buddyExpression: BuddyState = 'idle';
    if (gameState.gameState === 'countdown') buddyExpression = 'thinking';
    else if (gameState.gameState === 'roundResult' || gameState.gameState === 'reveal') {
        const o = gameState.lastRoundOutcome;
        buddyExpression = o === 'win' ? 'disappointed' : o === 'loss' ? 'happy' : 'draw';
    }

    const isInitializing = gameState.gameState === 'cameraSetup' || cameraLoading || isModelLoading;

    return (
        <div className="min-h-screen text-white font-sans flex flex-col items-center justify-between p-4 md:p-6 relative overflow-hidden select-none"
            style={{ background: '#0a0a0f' }}>

            {/* Background orbs */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 left-0 w-80 h-80 rounded-full opacity-20"
                    style={{ background: 'radial-gradient(circle, #10b981 0%, transparent 70%)', filter: 'blur(60px)' }} />
                <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full opacity-15"
                    style={{ background: 'radial-gradient(circle, #f97316 0%, transparent 70%)', filter: 'blur(60px)' }} />
            </div>

            {/* Top HUD */}
            <div className="w-full flex items-center justify-between z-10 max-w-4xl">
                <button
                    onClick={() => { audio.playClick(); navigate('/'); }}
                    className="flex items-center gap-1.5 text-sm font-semibold text-white/50 hover:text-white/80 transition-colors px-3 py-2 rounded-xl"
                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
                >
                    ← Quit
                </button>

                <div className="font-display font-black text-sm text-white/30 tracking-widest uppercase">
                    {isInitializing ? 'Initializing...' : 'NUTRI ARCADE'}
                </div>

                <button
                    onClick={toggleMute}
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-base hover:opacity-70 transition-opacity"
                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
                >
                    {isMuted ? '🔇' : '🔊'}
                </button>
            </div>

            {/* Main game layout */}
            <div className="w-full max-w-4xl flex-1 flex flex-col md:flex-row items-center justify-center gap-6 py-4 z-10">

                {/* Left — Camera + HUD */}
                <div className="w-full md:w-3/5 flex flex-col gap-3">
                    <ScoreHUD
                        playerScore={gameState.playerScore}
                        buddyScore={gameState.buddyScore}
                        roundsCount={gameState.roundsLog.length}
                    />

                    {/* Camera frame */}
                    <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden"
                        style={{
                            border: '1px solid rgba(255,255,255,0.10)',
                            boxShadow: '0 0 40px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.05)',
                        }}>

                        <CameraView
                            videoRef={videoRef}
                            isLoading={isInitializing}
                            error={cameraError || gameState.errorMessage}
                            onRequestPermission={startCamera}
                        />

                        {/* Hand presence indicator */}
                        <AnimatePresence>
                            {isHandPresent && gameState.gameState === 'cameraReady' && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.8 }}
                                    className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold"
                                    style={{ background: 'rgba(16,185,129,0.2)', border: '1px solid rgba(16,185,129,0.4)', color: '#34d399' }}
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                    Hand detected
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {gameState.gameState === 'countdown' && <CountdownOverlay count={countdownTick} />}

                        {gameState.gameState === 'capture' && (
                            <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
                                <motion.div
                                    animate={{ scale: [1, 1.04, 1], opacity: [0.9, 1, 0.9] }}
                                    transition={{ duration: 0.6, repeat: Infinity }}
                                    className="font-display font-black text-2xl text-white px-7 py-3 rounded-2xl"
                                    style={{
                                        background: 'rgba(16,185,129,0.25)',
                                        border: '1px solid rgba(16,185,129,0.5)',
                                        backdropFilter: 'blur(12px)',
                                        boxShadow: '0 0 30px rgba(16,185,129,0.3)',
                                    }}
                                >
                                    HOLD YOUR HAND! ✋
                                </motion.div>
                            </div>
                        )}

                        {(gameState.gameState === 'roundResult' || gameState.gameState === 'reveal') && (
                            <MoveReveal
                                playerMove={gameState.lastPlayerMove || 'none'}
                                buddyMove={gameState.lastBuddyMove || 'rock'}
                                outcome={gameState.lastRoundOutcome || 'tie'}
                            />
                        )}
                    </div>

                    {/* Gesture detection prompt */}
                    {!isInitializing && !cameraError && (
                        <div className="px-4 py-2.5 rounded-xl text-center text-xs font-semibold text-white/50 tracking-wide"
                            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                            {detectionPrompt}
                        </div>
                    )}
                </div>

                {/* Right — Buddy */}
                <div className="w-full md:w-2/5 flex flex-col items-center justify-center gap-6">
                    <BuddyAvatar
                        state={buddyExpression}
                        promptText={
                            gameState.gameState === 'cameraReady'
                                ? isHandPresent
                                    ? "I see your hand! Tap Play when ready ✨"
                                    : "Show your hand to the camera! 👋"
                                : gameState.activePrompt
                        }
                        large
                    />

                    {/* Play button */}
                    <AnimatePresence>
                        {gameState.gameState === 'cameraReady' && !isInitializing && (
                            <motion.button
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.8, opacity: 0 }}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => { audio.playClick(); triggerMatchCountdown(); }}
                                className="relative px-10 py-4 font-display font-black text-lg text-white rounded-2xl overflow-hidden"
                                style={{
                                    background: 'linear-gradient(135deg, #10b981, #059669)',
                                    boxShadow: '0 0 30px rgba(16,185,129,0.4), 0 8px 24px rgba(0,0,0,0.4)',
                                }}
                            >
                                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent -skew-x-12" style={{ animation: 'shimmer 2s linear infinite', backgroundSize: '200% auto' }} />
                                <span className="relative">PLAY ROUND ✊</span>
                            </motion.button>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Footer */}
            <div className="text-[9px] text-white/15 font-bold tracking-widest uppercase z-10">
                Local CV Inference · Private · No data stored
            </div>
        </div>
    );
};
export default GameScreen;
