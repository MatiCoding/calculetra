// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LANGUAGE_KEY, browserLanguage, firstLanguage, saveLanguage } from './firstLanguage';

afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
});

function fakeBrowserLanguage(tag: string) {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue(tag);
}

describe('browserLanguage', () => {
    it.each(['en', 'en-GB', 'en-US', 'EN-us'])('is English for %s', (tag) => {
        expect(browserLanguage(tag)).toBe('en');
    });

    it.each(['es', 'es-ES', 'es-MX'])('is Spanish for %s', (tag) => {
        expect(browserLanguage(tag)).toBe('es');
    });

    it.each(['fr-FR', 'pt', 'eng', ''])('is Spanish for any other language, like "%s"', (tag) => {
        expect(browserLanguage(tag)).toBe('es');
    });
});

describe('firstLanguage', () => {
    it('is the language of the browser on the first visit', () => {
        fakeBrowserLanguage('en-GB');
        expect(firstLanguage()).toBe('en');
    });

    it('does not save the language of the browser', () => {
        fakeBrowserLanguage('en-GB');
        firstLanguage();
        expect(localStorage.getItem(LANGUAGE_KEY)).toBeNull();
    });

    it('is the language the player chose, even if the browser uses another one', () => {
        fakeBrowserLanguage('en-GB');
        saveLanguage('es');
        expect(firstLanguage()).toBe('es');
    });

    it('ignores a saved value that is not a language of the app', () => {
        fakeBrowserLanguage('en-GB');
        localStorage.setItem(LANGUAGE_KEY, 'klingon');
        expect(firstLanguage()).toBe('en');
    });

    it('works when the storage is blocked', () => {
        fakeBrowserLanguage('en-GB');
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('blocked');
        });
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('blocked');
        });
        expect(() => saveLanguage('es')).not.toThrow();
        expect(firstLanguage()).toBe('en');
    });
});
