// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import StatsCalendar from './StatsCalendar';

const TODAY = '2026-12-17';

function renderCalendar(scores: Record<string, number> = {}, game: 'cifras' | 'letras' = 'cifras') {
    render(<StatsCalendar game={game} scores={scores} today={TODAY} />);
}

const monthName = () => screen.getByText(/\d{4}$/).textContent;
const previous = () => screen.getByRole('button', { name: 'Mes anterior' }) as HTMLButtonElement;
const next = () => screen.getByRole('button', { name: 'Mes siguiente' }) as HTMLButtonElement;
// The boxes of the days, without the empty ones at the start.
const days = () => within(screen.getByRole('region', { name: 'Historial' })).getAllByRole('listitem').filter((box) => box.hasAttribute('aria-label'));

afterEach(cleanup);

describe('StatsCalendar', () => {
    it('opens on the month of today', () => {
        renderCalendar();

        expect(monthName()).toBe('diciembre 2026');
        expect(days()).toHaveLength(31);
    });

    it('puts the 1st under its weekday with empty boxes before it', () => {
        renderCalendar();

        // 1 Dec 2026 is a Tuesday: one empty box (Monday).
        const boxes = within(screen.getByRole('region', { name: 'Historial' })).getAllByRole('listitem', { hidden: true });
        const firstDay = boxes.findIndex((box) => box.getAttribute('aria-label')?.startsWith('1 de diciembre'));
        // 7 weekday names + 1 empty box come before it.
        expect(firstDay).toBe(8);
    });

    it('shows the score of the days played and a dot for the others', () => {
        renderCalendar({ '2026-12-01': 10, '2026-12-02': 0 });

        expect(screen.getByLabelText('1 de diciembre: 10 puntos').textContent).toBe('110');
        expect(screen.getByLabelText('2 de diciembre: 0 puntos').getAttribute('data-played')).toBe('true');
        expect(screen.getByLabelText('3 de diciembre: sin jugar').textContent).toBe('3·');
    });

    it('says 1 punto in singular', () => {
        renderCalendar({ '2026-12-05': 1 }, 'letras');

        expect(screen.getByLabelText('5 de diciembre: 1 punto')).toBeTruthy();
    });

    it('marks today and leaves the days to come empty', () => {
        renderCalendar();

        expect(screen.getByLabelText('17 de diciembre: sin jugar').getAttribute('aria-current')).toBe('date');
        const tomorrow = screen.getByLabelText('18 de diciembre: sin jugar');
        expect(tomorrow.getAttribute('data-future')).toBe('true');
        expect(tomorrow.textContent).toBe('18');
    });

    it('gives each played day a colour level from its score', () => {
        renderCalendar({ '2026-12-01': 10, '2026-12-02': 9 }, 'letras');

        expect(screen.getByLabelText('1 de diciembre: 10 puntos').style.getPropertyValue('--level')).toBe(String(10 / 18));
        expect(screen.getByLabelText('3 de diciembre: sin jugar').style.getPropertyValue('--level')).toBe('');
    });

    it('cannot go past the month of today', () => {
        renderCalendar({ '2026-11-20': 7 });

        expect(next().disabled).toBe(true);
    });

    it('goes back and forth between months', () => {
        renderCalendar({ '2026-10-20': 7, '2026-11-20': 5 });

        fireEvent.click(previous());
        expect(monthName()).toBe('noviembre 2026');
        expect(screen.getByLabelText('20 de noviembre: 5 puntos')).toBeTruthy();
        expect(days()).toHaveLength(30);

        fireEvent.click(previous());
        expect(monthName()).toBe('octubre 2026');

        fireEvent.click(next());
        expect(monthName()).toBe('noviembre 2026');
    });

    it('cannot go before the first month played', () => {
        renderCalendar({ '2026-11-20': 5 });

        expect(previous().disabled).toBe(false);
        fireEvent.click(previous());
        expect(previous().disabled).toBe(true);
    });

    it('cannot go back at all when everything was played this month', () => {
        renderCalendar({ '2026-12-01': 10 });

        expect(previous().disabled).toBe(true);
    });

    it('crosses the start of the year', () => {
        render(<StatsCalendar game="cifras" scores={{ '2026-12-30': 10 }} today="2027-01-03" />);

        fireEvent.click(previous());
        expect(monthName()).toBe('diciembre 2026');
        fireEvent.click(next());
        expect(monthName()).toBe('enero 2027');
    });
});
