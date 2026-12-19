// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ResultHistory } from '../../results/api/results';
import type { DailyResult } from '../../results/storedResult';
import { useAccountHistory, type AccountHistory } from '../../results/useAccountHistory';
import StatsPage from './StatsPage';

// The page only needs what the hook says, so the tests choose it.
vi.mock('../../results/useAccountHistory', () => ({
    useAccountHistory: vi.fn(),
}));

// The ranking has its own tests: here a stand-in is enough to see where it is and which day it gets.
vi.mock('../Ranking/Ranking', () => ({
    default: ({ today }: { today: string }) => <section aria-label="Ranking" data-today={today} />,
}));

const TODAY = '2026-12-17';

function cifras(dateKey: string, score: number): DailyResult<'cifras'> {
    return { dateKey, score, details: { target: 500, best: 500, hintsUsed: 0 } };
}

function letras(dateKey: string, score: number): DailyResult<'letras'> {
    return { dateKey, score, details: { word: 'MONTE', isValid: true, hintsUsed: 0 } };
}

function withAccount(account: AccountHistory) {
    vi.mocked(useAccountHistory).mockReturnValue(account);
}

function withHistory(history: ResultHistory) {
    withAccount({ status: 'ready', history });
}

function renderPage() {
    render(
        <MemoryRouter>
            <StatsPage today={TODAY} />
        </MemoryRouter>,
    );
}

// The value shown under a name of the row of numbers ("jugadas", "puntos", "de media").
function numberOf(name: string) {
    return screen.getByText(name).nextElementSibling?.textContent;
}

beforeEach(() => {
    vi.clearAllMocks();
});

afterEach(cleanup);

describe('StatsPage while loading', () => {
    it('shows no stats and no message yet', () => {
        withAccount({ status: 'loading' });

        renderPage();

        expect(screen.queryByRole('heading', { name: 'Tus estadísticas' })).toBeNull();
        expect(screen.queryByRole('tablist')).toBeNull();
    });
});

describe('StatsPage without an account', () => {
    beforeEach(() => withAccount({ status: 'anonymous' }));

    it('asks to log in to see the stats', () => {
        renderPage();

        expect(screen.getByRole('heading', { name: 'Inicia sesión para ver tus estadísticas' })).toBeTruthy();
        expect(screen.queryByRole('tablist')).toBeNull();
    });

    it('links to log in and to sign up', () => {
        renderPage();

        expect(screen.getByRole('link', { name: 'Iniciar sesión' }).getAttribute('href')).toBe('/login');
        expect(screen.getByRole('link', { name: 'Crear cuenta' }).getAttribute('href')).toBe('/signup');
    });
});

describe('StatsPage when the account cannot be read', () => {
    it('shows an error', () => {
        withAccount({ status: 'failed' });

        renderPage();

        expect(screen.getByRole('alert').textContent).toContain('No se han podido cargar tus estadísticas');
        expect(screen.queryByRole('tablist')).toBeNull();
    });
});

