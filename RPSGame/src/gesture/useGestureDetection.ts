import { useEffect, useRef, useState, useCallback } from 'react';
import { type GestureState, type HandLandmark } from './gestureTypes';
import { DEFAULT_GESTURE_CONFIG } from './gestureConfig';
import GestureRecognizerService from './GestureRecognizerService';
import { StabilityBuffer } from './stabilityBuffer';
import { MotionAnalyzer } from './motionAnalyzer';

interface UseGestureDetectionProps {
    videoRef: React.RefObject<HTMLVideoElement | null>;
    isActive: boolean; // Can toggle loop off when not needed
}

export interface UseGestureDetectionResult {
    isModelLoading: boolean;
    isHandPresent: boolean;
    liveGesture: GestureState;
    stableGesture: GestureState;
    detectionPrompt: string;
    loadModel: () => Promise<void>;
    resetPipeline: () => void;
}

// All category names the MediaPipe gesture model can output
const GESTURE_MAPPING: Record<string, GestureState> = {
    // Rock variants
    'Closed_Fist': 'rock',
    // Paper variants
    'Open_Palm': 'paper',
    'ILoveYou': 'paper',     // spread hand similar to paper
    // Scissors variants
    'Victory': 'scissors',
    'Pointing_Up': 'scissors', // index finger up — treat as scissors
    // Ignored / no match
    'Thumb_Up': 'none',
    'Thumb_Down': 'none',
    'None': 'none',
};

export const useGestureDetection = ({
    videoRef,
    isActive,
}: UseGestureDetectionProps): UseGestureDetectionResult => {
    const [isModelLoading, setIsModelLoading] = useState(false);
    const [isHandPresent, setIsHandPresent] = useState(false);
    const [liveGesture, setLiveGesture] = useState<GestureState>('none');
    const [stableGesture, setStableGesture] = useState<GestureState>('none');
    const [detectionPrompt, setDetectionPrompt] = useState<string>('Initializing...');

    // Config overrides via Calibration Lab (falls back to defaults if not set)
    const configRef = useRef(DEFAULT_GESTURE_CONFIG);
    useEffect(() => {
        const rawOverride = localStorage.getItem('kiosk_config_override');
        if (rawOverride) {
            try {
                configRef.current = JSON.parse(rawOverride);
            } catch (e) {
                console.warn('Failed to parse config overrides:', e);
            }
        }
    }, []);

    const bufferRef = useRef<StabilityBuffer | null>(null);
    const motionAnalyzerRef = useRef<MotionAnalyzer | null>(null);
    const loopRef = useRef<number | null>(null);
    const lastInferenceTimeRef = useRef<number>(0);

    // Initialize pipeline classes
    useEffect(() => {
        bufferRef.current = new StabilityBuffer(configRef.current.bufferSize);
        motionAnalyzerRef.current = new MotionAnalyzer(configRef.current.motionThreshold);
    }, []);

    const loadModel = useCallback(async () => {
        setIsModelLoading(true);
        setDetectionPrompt('Loading computer vision models...');
        try {
            const service = GestureRecognizerService.getInstance();
            await service.getRecognizer();
            setDetectionPrompt('Model loaded successfully.');
        } catch (err: any) {
            setDetectionPrompt('Model loaded failed. Verify network.');
            throw err;
        } finally {
            setIsModelLoading(false);
        }
    }, []);

    const resetPipeline = useCallback(() => {
        bufferRef.current?.clear();
        motionAnalyzerRef.current?.clear();
        setLiveGesture('none');
        setStableGesture('none');
        setDetectionPrompt('Show your hand');
    }, []);

    // Frame Inference Loop
    useEffect(() => {
        const service = GestureRecognizerService.getInstance();
        if (!isActive || !service.isLoaded()) {
            if (loopRef.current) {
                cancelAnimationFrame(loopRef.current);
            }
            return;
        }

        const video = videoRef.current;
        if (!video) return;

        const frameIntervalMs = 1000 / configRef.current.inferenceFps;

        const step = () => {
            const now = performance.now();

            if (
                now - lastInferenceTimeRef.current >= frameIntervalMs &&
                video.readyState >= 2
            ) {
                lastInferenceTimeRef.current = now;

                service.getRecognizer().then((recognizer) => {
                    const results = recognizer.recognizeForVideo(video, now);

                    if (results && results.landmarks && results.landmarks.length > 0) {
                        setIsHandPresent(true);
                        const landmarks = results.landmarks[0] as HandLandmark[];

                        // Motion and size scaling telemetry
                        const motionMetrics = motionAnalyzerRef.current?.analyze(landmarks);

                        if (motionMetrics) {
                            if (motionMetrics.sizeFeedback === 'too-far') {
                                setDetectionPrompt('Move closer');
                                bufferRef.current?.add('none');
                                setLiveGesture('none');
                            } else if (motionMetrics.sizeFeedback === 'too-close') {
                                setDetectionPrompt('Move further back');
                                bufferRef.current?.add('none');
                                setLiveGesture('none');
                            } else {
                                // Process gesture regardless of motion — motion only softens buffer weight
                                if (results.gestures && results.gestures.length > 0) {
                                    const topGesture = results.gestures[0][0];
                                    const rawCategory = topGesture.categoryName;
                                    const score = topGesture.score;

                                    // Debug: log what model sees each frame
                                    // console.debug(`[Gesture] ${rawCategory} @ ${(score*100).toFixed(0)}%`);

                                    if (score >= configRef.current.confidenceThreshold) {
                                        const matched = GESTURE_MAPPING[rawCategory] ?? 'none';
                                        setLiveGesture(matched);

                                        // Only add to stability buffer when hand is NOT moving
                                        if (!motionMetrics?.isMoving) {
                                            bufferRef.current?.add(matched);
                                        }

                                        // Compute stable vote outcomes
                                        const stable = bufferRef.current?.getStableGesture(configRef.current.minVoteRatio) || 'none';
                                        setStableGesture(stable);

                                        if (stable !== 'none') {
                                            setDetectionPrompt(`✅ ${stable.toUpperCase()} locked — hold it!`);
                                        } else if (motionMetrics?.isMoving) {
                                            setDetectionPrompt('⚠️ Hold your hand still');
                                        } else {
                                            setDetectionPrompt(`Seeing: ${rawCategory} (${(score * 100).toFixed(0)}%) — hold pose`);
                                        }
                                    } else {
                                        // Score too low — show debug info
                                        setDetectionPrompt(`Low confidence: ${rawCategory} (${(score * 100).toFixed(0)}%) — adjust lighting`);
                                        setLiveGesture('none');
                                        bufferRef.current?.add('none');
                                    }
                                } else if (motionMetrics?.isMoving) {
                                    setDetectionPrompt('⚠️ Keep hand steady');
                                }
                            }
                        }
                    } else {
                        setIsHandPresent(false);
                        setLiveGesture('none');
                        bufferRef.current?.add('none');
                        setStableGesture('none');
                        setDetectionPrompt('Show your hand');
                        motionAnalyzerRef.current?.clear();
                    }
                }).catch((err) => {
                    console.error('Frame segmentation loop failed:', err);
                });
            }

            loopRef.current = requestAnimationFrame(step);
        };

        loopRef.current = requestAnimationFrame(step);

        return () => {
            if (loopRef.current) {
                cancelAnimationFrame(loopRef.current);
            }
        };
    }, [isActive, videoRef]);

    return {
        isModelLoading,
        isHandPresent,
        liveGesture,
        stableGesture,
        detectionPrompt,
        loadModel,
        resetPipeline,
    };
};
