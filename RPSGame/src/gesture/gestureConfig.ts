// Central configuration options. Overrides can be persisted in developer localStorage.
export const DEFAULT_GESTURE_CONFIG: GestureConfig = {
    confidenceThreshold: 0.55, // Lowered: MediaPipe scores ~0.55-0.80 in typical lighting
    inferenceFps: 20,          // Increased to 20fps for snappier feedback
    bufferSize: 4,             // Smaller buffer so stable lock-in needs only 2-3 consistent frames
    minVoteRatio: 0.60,        // 60% agreement: 3/4 frames must agree
    motionThreshold: 0.07,     // More permissive: hand tremor won't block detection
    countdownDurationMs: 3000,
    revealDurationMs: 2000,
};


export interface GestureConfig {
    confidenceThreshold: number;
    inferenceFps: number;
    bufferSize: number;
    minVoteRatio: number;
    motionThreshold: number;
    countdownDurationMs: number;
    revealDurationMs: number;
}