describe('StatsPage with an account', () => {
    it('has a tab per game, with Cifras selected first', () => {
        withHistory({ cifras: [], letras: [] });

        renderPage();

        const tabs = screen.getAllByRole('tab');
        expect(tabs.map((tab) => tab.textContent)).toEqual(['Cifras', 'Letras']);
        expect(tabs[0].getAttribute('aria-selected')).toBe('true');
        expect(tabs[1].getAttribute('aria-selected')).toBe('false');
    });

    it('shows an empty state, not zeros, for a game not played yet', () => {
        withHistory({ cifras: [], letras: [] });

        renderPage();

        const panel = screen.getByRole('tabpanel');
        expect(within(panel).getByRole('heading', { name: 'Aún no has jugado a Cifras' })).toBeTruthy();
        expect(within(panel).getByRole('link', { name: 'Jugar el reto de hoy' }).getAttribute('href')).toBe('/cifras');
        expect(within(panel).queryByText('Racha actual')).toBeNull();
    });

    it('shows the streaks, games played, points and average of Cifras', () => {
        withHistory({
            cifras: [cifras('2026-12-01', 10), cifras('2026-12-02', 7), cifras('2026-12-03', 5), cifras('2026-12-16', 5)],
            letras: [],
        });

        renderPage();

        const band = screen.getByRole('region', { name: 'Racha' });
        // Today is not played yet: the run that ended yesterday (1 day) still counts.
        expect(within(band).getByText('1')).toBeTruthy();
        expect(within(band).getByText('día seguido')).toBeTruthy();
        expect(within(band).getByText('Mejor').nextElementSibling?.textContent).toBe('3');
        expect(numberOf('jugadas')).toBe('4');
        expect(numberOf('puntos')).toBe('27');
        expect(numberOf('de media')).toBe('6,8');
    });

    it('writes "días seguidos" for a streak other than 1', () => {
        withHistory({ cifras: [cifras('2026-12-16', 10), cifras('2026-12-17', 10)], letras: [] });

        renderPage();

        expect(screen.getByText('días seguidos')).toBeTruthy();
    });

    it('lights the flame only when there is a streak', () => {
        withHistory({ cifras: [cifras('2026-12-17', 10)], letras: [letras('2026-12-01', 5)] });

        renderPage();
        const flame = () => screen.getByRole('region', { name: 'Racha' }).querySelector('svg');
        expect(flame()?.getAttribute('data-lit')).toBe('true');

        fireEvent.click(screen.getByRole('tab', { name: 'Letras' }));
        expect(flame()?.getAttribute('data-lit')).toBe('false');
    });

    it('shows the stats of Letras in its tab', () => {
        withHistory({ cifras: [cifras('2026-12-17', 10)], letras: [letras('2026-12-16', 5), letras('2026-12-17', 7)] });

        renderPage();
        fireEvent.click(screen.getByRole('tab', { name: 'Letras' }));

        expect(screen.getByRole('tab', { name: 'Letras' }).getAttribute('aria-selected')).toBe('true');
        expect(numberOf('jugadas')).toBe('2');
        expect(numberOf('puntos')).toBe('12');
        expect(numberOf('de media')).toBe('6');
    });

    it('shows the empty state of Letras when only Cifras was played', () => {
        withHistory({ cifras: [cifras('2026-12-17', 10)], letras: [] });

        renderPage();
        fireEvent.click(screen.getByRole('tab', { name: 'Letras' }));

        expect(screen.getByRole('heading', { name: 'Aún no has jugado a Letras' })).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Jugar el reto de hoy' }).getAttribute('href')).toBe('/letras');
    });

    it('shows the calendar and the distribution of the selected game', () => {
        withHistory({ cifras: [cifras('2026-12-17', 10)], letras: [letras('2026-12-16', 5)] });

        renderPage();
        expect(screen.getByRole('region', { name: 'Historial' })).toBeTruthy();
        expect(screen.getByLabelText('17 de diciembre: 10 puntos')).toBeTruthy();
        expect(screen.getByLabelText('Exacto: 1 partida')).toBeTruthy();

        fireEvent.click(screen.getByRole('tab', { name: 'Letras' }));
        expect(screen.getByLabelText('16 de diciembre: 5 puntos')).toBeTruthy();
        expect(screen.getByLabelText('5-6: 1 partida')).toBeTruthy();
    });

    it('has no calendar or distribution in the empty state', () => {
        withHistory({ cifras: [], letras: [] });

        renderPage();

        expect(screen.queryByRole('region', { name: 'Historial' })).toBeNull();
        expect(screen.queryByRole('region', { name: 'Distribución de puntos' })).toBeNull();
    });
});

describe('StatsPage ranking', () => {
    const ranking = () => screen.queryByRole('region', { name: 'Ranking' });

    it('is not shown while loading', () => {
        withAccount({ status: 'loading' });

        renderPage();

        expect(ranking()).toBeNull();
    });

    it('is shown without an account, under the invitation to log in', () => {
        withAccount({ status: 'anonymous' });

        renderPage();

        expect(ranking()?.getAttribute('data-today')).toBe(TODAY);
    });

    it('is shown when the stats of the account cannot be read', () => {
        withAccount({ status: 'failed' });

        renderPage();

        expect(ranking()).toBeTruthy();
    });

    it('is shown under the stats of the account', () => {
        withHistory({ cifras: [cifras('2026-12-17', 10)], letras: [] });

        renderPage();

        expect(ranking()).toBeTruthy();
        expect(screen.getByRole('tabpanel').contains(ranking())).toBe(false);
    });

    it('is shown even when the selected game was never played', () => {
        withHistory({ cifras: [], letras: [] });

        renderPage();

        expect(ranking()).toBeTruthy();
    });

    it('stays the same when the tab of the stats changes', () => {
        withHistory({ cifras: [cifras('2026-12-17', 10)], letras: [letras('2026-12-16', 5)] });
        renderPage();
        const before = ranking();

        fireEvent.click(screen.getByRole('tab', { name: 'Letras' }));

        expect(ranking()).toBe(before);
    });
});
