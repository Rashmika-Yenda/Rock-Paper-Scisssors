import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCamera } from '../camera/useCamera';
import CameraView from '../components/CameraView';
import GestureRecognizerService from '../gesture/GestureRecognizerService';
import { DEFAULT_GESTURE_CONFIG } from '../gesture/gestureConfig';
import { type HandLandmark } from '../gesture/gestureTypes';

const HAND_CONNECTIONS = [
    [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
    [0, 5], [5, 6], [6, 7], [7, 8], // Index
    [5, 9], [9, 10], [10, 11], [11, 12], // Middle
    [9, 13], [13, 14], [14, 15], [15, 16], // Ring
    [13, 17], [17, 18], [18, 19], [19, 20], [0, 17] // Pinky & Palm
];

export const GestureLab: React.FC = () => {
    const navigate = useNavigate();
    const { videoRef, error: cameraError, isLoading: cameraLoading, startCamera, stopCamera } = useCamera();
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    // States
    const [modelStatus, setModelStatus] = useState<'idle' | 'loading' | 'loaded' | 'error'>('idle');
    const [modelError, setModelError] = useState<string | null>(null);
    const [fps, setFps] = useState<number>(0);
    const [recognizedGesture, setRecognizedGesture] = useState<string>('none');
    const [confidence, setConfidence] = useState<number>(0);

    // Dynamic Slider Configurations
    const [config, setConfig] = useState(DEFAULT_GESTURE_CONFIG);

    const loopRef = useRef<number | null>(null);
    const lastInferenceTimeRef = useRef<number>(0);
    const frameCountRef = useRef<number>(0);
    const fpsTimeRef = useRef<number>(0);

    // Initialize camera and gesture recognizer singleton
    useEffect(() => {
        const initLab = async () => {
            setModelStatus('loading');
            try {
                await startCamera();
                const service = GestureRecognizerService.getInstance();
                await service.getRecognizer();
                setModelStatus('loaded');
            } catch (err: any) {
                console.error(err);
                setModelStatus('error');
                setModelError(err.message || 'Failed to initialize MediaPipe model.');
            }
        };

        initLab();

        return () => {
            stopCamera();
            if (loopRef.current) {
                cancelAnimationFrame(loopRef.current);
            }
        };
    }, [startCamera, stopCamera]);

    // Calibration loop
    useEffect(() => {
        if (modelStatus !== 'loaded') return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const runRecognition = () => {
            const now = performance.now();

            // Sync canvas dimensions with video viewport
            if (video.videoWidth && video.videoHeight) {
                if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                }
            }

            // Check inference FPS throttle limit
            const frameIntervalMs = 1000 / config.inferenceFps;
            if (now - lastInferenceTimeRef.current >= frameIntervalMs && video.readyState >= 2) {
                lastInferenceTimeRef.current = now;

                // Tracks FPS
                frameCountRef.current++;
                if (now - fpsTimeRef.current >= 1000) {
                    setFps(Math.round((frameCountRef.current * 1000) / (now - fpsTimeRef.current)));
                    frameCountRef.current = 0;
                    fpsTimeRef.current = now;
                }

                try {
                    const service = GestureRecognizerService.getInstance();
                    const recognizer = service.isLoaded() ? service.destroy : null; // fetch direct instance
                    const loadedRecognizer = recognizer ? null : GestureRecognizerService.getInstance();

                    if (loadedRecognizer) {
                        loadedRecognizer.getRecognizer().then((rec) => {
                            const results = rec.recognizeForVideo(video, now);
                            ctx.clearRect(0, 0, canvas.width, canvas.height);

                            if (results && results.gestures && results.gestures.length > 0) {
                                const topGesture = results.gestures[0][0];
                                const score = topGesture.score;
                                const category = topGesture.categoryName;

                                // Validate config thresholds
                                if (score >= config.confidenceThreshold) {
                                    setRecognizedGesture(category);
                                    setConfidence(score);
                                } else {
                                    setRecognizedGesture(`none (under threshold: ${category} @ ${Math.round(score * 100)}%)`);
                                    setConfidence(score);
                                }

                                // Render hand overlay skeleton landmarks
                                if (results.landmarks && results.landmarks.length > 0) {
                                    const milestones = results.landmarks[0] as HandLandmark[];
                                    drawSkeleton(ctx, milestones);
                                }
                            } else {
                                setRecognizedGesture('none (no hand visible)');
                                setConfidence(0);
                            }
                        });
                    }
                } catch (e) {
                    console.error('Frame inference error inside loop:', e);
                }
            }

            loopRef.current = requestAnimationFrame(runRecognition);
        };

        loopRef.current = requestAnimationFrame(runRecognition);

        return () => {
            if (loopRef.current) {
                cancelAnimationFrame(loopRef.current);
            }
        };
    }, [modelStatus, config, videoRef]);

    const drawSkeleton = (ctx: CanvasRenderingContext2D, landmarks: HandLandmark[]) => {
        // Draw connections
        ctx.strokeStyle = '#10B981'; // Tailwind emerald-500
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';

        HAND_CONNECTIONS.forEach(([start, end]) => {
            if (landmarks[start] && landmarks[end]) {
                const pt1 = landmarks[start];
                const pt2 = landmarks[end];

                ctx.beginPath();
                // Remember coordinates are mirrored horizontally relative to scaleX(-1) video
                ctx.moveTo(pt1.x * ctx.canvas.width, pt1.y * ctx.canvas.height);
                ctx.lineTo(pt2.x * ctx.canvas.width, pt2.y * ctx.canvas.height);
                ctx.stroke();
            }
        });

        // Draw joints keypoints
        landmarks.forEach((pt) => {
            ctx.beginPath();
            ctx.arc(pt.x * ctx.canvas.width, pt.y * ctx.canvas.height, 6, 0, 2 * Math.PI);
            ctx.fillStyle = '#FB923C'; // Orange-400
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });
    };

    return (
        <div className="min-h-screen bg-neutral-950 text-white font-sans flex flex-col p-6">
            {/* Header bar */}
            <div className="flex items-center justify-between pb-6 border-b border-neutral-900 mb-6">
                <div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-orange-400 bg-clip-text text-transparent">
                        Nutri Gesture Calibration Lab
                    </h1>
                    <p className="text-xs text-neutral-400">Developer Diagnostic & Calibration Console</p>
                </div>
                <button
                    onClick={() => navigate('/')}
                    className="px-5 py-2 border border-neutral-800 hover:bg-neutral-900 active:scale-95 transition-all text-xs font-semibold rounded-full"
                >
                    &larr; Exit to Welcome
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
                {/* Mirror Camera preview */}
                <div className="lg:col-span-2 flex flex-col items-center justify-center relative">
                    <CameraView
                        videoRef={videoRef}
                        canvasRef={canvasRef}
                        isLoading={cameraLoading || modelStatus === 'loading'}
                        error={cameraError || modelError}
                        className="aspect-[4/3] w-full max-w-2xl"
                    />
                </div>

                {/* Configurations console */}
                <div className="bg-neutral-900 p-6 rounded-3xl border border-neutral-800 flex flex-col justify-between">
                    <div>
                        <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-emerald-400">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                            Diagnostic Metrics
                        </h2>

                        {/* Dashboard metrics grid */}
                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800">
                                <span className="text-2xs text-neutral-500 block uppercase">Inference Load</span>
                                <span className="text-lg font-extrabold text-neutral-200">{fps} Hz / FPS</span>
                            </div>
                            <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800">
                                <span className="text-2xs text-neutral-500 block uppercase">Model Status</span>
                                <span
                                    className={`text-sm font-bold block ${modelStatus === 'loaded' ? 'text-emerald-400' : 'text-orange-400'
                                        }`}
                                >
                                    {modelStatus.toUpperCase()}
                                </span>
                            </div>
                            <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800 col-span-2">
                                <span className="text-2xs text-neutral-500 block uppercase">Matched Label</span>
                                <span className="text-base font-extrabold text-orange-400 truncate">
                                    {recognizedGesture}
                                </span>
                            </div>
                            <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800 col-span-2">
                                <span className="text-2xs text-neutral-500 block uppercase">Confidence Rate</span>
                                <div className="w-full bg-neutral-900 h-2.5 rounded-full mt-2 overflow-hidden border border-neutral-800">
                                    <div
                                        className="bg-emerald-500 h-full transition-all duration-150"
                                        style={{ width: `${Math.round(confidence * 100)}%` }}
                                    />
                                </div>
                                <span className="text-2xs text-neutral-400 mt-1 block text-right">
                                    {Math.round(confidence * 100)}%
                                </span>
                            </div>
                        </div>

                        <h2 className="text-lg font-bold mb-4 text-orange-400">Settings Sandbox</h2>

                        {/* Parameters Sliders */}
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs text-neutral-400 flex justify-between mb-1">
                                    <span>Confidence Limit</span>
                                    <span className="font-semibold">{Math.round(config.confidenceThreshold * 100)}%</span>
                                </label>
                                <input
                                    type="range"
                                    min="0.40"
                                    max="0.95"
                                    step="0.05"
                                    value={config.confidenceThreshold}
                                    onChange={(e) =>
                                        setConfig({ ...config, confidenceThreshold: parseFloat(e.target.value) })
                                    }
                                    className="w-full h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                />
                            </div>

                            <div>
                                <label className="text-xs text-neutral-400 flex justify-between mb-1">
                                    <span>Inference Frequency</span>
                                    <span className="font-semibold">{config.inferenceFps} Hz</span>
                                </label>
                                <input
                                    type="range"
                                    min="5"
                                    max="24"
                                    step="1"
                                    value={config.inferenceFps}
                                    onChange={(e) =>
                                        setConfig({ ...config, inferenceFps: parseInt(e.target.value) })
                                    }
                                    className="w-full h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                />
                            </div>

                            <div>
                                <label className="text-xs text-neutral-400 flex justify-between mb-1">
                                    <span>Voting Window Size</span>
                                    <span className="font-semibold">{config.bufferSize} Frames</span>
                                </label>
                                <input
                                    type="range"
                                    min="3"
                                    max="12"
                                    step="1"
                                    value={config.bufferSize}
                                    onChange={(e) =>
                                        setConfig({ ...config, bufferSize: parseInt(e.target.value) })
                                    }
                                    className="w-full h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                />
                            </div>

                            <div>
                                <label className="text-xs text-neutral-400 flex justify-between mb-1">
                                    <span>Min Vote Threshold</span>
                                    <span className="font-semibold">{Math.round(config.minVoteRatio * 100)}%</span>
                                </label>
                                <input
                                    type="range"
                                    min="0.50"
                                    max="0.90"
                                    step="0.05"
                                    value={config.minVoteRatio}
                                    onChange={(e) =>
                                        setConfig({ ...config, minVoteRatio: parseFloat(e.target.value) })
                                    }
                                    className="w-full h-1 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="pt-6 border-t border-neutral-800">
                        <button
                            onClick={() => {
                                localStorage.setItem('kiosk_config_override', JSON.stringify(config));
                                alert('Calibration profile successfully persisted to LocalStorage!');
                            }}
                            className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 active:scale-98 transition-all font-semibold rounded-2xl text-sm"
                        >
                            Persist Calibration Profile
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
export default GestureLab;
