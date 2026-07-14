import { FilesetResolver, GestureRecognizer } from '@mediapipe/tasks-vision';

class GestureRecognizerService {
    private static instance: GestureRecognizerService | null = null;
    private recognizer: GestureRecognizer | null = null;
    private loadPromise: Promise<GestureRecognizer> | null = null;

    private constructor() { }

    public static getInstance(): GestureRecognizerService {
        if (!GestureRecognizerService.instance) {
            GestureRecognizerService.instance = new GestureRecognizerService();
        }
        return GestureRecognizerService.instance;
    }

    public async getRecognizer(): Promise<GestureRecognizer> {
        if (this.recognizer) {
            return this.recognizer;
        }

        if (this.loadPromise) {
            return this.loadPromise;
        }

        this.loadPromise = this.initializeRecognizer();
        return this.loadPromise;
    }

    private async initializeRecognizer(): Promise<GestureRecognizer> {
        try {
            // Load CDN dependencies for WASM memory allocation
            const vision = await FilesetResolver.forVisionTasks(
                'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.8/wasm'
            );

            const modelAssetPath =
                'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task';

            // Try GPU first for performance; fall back to CPU if GPU init fails
            try {
                this.recognizer = await GestureRecognizer.createFromOptions(vision, {
                    baseOptions: { modelAssetPath, delegate: 'GPU' },
                    runningMode: 'VIDEO',
                    numHands: 1,
                    minHandDetectionConfidence: 0.5,
                    minHandPresenceConfidence: 0.5,
                    minTrackingConfidence: 0.5,
                });
                console.info('[GestureRecognizer] Loaded with GPU delegate.');
            } catch (gpuErr) {
                console.warn('[GestureRecognizer] GPU delegate failed, falling back to CPU:', gpuErr);
                this.recognizer = await GestureRecognizer.createFromOptions(vision, {
                    baseOptions: { modelAssetPath, delegate: 'CPU' },
                    runningMode: 'VIDEO',
                    numHands: 1,
                    minHandDetectionConfidence: 0.5,
                    minHandPresenceConfidence: 0.5,
                    minTrackingConfidence: 0.5,
                });
                console.info('[GestureRecognizer] Loaded with CPU delegate.');
            }

            return this.recognizer;
        } catch (error) {
            this.loadPromise = null; // Reset promise for retries
            console.error('Failed to initialize MediaPipe GestureRecognizer:', error);
            throw new Error('MediaPipe loading failed. Make sure internet connection is active.');
        }
    }

    public isLoaded(): boolean {
        return this.recognizer !== null;
    }

    public destroy() {
        if (this.recognizer) {
            this.recognizer.close();
            this.recognizer = null;
        }
        this.loadPromise = null;
    }
}

export default GestureRecognizerService;
