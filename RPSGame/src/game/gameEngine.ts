import { type Move } from '../gesture/gestureTypes';

const MOVES: Move[] = ['rock', 'paper', 'scissors'];

/**
 * Returns a randomized computer move.
 * Buddy commits to this decision BEFORE the player's gesture capture,
 * ensuring anti-cheat fairness under local computer vision frame rates.
 */
export const generateBuddyMove = (): Move => {
    const randomIndex = Math.floor(Math.random() * MOVES.length);
    return MOVES[randomIndex];
};
