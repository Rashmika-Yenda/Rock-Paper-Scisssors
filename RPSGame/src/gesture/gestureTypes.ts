export type Move = 'rock' | 'paper' | 'scissors';
export type GestureState = Move | 'none';

export interface HandLandmark {
    x: number;
    y: number;
    z: number;
}

export interface RecognitionResult {
    gesture: GestureState;
    confidence: number;
    landmarks: HandLandmark[];
}
