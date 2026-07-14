import { type GestureState } from './gestureTypes';

export class StabilityBuffer {
    private buffer: GestureState[] = [];
    private size: number;

    constructor(size: number) {
        this.size = size;
    }

    public add(gesture: GestureState) {
        this.buffer.push(gesture);
        if (this.buffer.length > this.size) {
            this.buffer.shift();
        }
    }

    public clear() {
        this.buffer = [];
    }

    public getStableGesture(minRatio: number): GestureState {
        if (this.buffer.length < Math.ceil(this.size * 0.75)) {
            // Buffer must be mostly full to make decisions
            return 'none';
        }

        const counts: Record<string, number> = {};
        this.buffer.forEach((gesture) => {
            counts[gesture] = (counts[gesture] || 0) + 1;
        });

        let maxKey: GestureState = 'none';
        let maxVal = 0;

        Object.entries(counts).forEach(([key, val]) => {
            if (val > maxVal) {
                maxVal = val;
                maxKey = key as GestureState;
            }
        });

        const ratio = maxVal / this.buffer.length;
        if (ratio >= minRatio && maxKey !== 'none') {
            return maxKey;
        }

        return 'none';
    }

    public getHistory(): GestureState[] {
        return [...this.buffer];
    }

    public setSize(newSize: number) {
        this.size = newSize;
        while (this.buffer.length > this.size) {
            this.buffer.shift();
        }
    }
}
