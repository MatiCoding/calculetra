// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../../auth/context/useAuth';
import type { AuthContextValue } from '../../auth/context/AuthContext';
import type { RankingEntry } from '../../results/api/ranking';
import { useRanking, type RankingState } from '../../results/useRanking';
import { fakeUser } from '../../test/fakeUser';
import Ranking from './Ranking';

// The card only needs what the hooks say, so the tests choose it.
vi.mock('../../results/useRanking', () => ({
    useRanking: vi.fn(),
}));

vi.mock('../../auth/context/useAuth', () => ({
    useAuth: vi.fn(),
}));

const TODAY = '2026-12-19';

function entry(rank: number, nickname: string, score: number, isMe = false): RankingEntry {
    return {
        rank,
        nickname,
        avatar: { kind: 'thumb', text: '', expression: 'happy', thumbColor: 'mustard', color: 'blue', style: 'flat' },
        score,
        isMe,
    };
}

const TOP_10 = [
    entry(1, 'Lucia', 164),
    entry(2, 'pablo_88', 151),
    entry(3, 'MartaG', 147),
    entry(4, 'player_4821', 139),
    entry(5, 'Iker', 126),
    entry(6, 'nuria_cl', 118),
    entry(7, 'Rafa10', 97),
    entry(8, 'Sofia', 90),
    entry(9, 'el_profe', 84),
    entry(10, 'Candela', 71),
];

function withRanking(state: RankingState) {
    vi.mocked(useRanking).mockReturnValue(state);
}

function signedIn() {
    vi.mocked(useAuth).mockReturnValue({ user: fakeUser(), loading: false } as AuthContextValue);
}

function anonymous() {
    vi.mocked(useAuth).mockReturnValue({ user: null, loading: false } as AuthContextValue);
}

function renderRanking(today = TODAY, path = '/stats') {
    render(
        <MemoryRouter initialEntries={[path]}>
            <Ranking today={today} />
        </MemoryRouter>,
    );
}

// The last call to useRanking: [game, period, day].
function lastRequest() {
    return vi.mocked(useRanking).mock.lastCall;
}

// The month or year between the arrows: 'diciembre 2026' or '2026'.
const periodText = () => screen.getByText(/^([a-z]+ )?\d{4}$/).textContent;

beforeEach(() => {
    vi.clearAllMocks();
    signedIn();
    withRanking({ status: 'ready', entries: TOP_10 });
});

afterEach(() => {
    cleanup();
});

