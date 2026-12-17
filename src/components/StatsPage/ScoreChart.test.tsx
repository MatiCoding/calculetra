// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import ScoreChart from './ScoreChart';

afterEach(cleanup);

const bars = [
    { label: 'Exacto', count: 4 },
    { label: 'A 5 o menos', count: 2 },
    { label: 'A 10 o menos', count: 1 },
    { label: 'Más lejos', count: 0 },
];

const heightOf = (name: string) =>
    (screen.getByLabelText(name).querySelector('[style]') as HTMLElement).style.getPropertyValue('--height');

describe('ScoreChart', () => {
    it('has a title', () => {
        render(<ScoreChart bars={bars} />);

        expect(screen.getByRole('heading', { name: 'Distribución de puntos' })).toBeTruthy();
    });

    it('has one bar per group, in order, with its name and its count', () => {
        render(<ScoreChart bars={bars} />);

        expect(screen.getAllByRole('listitem').map((bar) => bar.getAttribute('aria-label'))).toEqual([
            'Exacto: 4 partidas',
            'A 5 o menos: 2 partidas',
            'A 10 o menos: 1 partida',
            'Más lejos: 0 partidas',
        ]);
    });

    it('measures the bars against the highest one', () => {
        render(<ScoreChart bars={bars} />);

        expect(heightOf('Exacto: 4 partidas')).toBe('1');
        expect(heightOf('A 5 o menos: 2 partidas')).toBe('0.5');
        expect(heightOf('Más lejos: 0 partidas')).toBe('0');
    });

    it('does not divide by 0 when every bar is empty', () => {
        render(<ScoreChart bars={bars.map((bar) => ({ ...bar, count: 0 }))} />);

        expect(heightOf('Exacto: 0 partidas')).toBe('0');
    });
});
