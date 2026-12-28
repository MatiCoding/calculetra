// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LANGUAGE_KEY } from '../firstLanguage';
import { LanguageProvider } from './LanguageProvider';
import { useTranslation } from './useTranslation';

// A small component that uses everything the hook gives.
function Example() {
    const { t, language, setLanguage } = useTranslation();
    return (
        <>
            <p>{t('footer.privacy')}</p>
            <p>{t('header.account', { name: 'mateo' })}</p>
            <p>Language: {language}</p>
            <button onClick={() => setLanguage('en')}>English</button>
            <button onClick={() => setLanguage('es')}>Español</button>
        </>
    );
}

function renderExample() {
    return render(
        <LanguageProvider>
            <Example />
        </LanguageProvider>,
    );
}

function fakeBrowserLanguage(tag: string) {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue(tag);
}

beforeEach(() => fakeBrowserLanguage('es-ES'));

afterEach(() => {
    cleanup();
    localStorage.clear();
    document.documentElement.lang = '';
    vi.restoreAllMocks();
});

describe('LanguageProvider', () => {
    it('starts in the language of the browser', () => {
        fakeBrowserLanguage('en-US');
        renderExample();

        expect(screen.getByText('Privacy')).toBeTruthy();
        expect(screen.getByText('Your account, mateo')).toBeTruthy();
        expect(document.documentElement.lang).toBe('en');
    });

    it('changes the texts and the language of the page', () => {
        renderExample();
        expect(screen.getByText('Privacidad')).toBeTruthy();
        expect(document.documentElement.lang).toBe('es');

        fireEvent.click(screen.getByRole('button', { name: 'English' }));

        expect(screen.getByText('Privacy')).toBeTruthy();
        expect(screen.queryByText('Privacidad')).toBeNull();
        expect(screen.getByText('Language: en')).toBeTruthy();
        expect(document.documentElement.lang).toBe('en');
    });

    it('remembers the language in the next visit', () => {
        const { unmount } = renderExample();
        fireEvent.click(screen.getByRole('button', { name: 'English' }));
        expect(localStorage.getItem(LANGUAGE_KEY)).toBe('en');
        unmount();

        renderExample();
        expect(screen.getByText('Privacy')).toBeTruthy();
    });

    it('does not save anything until the player chooses', () => {
        renderExample();
        expect(localStorage.getItem(LANGUAGE_KEY)).toBeNull();
    });
});

describe('useTranslation without a provider', () => {
    it('is in Spanish', () => {
        render(<Example />);
        expect(screen.getByText('Privacidad')).toBeTruthy();
        expect(screen.getByText('Language: es')).toBeTruthy();
    });
});
