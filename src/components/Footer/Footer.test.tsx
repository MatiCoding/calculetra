// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { fakeDialog } from '../../test/fakeDialog';
import { APP_VERSION } from '../../config/version';
import Footer from './Footer';

function renderFooter() {
    render(
        <MemoryRouter>
            <Footer />
        </MemoryRouter>,
    );
}

describe('Footer', () => {
    beforeAll(fakeDialog);

    afterEach(cleanup);

    it('shows the logo symbol', () => {
        renderFooter();

        expect(screen.getByRole('img', { name: 'Calculetra' })).toBeTruthy();
    });

    it('shows the version of the app with a "v" in front', () => {
        renderFooter();

        expect(screen.getByRole('button', { name: `v${APP_VERSION}` })).toBeTruthy();
    });

    it('takes the version from package.json, like "0.9.0"', () => {
        expect(APP_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    });

    it('does not show the news of the version until you ask', () => {
        renderFooter();

        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('opens the news of the version when you click it', () => {
        renderFooter();

        fireEvent.click(screen.getByRole('button', { name: `v${APP_VERSION}` }));

        expect(screen.getByRole('dialog', { name: `Novedades de la v${APP_VERSION}` })).toBeTruthy();
    });

    it('closes the news with "Cerrar"', () => {
        renderFooter();
        fireEvent.click(screen.getByRole('button', { name: `v${APP_VERSION}` }));

        fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));

        expect(screen.queryByRole('dialog')).toBeNull();
    });

    it('links to the privacy policy', () => {
        renderFooter();

        const link = screen.getByRole('link', { name: 'Privacidad' });
        expect(link.getAttribute('href')).toBe('/privacy');
    });

    it('links to the GitHub repository in a new tab, safely', () => {
        renderFooter();

        const link = screen.getByRole('link', { name: 'GitHub' });
        expect(link.getAttribute('href')).toBe('https://github.com/MatiCoding/calculetra');
        expect(link.getAttribute('target')).toBe('_blank');
        expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    });
});
