import { useEffect, useRef, useState, useCallback } from 'react';

interface UseVoiceStartProps {
    onStartGame: () => void;
    enabled: boolean;
}

export const useVoiceStart = ({ onStartGame, enabled }: UseVoiceStartProps) => {
    const [isSupported, setIsSupported] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const recognitionRef = useRef<any>(null);
    const onStartRef = useRef(onStartGame);
    // Track whether recognition is currently running using a ref to avoid stale closures
    const isRunningRef = useRef(false);

    // Keep callback reference updated without re-triggering effects
    useEffect(() => {
        onStartRef.current = onStartGame;
    }, [onStartGame]);

    // Create the recognition instance once on mount
    useEffect(() => {
        const SpeechRecognition =
            (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) {
            setIsSupported(false);
            return;
        }

        setIsSupported(true);
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            isRunningRef.current = true;
            setIsListening(true);
        };

        recognition.onend = () => {
            isRunningRef.current = false;
            setIsListening(false);
            // Auto-restart if still enabled (continuous mode ended unexpectedly)
            if (recognition._shouldBeActive) {
                safeStart(recognition);
            }
        };

        recognition.onerror = (e: any) => {
            // 'no-speech' and 'aborted' are expected; don't treat as errors
            if (e.error === 'aborted' || e.error === 'no-speech') return;
            console.warn('Speech recognition warning:', e.error);
            setError(e.error);
            isRunningRef.current = false;
        };

        recognition.onresult = (event: any) => {
            const len = event.results.length;
            for (let i = event.resultIndex; i < len; i++) {
                if (event.results[i].isFinal) {
                    const text = event.results[i][0].transcript.trim().toLowerCase();
                    if (
                        text.includes('start the game') ||
                        text.includes('start game') ||
                        text.includes("let's play") ||
                        text.includes('lets play')
                    ) {
                        onStartRef.current();
                    }
                }
            }
        };

        recognitionRef.current = recognition;

        return () => {
            recognition._shouldBeActive = false;
            isRunningRef.current = false;
            try { recognition.abort(); } catch (_) { /* ignore */ }
        };
    }, []);

    const safeStart = (rec: any) => {
        if (isRunningRef.current) return; // Guard: already running
        try {
            rec.start();
        } catch (e: any) {
            // InvalidStateError means it's already started — safe to ignore
            if (e?.name !== 'InvalidStateError') {
                console.warn('Speech recognition start failed:', e);
            }
        }
    };

    const startListening = useCallback(() => {
        const rec = recognitionRef.current;
        if (!rec || isRunningRef.current) return;
        rec._shouldBeActive = true;
        safeStart(rec);
        setError(null);
    }, []);

    const stopListening = useCallback(() => {
        const rec = recognitionRef.current;
        if (!rec) return;
        rec._shouldBeActive = false;
        isRunningRef.current = false;
        try { rec.stop(); } catch (_) { /* ignore */ }
    }, []);

    // Enable/disable based on `enabled` prop
    useEffect(() => {
        if (enabled) {
            startListening();
        } else {
            stopListening();
        }
        // Cleanup runs when the component unmounts or enabled changes
        return () => { stopListening(); };
    }, [enabled, startListening, stopListening]);

    return { isSupported, isListening, error, startListening, stopListening };
};

export default useVoiceStart;
