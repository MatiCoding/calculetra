// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import LettersGame from './LettersGame';

// The letters depend on today's date, so the tests fix the date.
const TODAY = new Date('2026-12-19T10:00:00Z');

const extra = <p>Algo debajo del resultado</p>;

// Renders the game with an empty dictionary, and waits until it is loaded and the letters stop spinning.
async function renderGame(props: Partial<Parameters<typeof LettersGame>[0]> = {}) {
    render(<LettersGame loadWords={async () => new Set<string>()} {...props} />);
    await waitFor(() => expect(screen.queryByText('Cargando diccionario...')).toBeNull());
    finishAnimations();
}

function finishAnimations() {
    act(() => {
        vi.advanceTimersByTime(5000);
    });
}

// Writes the first three letters and sends them.
function playAWord() {
    const buttons = within(screen.getByRole('list', { name: 'Letras' })).getAllByRole('button');
    [0, 1, 2].forEach((index) => fireEvent.click(buttons[index]));
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));
    finishAnimations();
}

describe('LettersGame afterResult', () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'], shouldAdvanceTime: true });
        vi.setSystemTime(TODAY);
    });

    afterEach(() => {
        cleanup();
        vi.useRealTimers();
    });

    it('is not shown while writing the word', async () => {
        await renderGame({ afterResult: extra });

        expect(screen.queryByText('Algo debajo del resultado')).toBeNull();
    });

    it('is shown in the result when the word is sent', async () => {
        await renderGame({ afterResult: extra });

        playAWord();

        const result = screen.getByRole('region', { name: 'Resultado' });
        expect(within(result).getByText('Algo debajo del resultado')).toBeTruthy();
    });

    it('is shown after a practice game too', async () => {
        const saved = { dateKey: '2026-12-19', score: 6, details: { word: 'MONTE', isValid: true, hintsUsed: 0 } };
        await renderGame({ afterResult: extra, saved });

        playAWord();

        expect(screen.getByText('Algo debajo del resultado')).toBeTruthy();
    });

    it('goes away when playing again', async () => {
        await renderGame({ afterResult: extra });
        playAWord();

        fireEvent.click(screen.getByRole('button', { name: 'Volver a jugar' }));
        finishAnimations();

        expect(screen.queryByText('Algo debajo del resultado')).toBeNull();
    });
});
