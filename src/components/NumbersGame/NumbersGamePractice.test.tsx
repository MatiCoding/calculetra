// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { DailyResult } from '../../results/storedResult';
import NumbersGame from './NumbersGame';

// The challenge depends on today's date, so the tests fix the date.
const TODAY = new Date('2026-10-14T22:30:00Z');

const SAVED: DailyResult<'cifras'> = { dateKey: '2026-10-15', score: 7, details: { target: 532, best: 530, hintsUsed: 0 } };

const CHIP = 'Partida de práctica · no cuenta';
const COUNTED = /Tu resultado de hoy sigue siendo/;

function clickButton(name: string) {
    fireEvent.click(screen.getByRole('button', { name }));
}

describe('NumbersGame practice', () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(TODAY);
    });

    afterEach(() => {
        cleanup();
        vi.useRealTimers();
    });

    it('is a normal game when nothing is saved today', () => {
        render(<NumbersGame />);
        clickButton('Terminar');

        expect(screen.queryByText(CHIP)).toBeNull();
        expect(screen.queryByText('Práctica')).toBeNull();
        expect(screen.queryByText(COUNTED)).toBeNull();
        expect(screen.getByRole('region', { name: 'Resultado' }).dataset.practice).toBe('false');
    });

    it('shows the practice tag when today is already saved', () => {
        render(<NumbersGame saved={SAVED} />);

        expect(screen.getByText(CHIP)).toBeTruthy();
    });

    it('marks the result as practice and says which result counts', () => {
        render(<NumbersGame saved={SAVED} />);
        clickButton('Terminar');

        const result = screen.getByRole('region', { name: 'Resultado' });
        expect(result.dataset.practice).toBe('true');
        expect(screen.getByRole('heading', { name: 'Práctica' })).toBeTruthy();
        expect(screen.getByText(COUNTED).textContent).toBe(
            'Tu resultado de hoy sigue siendo 7 puntos. Es el primero del día y es el que cuenta.',
        );
    });

    it('keeps the first game of the day as a normal game after it is saved', () => {
        const { rerender } = render(<NumbersGame />);
        clickButton('Terminar');

        // The page saves the result and gives it back to the game.
        rerender(<NumbersGame saved={SAVED} />);

        expect(screen.queryByText(CHIP)).toBeNull();
        expect(screen.queryByText(COUNTED)).toBeNull();
    });

    it('turns into practice when the player starts again after saving', () => {
        const { rerender } = render(<NumbersGame />);
        clickButton('Terminar');
        rerender(<NumbersGame saved={SAVED} />);

        clickButton('Reiniciar');

        expect(screen.getByText(CHIP)).toBeTruthy();
    });
});
