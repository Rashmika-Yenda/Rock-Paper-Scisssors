import { type GameState, type GameAction, type RoundOutcome, type Round } from './gameTypes';
import { type Move } from '../gesture/gestureTypes';

export const INITIAL_STATE: GameState = {
    gameState: 'idle',
    playerScore: 0,
    buddyScore: 0,
    roundsLog: [],
    lastPlayerMove: null,
    lastBuddyMove: null,
    lastRoundOutcome: null,
    activePrompt: 'Tap Start Game to begin!',
    errorMessage: null,
};

const evaluateOutcome = (player: Move | 'none', buddy: Move): RoundOutcome => {
    if (player === 'none') return 'timeout';
    if (player === buddy) return 'tie';
    if (
        (player === 'rock' && buddy === 'scissors') ||
        (player === 'scissors' && buddy === 'paper') ||
        (player === 'paper' && buddy === 'rock')
    ) {
        return 'win';
    }
    return 'loss';
};

export const gameReducer = (state: GameState, action: GameAction): GameState => {
    switch (action.type) {
        case 'INITIATE_CAMERA':
            return {
                ...state,
                gameState: 'cameraSetup',
                activePrompt: 'Starting camera stream...',
            };

        case 'CAMERA_READY':
            return {
                ...state,
                gameState: 'cameraReady',
                activePrompt: 'Camera activated. Hold your hand in frame.',
            };

        case 'START_MATCH':
            return {
                ...INITIAL_STATE,
                gameState: 'cameraReady',
                activePrompt: 'First to 2 wins the match! Get ready.',
            };

        case 'START_ROUND_COUNTDOWN':
            return {
                ...state,
                gameState: 'countdown',
                lastPlayerMove: null,
                lastBuddyMove: action.preCommittedBuddyMove, // Buddy's move committed BEFORE player move is read
                lastRoundOutcome: null,
                activePrompt: 'Get ready!',
            };

        case 'CAPTURE_PLAYER_MOVE':
            return {
                ...state,
                gameState: 'capture',
                lastPlayerMove: action.playerMove,
                activePrompt: action.playerMove === 'none' ? 'Processing...' : `Locked: ${action.playerMove.toUpperCase()}`,
            };

        case 'RESOLVE_ROUND': {
            if (!state.lastBuddyMove) return state;

            const playerMove = state.lastPlayerMove || 'none';
            const buddyMove = state.lastBuddyMove;
            const outcome = evaluateOutcome(playerMove, buddyMove);

            let newPlayerScore = state.playerScore;
            let newBuddyScore = state.buddyScore;

            if (outcome === 'win') newPlayerScore += 1;
            if (outcome === 'loss') newBuddyScore += 1;

            const isMatchFinished = newPlayerScore >= 2 || newBuddyScore >= 2;
            const finalStatus = isMatchFinished ? 'matchResult' : 'roundResult';

            const newRound: Round = {
                roundNumber: state.roundsLog.length + 1,
                playerMove,
                buddyMove,
                outcome,
            };

            let statusPrompt = '';
            if (outcome === 'win') statusPrompt = 'You won this round!';
            else if (outcome === 'loss') statusPrompt = 'Buddy won this round!';
            else if (outcome === 'tie') statusPrompt = "It's a draw! Replay round.";
            else statusPrompt = 'Timeout! Move not detected. Let\'s try again.';

            if (isMatchFinished) {
                statusPrompt = newPlayerScore >= 2 ? 'Victory! You won the match.' : 'Match Finished! Buddy wins.';
            }

            return {
                ...state,
                gameState: finalStatus,
                playerScore: newPlayerScore,
                buddyScore: newBuddyScore,
                roundsLog: [...state.roundsLog, newRound],
                lastRoundOutcome: outcome,
                activePrompt: statusPrompt,
            };
        }

        case 'RESET_MATCH':
            return { ...INITIAL_STATE };

        case 'SET_ERROR':
            return {
                ...state,
                gameState: 'error',
                errorMessage: action.message,
                activePrompt: 'A hardware error occurred.',
            };

        default:
            return state;
    }
};
