// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import UserMenu from './UserMenu';

function renderMenu() {
    const onLogOut = vi.fn();
    render(
        <MemoryRouter initialEntries={['/']}>
            <UserMenu label="Tu cuenta, mateo" button={<span>mateo</span>} title="mateo" subtitle="Avatar y cuenta" onLogOut={onLogOut} />
            <p>Fuera del menú</p>
            <Routes>
                <Route path="/" element={<p>Portada</p>} />
                <Route path="/account" element={<p>Página de cuenta</p>} />
                <Route path="/stats" element={<p>Página de estadísticas</p>} />
            </Routes>
        </MemoryRouter>,
    );
    return { onLogOut };
}

function menuButton() {
    return screen.getByRole('button', { name: 'Tu cuenta, mateo' });
}

function openMenu() {
    fireEvent.click(menuButton());
    return screen.getByRole('menu', { name: 'Tu cuenta, mateo' });
}

describe('UserMenu', () => {
    afterEach(cleanup);

    it('starts closed', () => {
        renderMenu();

        expect(menuButton().getAttribute('aria-expanded')).toBe('false');
        expect(menuButton().getAttribute('aria-haspopup')).toBe('menu');
        expect(screen.queryByRole('menu')).toBeNull();
    });

    it('opens with a click and says so', () => {
        renderMenu();

        const menu = openMenu();

        expect(menuButton().getAttribute('aria-expanded')).toBe('true');
        expect(menuButton().getAttribute('aria-controls')).toBe(menu.id);
    });

    it('shows the title, the subtitle and the three options', () => {
        renderMenu();
        openMenu();

        expect(screen.getByText('Avatar y cuenta')).toBeTruthy();
        expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual([
            'Mi cuenta',
            'Estadísticas',
            'Cerrar sesión',
        ]);
    });

    it('puts the focus on the first option when it opens', () => {
        renderMenu();
        openMenu();

        expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Mi cuenta' }));
    });

    it('closes when the button is clicked again', () => {
        renderMenu();
        openMenu();

        fireEvent.click(menuButton());

        expect(screen.queryByRole('menu')).toBeNull();
    });

    it('moves between the options with the arrows, Home and End, going round at the ends', () => {
        renderMenu();
        const menu = openMenu();
        const [account, stats, logOut] = screen.getAllByRole('menuitem');

        fireEvent.keyDown(menu, { key: 'ArrowDown' });
        expect(document.activeElement).toBe(stats);

        fireEvent.keyDown(menu, { key: 'ArrowDown' });
        fireEvent.keyDown(menu, { key: 'ArrowDown' });
        expect(document.activeElement).toBe(account);

        fireEvent.keyDown(menu, { key: 'ArrowUp' });
        expect(document.activeElement).toBe(logOut);

        fireEvent.keyDown(menu, { key: 'Home' });
        expect(document.activeElement).toBe(account);

        fireEvent.keyDown(menu, { key: 'End' });
        expect(document.activeElement).toBe(logOut);
    });

    it('closes with Escape and gives the focus back to the button', () => {
        renderMenu();
        const menu = openMenu();

        fireEvent.keyDown(menu, { key: 'Escape' });

        expect(screen.queryByRole('menu')).toBeNull();
        expect(document.activeElement).toBe(menuButton());
    });

    it('closes with a click outside', () => {
        renderMenu();
        openMenu();

        fireEvent.pointerDown(screen.getByText('Fuera del menú'));

        expect(screen.queryByRole('menu')).toBeNull();
    });

    it('stays open with a click inside', () => {
        renderMenu();
        openMenu();

        fireEvent.pointerDown(screen.getByText('Avatar y cuenta'));

        expect(screen.getByRole('menu')).toBeTruthy();
    });

    it('closes when the focus leaves it, for example with Tab', () => {
        renderMenu();
        openMenu();

        fireEvent.blur(screen.getByRole('menuitem', { name: 'Cerrar sesión' }), {
            relatedTarget: document.body,
        });

        expect(screen.queryByRole('menu')).toBeNull();
    });

    // In Safari, pressing an option takes the focus nowhere. If the menu closed then, the click would be lost.
    it('stays open when the focus goes nowhere', () => {
        renderMenu();
        openMenu();

        fireEvent.blur(screen.getByRole('menuitem', { name: 'Mi cuenta' }), { relatedTarget: null });

        expect(screen.getByRole('menu')).toBeTruthy();
    });

    it('has a layer behind the menu on phones that closes it and gives the focus back to the button', () => {
        renderMenu();
        const scrim = openMenu().previousElementSibling as HTMLElement;

        fireEvent.click(scrim);

        expect(screen.queryByRole('menu')).toBeNull();
        expect(document.activeElement).toBe(menuButton());
    });

    it('goes to the account page with "Mi cuenta" and closes', () => {
        renderMenu();
        openMenu();

        fireEvent.click(screen.getByRole('menuitem', { name: 'Mi cuenta' }));

        expect(screen.getByText('Página de cuenta')).toBeTruthy();
        expect(screen.queryByRole('menu')).toBeNull();
    });

    it('goes to the stats page with "Estadísticas" and closes', () => {
        renderMenu();
        openMenu();

        fireEvent.click(screen.getByRole('menuitem', { name: 'Estadísticas' }));

        expect(screen.getByText('Página de estadísticas')).toBeTruthy();
        expect(screen.queryByRole('menu')).toBeNull();
    });

    it('logs out with "Cerrar sesión" and closes', () => {
        const { onLogOut } = renderMenu();
        openMenu();

        fireEvent.click(screen.getByRole('menuitem', { name: 'Cerrar sesión' }));

        expect(onLogOut).toHaveBeenCalledOnce();
        expect(screen.queryByRole('menu')).toBeNull();
    });
});
