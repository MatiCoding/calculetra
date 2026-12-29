// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { AuthContextValue } from '../../auth/context/AuthContext';
import type { ProfileContextValue } from '../../profile/context/ProfileContext';
import { fakeUser } from '../../test/fakeUser';
import { fakeProfile } from '../../test/fakeProfile';
import { fakeMatchMedia } from '../../test/fakeMatchMedia';
import Header from './Header';

// Each test changes `auth` and `my` before rendering, so the fake hooks return
// the state that test needs (loading, logged in or out, with or without a profile).
const { auth, my } = vi.hoisted(() => ({
    auth: {} as AuthContextValue,
    my: {} as ProfileContextValue,
}));

vi.mock('../../auth/context/useAuth', () => ({
    useAuth: () => auth,
}));

vi.mock('../../profile/context/useMyProfile', () => ({
    useMyProfile: () => my,
}));

function header(path = '/') {
    return <MemoryRouter initialEntries={[path]}><Header /></MemoryRouter>;
}

function renderHeader(path?: string) {
    return render(header(path));
}

describe('Header', () => {
    beforeEach(() => {
        // A computer. The tests of phones call it again with true.
        fakeMatchMedia(false);
        auth.user = null;
        auth.loading = false;
        auth.signUp = vi.fn();
        auth.logIn = vi.fn();
        auth.logOut = vi.fn().mockResolvedValue(undefined);
        my.profile = null;
        my.failed = false;
        my.setProfile = vi.fn();
    });

    afterEach(cleanup);

    it('links the logo to the home page', () => {
        renderHeader();

        expect(screen.getByRole('link', { name: 'Calculetra, inicio' }).getAttribute('href')).toBe('/');
    });

    it('shows the logo as an image with no text of its own, because the link already has a name', () => {
        renderHeader();

        const link = screen.getByRole('link', { name: 'Calculetra, inicio' });
        const image = link.querySelector('img');
        expect(image).not.toBeNull();
        expect(image?.getAttribute('alt')).toBe('');
    });

    it('shows nothing on the right while the session is loading', () => {
        auth.loading = true;
        renderHeader();

        expect(screen.queryByRole('link', { name: 'Estadísticas' })).toBeNull();
        expect(screen.queryByRole('link', { name: 'Iniciar sesión' })).toBeNull();
        expect(screen.queryByRole('button')).toBeNull();
    });

    it('links to the stats and to the log in page when nobody is logged in', () => {
        renderHeader();

        expect(screen.getByRole('link', { name: 'Estadísticas' }).getAttribute('href')).toBe('/stats');
        expect(screen.getByRole('link', { name: 'Iniciar sesión' }).getAttribute('href')).toBe('/login');
    });

    it('has no user menu when nobody is logged in', () => {
        renderHeader();

        expect(screen.queryByRole('button', { name: /Tu cuenta/ })).toBeNull();
    });

    it('says "Entrar" on phones, where "Iniciar sesión" does not fit', () => {
        fakeMatchMedia(true);
        renderHeader();

        expect(screen.getByRole('link', { name: 'Entrar' }).getAttribute('href')).toBe('/login');
        expect(screen.queryByRole('link', { name: 'Iniciar sesión' })).toBeNull();
    });

    it('has the language menu', () => {
        renderHeader();

        expect(screen.getByRole('button', { name: 'Idioma: Español' })).toBeTruthy();
    });

    it('only shows the logo and the language on the privacy page', () => {
        renderHeader('/privacy');

        expect(screen.getAllByRole('link').map((link) => link.getAttribute('aria-label'))).toEqual(['Calculetra, inicio']);
        expect(screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual(['Idioma: Español']);
    });

    it('shows the language on the privacy page without waiting for the session', () => {
        auth.loading = true;
        renderHeader('/privacy');

        expect(screen.getByRole('button', { name: 'Idioma: Español' })).toBeTruthy();
    });

    describe('when someone is logged in', () => {
        beforeEach(() => {
            auth.user = fakeUser();
            my.profile = fakeProfile({ nickname: 'mateo' });
        });

        it('shows the avatar and the nickname in the button of the user menu, and not the email', () => {
            renderHeader();

            const button = screen.getByRole('button', { name: 'Tu cuenta, mateo' });
            expect(button.textContent).toBe('mateo');
            expect(button.querySelector('img')).toBeTruthy();
            expect(screen.queryByText('ana@example.com')).toBeNull();
        });

        it('hides the avatar from screen readers, because the button already has a name', () => {
            renderHeader();

            expect(screen.queryByRole('img', { name: 'Avatar de mateo' })).toBeNull();
        });

        it('does not show "Iniciar sesión", and keeps the options inside the closed menu', () => {
            renderHeader();

            expect(screen.queryByRole('link', { name: 'Iniciar sesión' })).toBeNull();
            expect(screen.queryByRole('link', { name: 'Estadísticas' })).toBeNull();
            expect(screen.queryByRole('menu')).toBeNull();
        });

        it('opens the menu with links to the account and the stats', () => {
            renderHeader();

            fireEvent.click(screen.getByRole('button', { name: 'Tu cuenta, mateo' }));

            expect(screen.getByRole('menuitem', { name: 'Mi cuenta' }).getAttribute('href')).toBe('/account');
            expect(screen.getByRole('menuitem', { name: 'Estadísticas' }).getAttribute('href')).toBe('/stats');
        });

        it('calls logOut when "Cerrar sesión" is clicked', () => {
            renderHeader();
            fireEvent.click(screen.getByRole('button', { name: 'Tu cuenta, mateo' }));

            fireEvent.click(screen.getByRole('menuitem', { name: 'Cerrar sesión' }));

            expect(auth.logOut).toHaveBeenCalledOnce();
        });

        it('shows nothing on the right while the profile is loading', () => {
            my.profile = null;
            renderHeader();

            expect(screen.queryByText('ana@example.com')).toBeNull();
            expect(screen.queryByRole('button')).toBeNull();
            expect(screen.queryByRole('link', { name: 'Iniciar sesión' })).toBeNull();
        });

        it('shows the new nickname and avatar after the profile is saved', () => {
            const { rerender } = renderHeader();

            my.profile = fakeProfile({ nickname: 'mateo_nuevo' }, { kind: 'text', text: 'MR' });
            rerender(header());

            expect(screen.getByRole('button', { name: 'Tu cuenta, mateo_nuevo' })).toBeTruthy();
            expect(screen.getByText('MR')).toBeTruthy();
            expect(screen.queryByText('mateo')).toBeNull();
        });

        it('has the language menu next to the user menu', () => {
            renderHeader();

            const names = screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'));
            expect(names).toEqual(['Idioma: Español', 'Tu cuenta, mateo']);
        });

        it('only shows the logo and the language on the privacy page', () => {
            renderHeader('/privacy');

            expect(screen.getByRole('link', { name: 'Calculetra, inicio' })).toBeTruthy();
            expect(screen.getAllByRole('button').map((button) => button.getAttribute('aria-label'))).toEqual(['Idioma: Español']);
            expect(screen.queryByText('mateo')).toBeNull();
        });

        describe('and is on the account page', () => {
            it('does not show the user, because the card of the page already does', () => {
                renderHeader('/account');

                expect(screen.queryByRole('button', { name: /Tu cuenta/ })).toBeNull();
                expect(screen.queryByText('mateo')).toBeNull();
            });

            it('shows "Estadísticas" and "Cerrar sesión" instead', () => {
                renderHeader('/account');

                expect(screen.getByRole('link', { name: 'Estadísticas' }).getAttribute('href')).toBe('/stats');
                expect(screen.queryByRole('link', { name: 'Iniciar sesión' })).toBeNull();

                fireEvent.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
                expect(auth.logOut).toHaveBeenCalledOnce();
            });

            it('says "Salir" on phones, where "Cerrar sesión" does not fit', () => {
                fakeMatchMedia(true);
                renderHeader('/account');

                expect(screen.getByRole('button', { name: 'Salir' })).toBeTruthy();
                expect(screen.queryByRole('button', { name: 'Cerrar sesión' })).toBeNull();
            });

            it('does the same in any tab of the page', () => {
                renderHeader('/account?tab=perfil');

                expect(screen.queryByRole('button', { name: /Tu cuenta/ })).toBeNull();
                expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeTruthy();
            });

            it('still lets you log out if the profile cannot be loaded', () => {
                my.profile = null;
                my.failed = true;
                renderHeader('/account');

                expect(screen.queryByText('ana@example.com')).toBeNull();
                expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeTruthy();
            });
        });

        describe('and the profile cannot be loaded', () => {
            beforeEach(() => {
                my.profile = null;
                my.failed = true;
            });

            it('shows the email in the button of the user menu', () => {
                renderHeader();

                const button = screen.getByRole('button', { name: 'Tu cuenta, ana@example.com' });
                expect(button.textContent).toBe('ana@example.com');
            });

            it('still lets you go to the account and log out', () => {
                renderHeader();
                fireEvent.click(screen.getByRole('button', { name: 'Tu cuenta, ana@example.com' }));

                expect(screen.getByRole('menuitem', { name: 'Mi cuenta' }).getAttribute('href')).toBe('/account');

                fireEvent.click(screen.getByRole('menuitem', { name: 'Cerrar sesión' }));
                expect(auth.logOut).toHaveBeenCalledOnce();
            });
        });
    });
});