describe('Ranking', () => {
    it('has the title Ranking', () => {
        renderRanking();

        expect(screen.getByRole('region', { name: 'Ranking' })).toBeTruthy();
    });

    it('starts with Cifras, the month of today', () => {
        renderRanking();

        expect(lastRequest()).toEqual(['cifras', 'month', '2026-12-01']);
        expect(periodText()).toBe('diciembre 2026');
        expect(screen.getByRole('button', { name: 'Cifras' }).getAttribute('aria-pressed')).toBe('true');
        expect(screen.getByRole('button', { name: 'Mes' }).getAttribute('aria-pressed')).toBe('true');
    });

    it('asks for Letras and for both games', () => {
        renderRanking();

        fireEvent.click(screen.getByRole('button', { name: 'Letras' }));
        expect(lastRequest()).toEqual(['letras', 'month', '2026-12-01']);
        expect(screen.getByRole('button', { name: 'Letras' }).getAttribute('aria-pressed')).toBe('true');
        expect(screen.getByRole('button', { name: 'Cifras' }).getAttribute('aria-pressed')).toBe('false');

        fireEvent.click(screen.getByRole('button', { name: 'Ambos' }));
        expect(lastRequest()).toEqual(['all', 'month', '2026-12-01']);
    });

    it('asks for the year of today when the year is chosen', () => {
        renderRanking();

        fireEvent.click(screen.getByRole('button', { name: 'Año' }));

        expect(lastRequest()).toEqual(['cifras', 'year', '2026-01-01']);
        expect(periodText()).toBe('2026');
    });

    it('goes back one month with the left arrow, and forward again with the right one', () => {
        renderRanking();

        fireEvent.click(screen.getByRole('button', { name: 'Mes anterior' }));
        expect(lastRequest()).toEqual(['cifras', 'month', '2026-11-01']);
        expect(periodText()).toBe('noviembre 2026');

        fireEvent.click(screen.getByRole('button', { name: 'Mes siguiente' }));
        expect(periodText()).toBe('diciembre 2026');
    });

    it('does not go past the month of today', () => {
        renderRanking();

        expect((screen.getByRole('button', { name: 'Mes siguiente' }) as HTMLButtonElement).disabled).toBe(true);
    });

    it('does not go before the month of the first challenge', () => {
        renderRanking();

        fireEvent.click(screen.getByRole('button', { name: 'Mes anterior' }));
        fireEvent.click(screen.getByRole('button', { name: 'Mes anterior' }));

        expect(periodText()).toBe('octubre 2026');
        expect((screen.getByRole('button', { name: 'Mes anterior' }) as HTMLButtonElement).disabled).toBe(true);
    });

    it('moves by years when the year is chosen', () => {
        renderRanking('2027-03-10');
        fireEvent.click(screen.getByRole('button', { name: 'Año' }));

        fireEvent.click(screen.getByRole('button', { name: 'Año anterior' }));

        expect(lastRequest()).toEqual(['cifras', 'year', '2026-01-01']);
        expect((screen.getByRole('button', { name: 'Año anterior' }) as HTMLButtonElement).disabled).toBe(true);
    });

    it('goes back to the period of today when the period changes', () => {
        renderRanking();
        fireEvent.click(screen.getByRole('button', { name: 'Mes anterior' }));

        fireEvent.click(screen.getByRole('button', { name: 'Año' }));
        fireEvent.click(screen.getByRole('button', { name: 'Mes' }));

        expect(periodText()).toBe('diciembre 2026');
    });

    it('keeps the game when the month changes', () => {
        renderRanking();
        fireEvent.click(screen.getByRole('button', { name: 'Ambos' }));

        fireEvent.click(screen.getByRole('button', { name: 'Mes anterior' }));

        expect(lastRequest()).toEqual(['all', 'month', '2026-11-01']);
    });

    it('shows the top 3 on the podium, with their points', () => {
        renderRanking();

        const podium = within(screen.getByRole('list', { name: 'Podio' })).getAllByRole('listitem');
        expect(podium.map((item) => item.getAttribute('data-rank'))).toEqual(['1', '2', '3']);
        expect(podium[0].textContent).toContain('Lucia');
        expect(podium[0].textContent).toContain('164 pts');
    });

    it('shows from the 4th to the 10th in the list', () => {
        renderRanking();

        const rows = within(screen.getByRole('list', { name: 'Resto del ranking' })).getAllByRole('listitem');
        expect(rows).toHaveLength(7);
        expect(rows[0].textContent).toContain('player_4821');
        expect(rows[0].textContent).toContain('139');
        expect(rows[6].textContent).toContain('Candela');
    });

    it('marks the row of the player in the top 10', () => {
        withRanking({ status: 'ready', entries: [...TOP_10.slice(0, 4), entry(5, 'Mateo', 126, true), ...TOP_10.slice(5)] });
        renderRanking();

        const mine = screen.getByText('Mateo').closest('li');
        expect(mine?.getAttribute('data-me')).toBe('true');
        expect(within(mine!).getByText('Tú')).toBeTruthy();
    });

    it('marks the player on the podium', () => {
        withRanking({ status: 'ready', entries: [entry(1, 'Mateo', 170, true), ...TOP_10.slice(1)] });
        renderRanking();

        expect(screen.getByText('Mateo (tú)')).toBeTruthy();
    });

    it('adds the row of the player after the top 10 when they are further down', () => {
        withRanking({ status: 'ready', entries: [...TOP_10, entry(14, 'Mateo', 52, true)] });
        renderRanking();

        const rows = within(screen.getByRole('list', { name: 'Resto del ranking' })).getAllByRole('listitem');
        const last = rows[rows.length - 1];
        expect(last.textContent).toContain('14');
        expect(last.textContent).toContain('Mateo');
        expect(last.textContent).toContain('Tú');
    });

    it('shows a short ranking with fewer than 3 players', () => {
        withRanking({ status: 'ready', entries: [entry(1, 'Lucia', 10), entry(2, 'pablo_88', 7)] });
        renderRanking();

        expect(within(screen.getByRole('list', { name: 'Podio' })).getAllByRole('listitem')).toHaveLength(2);
        expect(screen.queryByRole('list', { name: 'Resto del ranking' })).toBeNull();
    });

    it('says where the other players will be when there are 3 or fewer', () => {
        withRanking({ status: 'ready', entries: TOP_10.slice(0, 3) });
        renderRanking();

        expect(screen.getByText('Todavía no hay nadie más.')).toBeTruthy();
        expect(screen.getByText('Aquí saldrán los jugadores del 4.º al 10.º puesto.')).toBeTruthy();
    });

    it('tells the player they are alone when nobody else has played', () => {
        withRanking({ status: 'ready', entries: [entry(1, 'Mateo', 11, true)] });
        renderRanking();

        expect(screen.getByText('Todavía no hay nadie más, ¡estás solo!')).toBeTruthy();
        expect(screen.getByText('Aquí saldrán los jugadores del 4.º al 10.º puesto.')).toBeTruthy();
    });

    it('does not say "estás solo" when the only player is someone else', () => {
        withRanking({ status: 'ready', entries: [entry(1, 'Lucia', 11)] });
        renderRanking();

        expect(screen.queryByText('Todavía no hay nadie más, ¡estás solo!')).toBeNull();
        expect(screen.getByText('Todavía no hay nadie más.')).toBeTruthy();
    });

    it('does not show the message when there is a list', () => {
        renderRanking();

        expect(screen.queryByText('Aquí saldrán los jugadores del 4.º al 10.º puesto.')).toBeNull();
    });

    it('says nobody has played yet this month', () => {
        withRanking({ status: 'ready', entries: [] });
        renderRanking();

        expect(screen.getByText('Todavía no ha jugado nadie este mes. ¡Puedes ser el primero!')).toBeTruthy();
        expect(screen.queryByRole('list', { name: 'Podio' })).toBeNull();
    });

    it('says nobody has played yet this year', () => {
        withRanking({ status: 'ready', entries: [] });
        renderRanking();

        fireEvent.click(screen.getByRole('button', { name: 'Año' }));

        expect(screen.getByText('Todavía no ha jugado nadie este año. ¡Puedes ser el primero!')).toBeTruthy();
    });

    it('says nobody played in an earlier month', () => {
        withRanking({ status: 'ready', entries: [] });
        renderRanking();

        fireEvent.click(screen.getByRole('button', { name: 'Mes anterior' }));

        expect(screen.getByText('Nadie jugó en esas fechas.')).toBeTruthy();
    });

    it('shows that it is loading', () => {
        withRanking({ status: 'loading' });
        renderRanking();

        expect(screen.getByRole('list', { name: 'Cargando el ranking' })).toBeTruthy();
        expect(screen.queryByRole('list', { name: 'Podio' })).toBeNull();
    });

    it('says when the ranking cannot be loaded', () => {
        withRanking({ status: 'failed' });
        renderRanking();

        expect(screen.getByRole('alert').textContent).toBe('No se ha podido cargar el ranking. Recarga la página.');
    });

    it('invites anonymous players to log in to appear in it', () => {
        anonymous();
        renderRanking();

        const link = screen.getByRole('link', { name: 'Inicia sesión' });
        expect(link.getAttribute('href')).toBe('/login');
        expect(screen.getByRole('list', { name: 'Podio' })).toBeTruthy();
    });

    it('does not show the invitation with a session', () => {
        renderRanking();

        expect(screen.queryByRole('link', { name: 'Inicia sesión' })).toBeNull();
    });

    it('can be reached with #ranking', () => {
        renderRanking();

        expect(screen.getByRole('region', { name: 'Ranking' }).id).toBe('ranking');
    });

    it('scrolls to itself when the page is opened with #ranking', () => {
        const scrollIntoView = vi.fn();
        Element.prototype.scrollIntoView = scrollIntoView;

        renderRanking(TODAY, '/stats#ranking');

        expect(scrollIntoView).toHaveBeenCalledTimes(1);
        expect(scrollIntoView.mock.contexts[0]).toBe(screen.getByRole('region', { name: 'Ranking' }));
    });

    it('does not scroll when the page is opened without #ranking', () => {
        const scrollIntoView = vi.fn();
        Element.prototype.scrollIntoView = scrollIntoView;

        renderRanking();

        expect(scrollIntoView).not.toHaveBeenCalled();
    });
});
