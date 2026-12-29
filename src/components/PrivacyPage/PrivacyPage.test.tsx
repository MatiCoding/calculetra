// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import PrivacyPage from './PrivacyPage';

function renderPrivacyPage() {
    render(
        <MemoryRouter>
            <PrivacyPage />
        </MemoryRouter>,
    );
}

describe('PrivacyPage', () => {
    afterEach(cleanup);

    it('shows the title', () => {
        renderPrivacyPage();

        expect(screen.getByRole('heading', { level: 1, name: 'Política de privacidad' })).toBeTruthy();
    });

    it('says which data is stored', () => {
        renderPrivacyPage();

        expect(screen.getAllByText(/correo/i).length).toBeGreaterThan(0);
        expect(screen.getAllByText(/Google/).length).toBeGreaterThan(0);
        expect(screen.getAllByText(/GitHub/).length).toBeGreaterThan(0);
    });

    it('says that the daily results are saved', () => {
        renderPrivacyPage();

        expect(screen.getByText(/primer resultado de cada día/)).toBeTruthy();
        expect(screen.getByText(/Si juegas sin cuenta/).textContent).toMatch(/navegador/);
    });

    it('says that the language is saved, in the browser and in the account', () => {
        renderPrivacyPage();

        const paragraph = screen.getByText(/el idioma que eliges/);
        expect(paragraph.textContent).toMatch(/navegador/);
        expect(paragraph.textContent).toMatch(/Con cuenta/);
        expect(paragraph.textContent).toMatch(/correos/);
    });

    it('says what the ranking shows to everyone', () => {
        renderPrivacyPage();

        const paragraph = screen.getByText(/En el ranking salen/);
        expect(paragraph.textContent).toMatch(/nickname/);
        expect(paragraph.textContent).toMatch(/avatar/);
        expect(paragraph.textContent).toMatch(/cualquiera, también sin cuenta/);
        expect(paragraph.textContent).toMatch(/Nunca se ven tu correo/);
    });

    it('says that only the player sees the detail of their games', () => {
        renderPrivacyPage();

        expect(screen.getByText(/primer resultado de cada día/).textContent).toMatch(/solo puedes verlo tú/);
    });

    it('shows the date of the last change', () => {
        renderPrivacyPage();

        expect(screen.getByText('Última actualización: 29 de diciembre de 2026.')).toBeTruthy();
    });

    it('says that deleting the account deletes the results too', () => {
        renderPrivacyPage();

        expect(screen.getByText(/también tus resultados/)).toBeTruthy();
    });

    it('names who processes the data', () => {
        renderPrivacyPage();

        expect(screen.getAllByText(/Supabase/).length).toBeGreaterThan(0);
        expect(screen.getAllByText(/Cloudflare/).length).toBeGreaterThan(0);
    });

    it('links to the account page to delete the account', () => {
        renderPrivacyPage();

        const link = screen.getByRole('link', { name: /Mi cuenta/ });
        expect(link.getAttribute('href')).toBe('/account');
    });

    it('shows a contact email', () => {
        renderPrivacyPage();

        const link = screen.getByRole('link', { name: 'calculetra.game@gmail.com' });
        expect(link.getAttribute('href')).toBe('mailto:calculetra.game@gmail.com');
    });
});
