import { DEFAULT_LANGUAGE, LANGUAGES, type Language } from './languages';

export const LANGUAGE_KEY = 'calculetra:language';

function isLanguage(value: string | null): value is Language {
    return LANGUAGES.some(({ code }) => code === value);
}

// The language the player chose in another visit, or null.
// localStorage can throw (private mode, blocked storage), and can hold a language that no longer exists.
function readSavedLanguage(): Language | null {
    try {
        const saved = localStorage.getItem(LANGUAGE_KEY);
        return isLanguage(saved) ? saved : null;
    } catch {
        return null;
    }
}

export function saveLanguage(language: Language): void {
    try {
        localStorage.setItem(LANGUAGE_KEY, language);
    } catch {
        // The app changes language anyway, it just does not remember it.
    }
}

// The browser says "en-GB" or "en-US": only the first part matters.
export function browserLanguage(tag: string): Language {
    const code = tag.toLowerCase().split('-')[0];
    return isLanguage(code) ? code : DEFAULT_LANGUAGE;
}

// The language when the app opens: the one the player chose, or the one of the browser.
export function firstLanguage(): Language {
    return readSavedLanguage() ?? browserLanguage(navigator.language);
}