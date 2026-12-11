// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getDailyChallenge } from '../../domain/cifras/challengeCifras';
import { calculateScore } from '../../domain/cifras/scoreCifras';
import type { Challenge } from '../../domain/cifras/typesCifras';
import NumbersGame from './NumbersGame';

// The challenge depends on today's date, so the tests fix the date.
// 00:30 in Madrid is already the 15th, while in UTC it is still the 14th: the result is from Madrid's day.
const TODAY = new Date('2026-10-14T22:30:00Z');

let challenge: Challenge;

function numberButtons() {
    return within(screen.getByRole('list', { name: 'Números' })).getAllByRole('button');
}

function clickButton(name: string) {
    fireEvent.click(screen.getByRole('button', { name }));
}

// The number of the board closest to the target, the smaller one on a tie (like getBestValue).
function closest(values: Array<number>, target: number): number {
    return values.reduce((best, value) => {
        const gap = Math.abs(value - target);
        const bestGap = Math.abs(best - target);
        return gap < bestGap || (gap === bestGap && value < best) ? value : best;
    });
}

describe('NumbersGame onFinish', () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] });
        vi.setSystemTime(TODAY);
        challenge = getDailyChallenge(TODAY);
    });

    afterEach(() => {
        cleanup();
        vi.useRealTimers();
    });

    it('is not called while playing', () => {
        const onFinish = vi.fn();
        render(<NumbersGame onFinish={onFinish} />);

        fireEvent.click(numberButtons()[0]);
        clickButton('Sumar');
        fireEvent.click(numberButtons()[1]);

        expect(onFinish).not.toHaveBeenCalled();
    });

    it('gives the result of the day when the player finishes', () => {
        const onFinish = vi.fn();
        render(<NumbersGame onFinish={onFinish} />);
        const best = closest(challenge.numbers, challenge.target);

        clickButton('Terminar');

        expect(onFinish).toHaveBeenCalledTimes(1);
        expect(onFinish).toHaveBeenCalledWith({
            dateKey: '2026-10-15',
            score: calculateScore(challenge.target, best),
            details: { target: challenge.target, best, hintsUsed: 0 },
        });
    });

    it('gives the result of each new game after starting again', () => {
        const onFinish = vi.fn();
        render(<NumbersGame onFinish={onFinish} />);

        clickButton('Terminar');
        clickButton('Reiniciar');
        clickButton('Terminar');

        expect(onFinish).toHaveBeenCalledTimes(2);
    });

    it('works without onFinish', () => {
        render(<NumbersGame />);

        expect(() => clickButton('Terminar')).not.toThrow();
    });
});
