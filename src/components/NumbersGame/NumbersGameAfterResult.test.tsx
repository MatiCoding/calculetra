// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import NumbersGame from './NumbersGame';

// The challenge depends on today's date, so the tests fix the date.
const TODAY = new Date('2026-12-19T10:00:00Z');

const extra = <p>Algo debajo del resultado</p>;

describe('NumbersGame afterResult', () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(TODAY);
    });

    afterEach(() => {
        cleanup();
        vi.useRealTimers();
    });

    it('is not shown while playing', () => {
        render(<NumbersGame afterResult={extra} />);

        expect(screen.queryByText('Algo debajo del resultado')).toBeNull();
    });

    it('is shown when the game is finished', () => {
        render(<NumbersGame afterResult={extra} />);

        fireEvent.click(screen.getByRole('button', { name: 'Terminar' }));

        expect(screen.getByText('Algo debajo del resultado')).toBeTruthy();
    });

    it('is shown after a practice game too', () => {
        const saved = { dateKey: '2026-12-19', score: 7, details: { target: 500, best: 495, hintsUsed: 0 } };
        render(<NumbersGame afterResult={extra} saved={saved} />);

        fireEvent.click(screen.getByRole('button', { name: 'Terminar' }));

        expect(screen.getByText('Algo debajo del resultado')).toBeTruthy();
    });

    it('goes away when the game starts again', () => {
        render(<NumbersGame afterResult={extra} />);
        fireEvent.click(screen.getByRole('button', { name: 'Terminar' }));

        fireEvent.click(screen.getByRole('button', { name: 'Reiniciar' }));

        expect(screen.queryByText('Algo debajo del resultado')).toBeNull();
    });

    it('works without afterResult', () => {
        render(<NumbersGame />);

        expect(() => fireEvent.click(screen.getByRole('button', { name: 'Terminar' }))).not.toThrow();
    });
});
