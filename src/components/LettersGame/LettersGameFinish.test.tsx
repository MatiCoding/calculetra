// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getDailyLetters } from '../../domain/letras/challengeLetras';
import LettersGame from './LettersGame';

// The letters depend on today's date, so the tests fix the date.
// 00:30 in Madrid is already the 15th, while in UTC it is still the 14th: the result is from Madrid's day.
const TODAY = new Date('2026-10-14T22:30:00Z');

let letters: Array<string>;

// Renders the game with a fake dictionary, and waits until it is loaded and the letters stop spinning.
async function renderGame(words: Array<string>, onFinish?: () => void) {
    render(<LettersGame loadWords={async () => new Set(words)} onFinish={onFinish} />);
    await waitFor(() => expect(screen.queryByText('Cargando diccionario...')).toBeNull());
    finishAnimations();
}

function finishAnimations() {
    act(() => {
        vi.advanceTimersByTime(5000);
    });
}

function clickLetters(...indexes: Array<number>) {
    const buttons = within(screen.getByRole('list', { name: 'Letras' })).getAllByRole('button');
    indexes.forEach((index) => fireEvent.click(buttons[index]));
}

function send() {
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    finishAnimations();
}

describe('LettersGame onFinish', () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'], shouldAdvanceTime: true });
        vi.setSystemTime(TODAY);
        letters = getDailyLetters(TODAY);
    });

    afterEach(() => {
        cleanup();
        vi.useRealTimers();
    });

    it('is not called while writing the word', async () => {
        const onFinish = vi.fn();
        await renderGame([], onFinish);

        clickLetters(0, 1, 2);

        expect(onFinish).not.toHaveBeenCalled();
    });

    it('gives the result of the day when a valid word is sent', async () => {
        const word = letters[0] + letters[1] + letters[2] + letters[3];
        const onFinish = vi.fn();
        await renderGame([word], onFinish);
        clickLetters(0, 1, 2, 3);

        send();

        expect(onFinish).toHaveBeenCalledTimes(1);
        expect(onFinish).toHaveBeenCalledWith({
            dateKey: '2026-10-15',
            score: 4,
            details: { word, isValid: true, hintsUsed: 0 },
        });
    });

    it('gives a result of 0 points for a word that is not in the dictionary', async () => {
        const word = letters[0] + letters[1] + letters[2];
        const onFinish = vi.fn();
        await renderGame([], onFinish);
        clickLetters(0, 1, 2);

        send();

        expect(onFinish).toHaveBeenCalledWith({
            dateKey: '2026-10-15',
            score: 0,
            details: { word, isValid: false, hintsUsed: 0 },
        });
    });

    it('gives the result of each new game after playing again', async () => {
        const onFinish = vi.fn();
        await renderGame([], onFinish);
        clickLetters(0, 1, 2);
        send();

        fireEvent.click(screen.getByRole('button', { name: 'Volver a jugar' }));
        finishAnimations();
        clickLetters(3, 4, 5);
        send();

        expect(onFinish).toHaveBeenCalledTimes(2);
    });
});
