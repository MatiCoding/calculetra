// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DailyResult } from '../../results/storedResult';
import LettersGame from './LettersGame';

// The letters depend on today's date, so the tests fix the date.
const TODAY = new Date('2026-10-14T22:30:00Z');

const SAVED: DailyResult<'letras'> = { dateKey: '2026-10-15', score: 6, details: { word: 'CAMION', isValid: true, hintsUsed: 0 } };

const CHIP = 'Partida de práctica · no cuenta';
const COUNTED = /Tu resultado de hoy sigue siendo/;

const loadWords = async () => new Set<string>();

// Renders the game with an empty dictionary, and waits until it is loaded and the letters stop spinning.
async function renderGame(saved: DailyResult<'letras'> | null = null) {
    const view = render(<LettersGame loadWords={loadWords} saved={saved} />);
    await waitFor(() => expect(screen.queryByText('Cargando diccionario...')).toBeNull());
    finishAnimations();
    return view;
}

function finishAnimations() {
    act(() => {
        vi.advanceTimersByTime(5000);
    });
}

// Sends a word of three letters. It is not in the empty dictionary, but it still ends the game.
function playWord() {
    const buttons = within(screen.getByRole('list', { name: 'Letras' })).getAllByRole('button');
    [0, 1, 2].forEach((index) => fireEvent.click(buttons[index]));
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    finishAnimations();
}

describe('LettersGame practice', () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'], shouldAdvanceTime: true });
        vi.setSystemTime(TODAY);
    });

    afterEach(() => {
        cleanup();
        vi.useRealTimers();
    });

    it('is a normal game when nothing is saved today', async () => {
        await renderGame();
        playWord();

        expect(screen.queryByText(CHIP)).toBeNull();
        expect(screen.queryByText('Práctica')).toBeNull();
        expect(screen.queryByText(COUNTED)).toBeNull();
    });

    it('shows the practice tag when today is already saved', async () => {
        await renderGame(SAVED);

        expect(screen.getByText(CHIP)).toBeTruthy();
    });

    it('marks the result as practice and says which result counts', async () => {
        await renderGame(SAVED);
        playWord();

        const result = screen.getByRole('region', { name: 'Resultado' });
        expect(within(result).getByText('Práctica')).toBeTruthy();
        expect(within(result).getByText('0').dataset.practice).toBe('true');
        expect(within(result).getByText(COUNTED).textContent).toBe(
            'Tu resultado de hoy sigue siendo 6 puntos con CAMION. Es el primero del día y es el que cuenta.',
        );
    });

    it('keeps the first game of the day as a normal game after it is saved', async () => {
        const { rerender } = await renderGame();
        playWord();

        // The page saves the result and gives it back to the game.
        rerender(<LettersGame loadWords={loadWords} saved={SAVED} />);

        expect(screen.queryByText(CHIP)).toBeNull();
        expect(screen.getByText('No está en el diccionario', { selector: 'p[data-valid]' })).toBeTruthy();
        expect(screen.queryByText(COUNTED)).toBeNull();
    });

    it('turns into practice when the player plays again after saving', async () => {
        const { rerender } = await renderGame();
        playWord();
        rerender(<LettersGame loadWords={loadWords} saved={SAVED} />);

        fireEvent.click(screen.getByRole('button', { name: 'Volver a jugar' }));

        expect(screen.getByText(CHIP)).toBeTruthy();
    });
});
