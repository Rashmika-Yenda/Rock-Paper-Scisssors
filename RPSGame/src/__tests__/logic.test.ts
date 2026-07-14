import assert from 'node:assert';
import { test, describe } from 'node:test';
import { StabilityBuffer } from '../gesture/stabilityBuffer';
import { gameReducer, INITIAL_STATE } from '../game/gameReducer';
import { type GameState } from '../game/gameTypes';

describe('StabilityBuffer', () => {
    test('should limit buffer length to set size configuration', () => {
        const buffer = new StabilityBuffer(3);
        buffer.add('rock');
        buffer.add('paper');
        buffer.add('scissors');
        buffer.add('rock');

        const history = buffer.getHistory();
        assert.deepStrictEqual(history, ['paper', 'scissors', 'rock']);
    });

    test('should return majority stable gesture matching min ratio', () => {
        const buffer = new StabilityBuffer(6);
        // Add 4 rocks (66%) and 2 papers (33%)
        buffer.add('rock');
        buffer.add('rock');
        buffer.add('paper');
        buffer.add('rock');
        buffer.add('paper');
        buffer.add('rock');

        // Threshold is 66% (4 out of 6)
        const result = buffer.getStableGesture(0.66);
        assert.strictEqual(result, 'rock');
    });

    test('should fail back to none if no majority matches ratio', () => {
        const buffer = new StabilityBuffer(4);
        buffer.add('rock');
        buffer.add('rock');
        buffer.add('scissors');
        buffer.add('paper');

        const result = buffer.getStableGesture(0.60);
        assert.strictEqual(result, 'none');
    });
});

describe('Game FSM Reducer', () => {
    test('should transit into cameraSetup on INIT_CAMERA action', () => {
        const firstState = gameReducer(INITIAL_STATE, { type: 'INITIATE_CAMERA' });
        assert.strictEqual(firstState.gameState, 'cameraSetup');
    });

    test('should commit preCommittedBuddyMove on countdown start', () => {
        const state = gameReducer(INITIAL_STATE, {
            type: 'START_ROUND_COUNTDOWN',
            preCommittedBuddyMove: 'paper',
        });
        assert.strictEqual(state.gameState, 'countdown');
        assert.strictEqual(state.lastBuddyMove, 'paper');
    });

    test('should resolve round outcome and increment score correctly', () => {
        // Setup state: countdown started and buddy committed to scissors
        let state: GameState = {
            ...INITIAL_STATE,
            gameState: 'countdown',
            lastBuddyMove: 'scissors',
        };

        // Player lock rock
        state = gameReducer(state, { type: 'CAPTURE_PLAYER_MOVE', playerMove: 'rock' });
        assert.strictEqual(state.lastPlayerMove, 'rock');

        // Resolve round
        state = gameReducer(state, { type: 'RESOLVE_ROUND' });
        assert.strictEqual(state.gameState, 'roundResult');
        assert.strictEqual(state.lastRoundOutcome, 'win'); // rock beat scissors
        assert.strictEqual(state.playerScore, 1);
        assert.strictEqual(state.buddyScore, 0);
    });

    test('should detect full match wins when score reaches 2', () => {
        let state: GameState = {
            ...INITIAL_STATE,
            gameState: 'countdown',
            playerScore: 1,
            buddyScore: 0,
            lastBuddyMove: 'rock',
        };

        // Player win move
        state = gameReducer(state, { type: 'CAPTURE_PLAYER_MOVE', playerMove: 'paper' });
        state = gameReducer(state, { type: 'RESOLVE_ROUND' });

        assert.strictEqual(state.gameState, 'matchResult');
        assert.strictEqual(state.playerScore, 2);
    });
});
