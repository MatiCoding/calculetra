// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SavedResult from './SavedResult';

afterEach(() => {
    cleanup();
});

function card() {
    return screen.getByRole('region', { name: 'Tu resultado de hoy' });
}

describe('SavedResult for Cifras', () => {
    const result = { dateKey: '2026-12-10', score: 7, details: { target: 532, best: 530, hintsUsed: 0 } };

    it('says the challenge of today is done', () => {
        render(<SavedResult game="cifras" result={result} onPlayAgain={() => {}} />);

        expect(screen.getByText('Reto de hoy completado')).toBeTruthy();
    });

    it('shows the points, the best number and the distance', () => {
        render(<SavedResult game="cifras" result={result} onPlayAgain={() => {}} />);

        const values = within(card()).getAllByRole('definition').map((dd) => dd.textContent);
        expect(values).toEqual(['7', '530', '2']);
        expect(screen.getByText('Mejor número 530, a 2 del 532.')).toBeTruthy();
    });

    it('says that new games do not count', () => {
        render(<SavedResult game="cifras" result={result} onPlayAgain={() => {}} />);

        expect(screen.getByText('Puedes practicar, pero las partidas nuevas no cuentan.')).toBeTruthy();
    });

    it('calls onPlayAgain from "Jugar otra vez"', () => {
        const onPlayAgain = vi.fn();
        render(<SavedResult game="cifras" result={result} onPlayAgain={onPlayAgain} />);

        fireEvent.click(screen.getByRole('button', { name: 'Jugar otra vez' }));

        expect(onPlayAgain).toHaveBeenCalledTimes(1);
    });
});

describe('SavedResult for Letras', () => {
    const result = { dateKey: '2026-12-10', score: 6, details: { word: 'CAMION', isValid: true, hintsUsed: 0 } };

    it('says the letters of today are done', () => {
        render(<SavedResult game="letras" result={result} onPlayAgain={() => {}} />);

        expect(screen.getByText('Letras de hoy completadas')).toBeTruthy();
    });

    it('shows the points and the word', () => {
        render(<SavedResult game="letras" result={result} onPlayAgain={() => {}} />);

        expect(within(card()).getByText('6').dataset.valid).toBe('true');
        expect(card().textContent).toContain('6 puntos con CAMION');
    });

    it('shows a word that was not in the dictionary in grey', () => {
        const invalid = { ...result, score: 0, details: { word: 'CMA', isValid: false, hintsUsed: 0 } };
        render(<SavedResult game="letras" result={invalid} onPlayAgain={() => {}} />);

        expect(within(card()).getByText('0').dataset.valid).toBe('false');
        expect(card().textContent).toContain('0 puntos con CMA');
    });

    it('says 1 punto, not 1 puntos', () => {
        render(<SavedResult game="letras" result={{ ...result, score: 1 }} onPlayAgain={() => {}} />);

        expect(card().textContent).toContain('1 punto con CAMION');
    });

    it('shows the time until the next letters', () => {
        render(<SavedResult game="letras" result={result} onPlayAgain={() => {}} />);

        expect(card().textContent).toMatch(/Nuevas letras en \d{2}:\d{2}:\d{2}/);
    });

    it('calls onPlayAgain from "Jugar otra vez"', () => {
        const onPlayAgain = vi.fn();
        render(<SavedResult game="letras" result={result} onPlayAgain={onPlayAgain} />);

        fireEvent.click(screen.getByRole('button', { name: 'Jugar otra vez' }));

        expect(onPlayAgain).toHaveBeenCalledTimes(1);
    });
});
