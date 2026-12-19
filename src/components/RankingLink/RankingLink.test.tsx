// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import RankingLink from './RankingLink';

afterEach(() => {
    cleanup();
});

describe('RankingLink', () => {
    it('goes to the ranking of the stats page', () => {
        render(
            <MemoryRouter>
                <RankingLink />
            </MemoryRouter>,
        );

        const link = screen.getByRole('link', { name: 'Ver el ranking' });
        expect(link.getAttribute('href')).toBe('/stats#ranking');
    });

    it('has the arrow hidden from screen readers', () => {
        render(
            <MemoryRouter>
                <RankingLink />
            </MemoryRouter>,
        );

        const arrow = screen.getByRole('link', { name: 'Ver el ranking' }).querySelector('svg');
        expect(arrow?.getAttribute('aria-hidden')).toBe('true');
    });
});
