import { type HandLandmark } from './gestureTypes';

export interface MotionMetrics {
    displacement: number;
    isMoving: boolean;
    handSize: number;
    sizeFeedback: 'correct' | 'too-close' | 'too-far';
}

export class MotionAnalyzer {
    private lastLandmarks: HandLandmark[] | null = null;
    private motionThreshold: number;

    constructor(motionThreshold: number = 0.04) {
        this.motionThreshold = motionThreshold;
    }

    public analyze(landmarks: HandLandmark[]): MotionMetrics {
        if (!landmarks || landmarks.length === 0) {
            return { displacement: 0, isMoving: false, handSize: 0, sizeFeedback: 'too-far' };
        }

        // 1. Calculate hand movement displacement based on the wrist (0) and index base (5)
        let displacement = 0;
        if (this.lastLandmarks && this.lastLandmarks.length === landmarks.length) {
            const keys = [0, 5, 9, 13, 17]; // Knuckles and wrist
            let totalDist = 0;
            keys.forEach((idx) => {
                const pt1 = this.lastLandmarks![idx];
                const pt2 = landmarks[idx];
                if (pt1 && pt2) {
                    totalDist += Math.sqrt(
                        Math.pow(pt2.x - pt1.x, 2) + Math.pow(pt2.y - pt1.y, 2)
                    );
                }
            });
            displacement = totalDist / keys.length;
        }

        // Cache current landmarks for next frame compare
        this.lastLandmarks = JSON.parse(JSON.stringify(landmarks));

        const isMoving = displacement > this.motionThreshold;

        // 2. Measure hand size (bounding box width and height)
        let minX = 1.0, maxX = 0.0;
        let minY = 1.0, maxY = 0.0;

        landmarks.forEach((pt) => {
            if (pt.x < minX) minX = pt.x;
            if (pt.x > maxX) maxX = pt.x;
            if (pt.y < minY) minY = pt.y;
            if (pt.y > maxY) maxY = pt.y;
        });

        const width = maxX - minX;
        const height = maxY - minY;

        // Bounding Box Diagonal Size
        const handSize = Math.sqrt(width * width + height * height);

        let sizeFeedback: 'correct' | 'too-close' | 'too-far' = 'correct';
        if (handSize < 0.20) {
            sizeFeedback = 'too-far';
        } else if (handSize > 0.65) {
            sizeFeedback = 'too-close';
        }

        return {
            displacement,
            isMoving,
            handSize,
            sizeFeedback,
        };
    }

    public clear() {
        this.lastLandmarks = null;
    }

    public setThreshold(newThreshold: number) {
        this.motionThreshold = newThreshold;
    }
}
