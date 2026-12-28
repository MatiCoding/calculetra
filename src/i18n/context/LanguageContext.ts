import { createContext } from 'react';
import { DEFAULT_LANGUAGE, type Language } from '../languages';
import type { TextKey } from '../texts/types';
import { translate, type Values } from '../translate';

export type LanguageContextValue = {
    language: Language;
    setLanguage: (language: Language) => void;
    t: (key: TextKey, values?: Values) => string;
};

// Without a LanguageProvider the app is in Spanish, so the tests can render one component alone.
// Only LanguageProvider and useTranslation use this. Components call useTranslation() instead.
export const LanguageContext = createContext<LanguageContextValue>({
    language: DEFAULT_LANGUAGE,
    setLanguage: () => {},
    t: (key, values) => translate(DEFAULT_LANGUAGE, key, values),
});