// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import CountedResult from './CountedResult';
import PracticeChip from './PracticeChip';

afterEach(cleanup);

describe('PracticeChip', () => {
    it('says that the game does not count', () => {
        render(<PracticeChip />);

        expect(screen.getByText('Partida de práctica · no cuenta')).toBeTruthy();
    });
});

describe('CountedResult', () => {
    it('reminds the points of today in Cifras', () => {
        const result = { dateKey: '2026-10-15', score: 7, details: { target: 532, best: 530, hintsUsed: 0 } };
        const { container } = render(<CountedResult game="cifras" result={result} />);

        expect(container.textContent).toBe('Tu resultado de hoy sigue siendo 7 puntos. Es el primero del día y es el que cuenta.');
        expect(container.querySelector('p')?.dataset.game).toBe('cifras');
    });

    it('reminds the points and the word of today in Letras', () => {
        const result = { dateKey: '2026-10-15', score: 6, details: { word: 'CAMION', isValid: true, hintsUsed: 0 } };
        const { container } = render(<CountedResult game="letras" result={result} />);

        expect(container.textContent).toBe('Tu resultado de hoy sigue siendo 6 puntos con CAMION. Es el primero del día y es el que cuenta.');
        expect(container.querySelector('p')?.dataset.game).toBe('letras');
    });

    it('says "punto" for one point', () => {
        const result = { dateKey: '2026-10-15', score: 1, details: { target: 532, best: 522, hintsUsed: 0 } };
        render(<CountedResult game="cifras" result={result} />);

        expect(screen.getByText('1 punto')).toBeTruthy();
    });
});
