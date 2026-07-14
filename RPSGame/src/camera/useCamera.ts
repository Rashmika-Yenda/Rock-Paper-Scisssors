import { useEffect, useRef, useState, useCallback } from 'react';

export interface UseCameraResult {
    videoRef: React.RefObject<HTMLVideoElement | null>;
    stream: MediaStream | null;
    error: string | null;
    isLoading: boolean;
    hasPermission: boolean;
    startCamera: () => Promise<void>;
    stopCamera: () => void;
}

export const useCamera = (): UseCameraResult => {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    // Keep stream in a ref so stopCamera always sees the latest stream,
    // even across React StrictMode double-invocations and stale closures.
    const streamRef = useRef<MediaStream | null>(null);
    const [streamState, setStreamState] = useState<MediaStream | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [hasPermission, setHasPermission] = useState(false);

    // stopCamera reads from ref — always current, no stale closure
    const stopCamera = useCallback(() => {
        const s = streamRef.current;
        if (s) {
            s.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
            setStreamState(null);
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
    }, []); // no deps needed — we read from ref

    const startCamera = useCallback(async () => {
        // If a stream already exists, stop it cleanly first
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }

        setIsLoading(true);
        setError(null);

        try {
            const constraints: MediaStreamConstraints = {
                video: {
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    facingMode: 'user',
                },
                audio: false,
            };

            const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);

            // Write to ref immediately so cleanup can always find it
            streamRef.current = mediaStream;
            setStreamState(mediaStream);
            setHasPermission(true);

            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
                await videoRef.current.play().catch((e) => {
                    // Expected on some browsers until a user gesture occurs
                    console.warn('video.play() was interrupted:', e);
                });
            }
        } catch (err: any) {
            setHasPermission(false);
            if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                setError('Camera permission denied. Please allow access in your browser settings.');
            } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
                setError('No camera found. Please plug in a webcam and try again.');
            } else if (err.name === 'NotReadableError') {
                setError('Camera is already in use by another application.');
            } else {
                setError(err.message || 'Unable to connect to camera.');
            }
        } finally {
            setIsLoading(false);
        }
    }, []); // no deps — reads/writes via ref, no stale closures

    // Cleanup on unmount — reads from ref, safe under StrictMode
    useEffect(() => {
        return () => {
            const s = streamRef.current;
            if (s) {
                s.getTracks().forEach((t) => t.stop());
                streamRef.current = null;
            }
        };
    }, []);

    return {
        videoRef,
        stream: streamState,
        error,
        isLoading,
        hasPermission,
        startCamera,
        stopCamera,
    };
};
