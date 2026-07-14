import { type Move } from '../gesture/gestureTypes';

export type GameStatus =
    | 'idle'
    | 'cameraSetup'
    | 'cameraReady'
    | 'countdown'
    | 'capture'
    | 'reveal'
    | 'roundResult'
    | 'matchResult'
    | 'error';

export type RoundOutcome = 'win' | 'loss' | 'tie' | 'timeout';

export interface Round {
    roundNumber: number;
    playerMove: Move | 'none';
    buddyMove: Move;
    outcome: RoundOutcome;
}

export interface GameState {
    gameState: GameStatus;
    playerScore: number;
    buddyScore: number;
    roundsLog: Round[];
    lastPlayerMove: Move | 'none' | null;
    lastBuddyMove: Move | null;
    lastRoundOutcome: RoundOutcome | null;
    activePrompt: string;
    errorMessage: string | null;
}

export type GameAction =
    | { type: 'INITIATE_CAMERA' }
    | { type: 'CAMERA_READY' }
    | { type: 'START_MATCH' }
    | { type: 'START_ROUND_COUNTDOWN'; preCommittedBuddyMove: Move }
    | { type: 'CAPTURE_PLAYER_MOVE'; playerMove: Move | 'none' }
    | { type: 'RESOLVE_ROUND' }
    | { type: 'RESET_MATCH' }
    | { type: 'SET_ERROR'; message: string };
