// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../../i18n/context/LanguageProvider';
import { LANGUAGE_KEY } from '../../i18n/firstLanguage';
import LanguageMenu from './LanguageMenu';

function renderMenu() {
    render(
        <LanguageProvider>
            <LanguageMenu />
            <p>Fuera del menú</p>
        </LanguageProvider>,
    );
}

function openMenu(button = 'Idioma: Español', menu = 'Idioma') {
    fireEvent.click(screen.getByRole('button', { name: button }));
    return screen.getByRole('menu', { name: menu });
}

function option(name: string) {
    return screen.getByRole('menuitemradio', { name });
}

describe('LanguageMenu', () => {
    beforeEach(() => {
        vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-ES');
    });

    afterEach(() => {
        cleanup();
        localStorage.clear();
        document.documentElement.lang = '';
        vi.restoreAllMocks();
    });

    it('starts closed, and the button says the current language', () => {
        renderMenu();

        const button = screen.getByRole('button', { name: 'Idioma: Español' });
        expect(button.getAttribute('aria-haspopup')).toBe('menu');
        expect(button.getAttribute('aria-expanded')).toBe('false');
        expect(screen.queryByRole('menu')).toBeNull();
    });

    it('shows every language with its flag, and marks the current one', () => {
        renderMenu();
        openMenu();

        const options = screen.getAllByRole('menuitemradio');
        expect(options.map((item) => item.textContent)).toEqual(['Español', 'English']);
        expect(options.map((item) => item.getAttribute('aria-checked'))).toEqual(['true', 'false']);
        expect(options.map((item) => item.getAttribute('lang'))).toEqual(['es', 'en']);
        expect(options.every((item) => item.querySelector('img') !== null)).toBe(true);
    });

    it('puts the focus on the current language when it opens', () => {
        vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-GB');
        renderMenu();
        openMenu('Language: English', 'Language');

        expect(document.activeElement).toBe(option('English'));
    });

    it('changes the language, remembers it and closes', () => {
        renderMenu();
        openMenu();

        fireEvent.click(option('English'));

        const button = screen.getByRole('button', { name: 'Language: English' });
        expect(screen.queryByRole('menu')).toBeNull();
        expect(document.activeElement).toBe(button);
        expect(document.documentElement.lang).toBe('en');
        expect(localStorage.getItem(LANGUAGE_KEY)).toBe('en');
    });

    it('goes back to Spanish', () => {
        renderMenu();
        openMenu();
        fireEvent.click(option('English'));
        openMenu('Language: English', 'Language');

        fireEvent.click(option('Español'));

        expect(screen.getByRole('button', { name: 'Idioma: Español' })).toBeTruthy();
        expect(document.documentElement.lang).toBe('es');
    });

    it('moves with the arrows and closes with Escape, without changing the language', () => {
        renderMenu();
        const menu = openMenu();

        fireEvent.keyDown(menu, { key: 'ArrowDown' });
        expect(document.activeElement).toBe(option('English'));

        fireEvent.keyDown(menu, { key: 'Escape' });
        expect(screen.queryByRole('menu')).toBeNull();
        expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Idioma: Español' }));
    });

    it('closes with a click outside', () => {
        renderMenu();
        openMenu();

        fireEvent.pointerDown(screen.getByText('Fuera del menú'));

        expect(screen.queryByRole('menu')).toBeNull();
    });
});
