import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { firstLanguage, saveLanguage } from '../firstLanguage';
import { translate } from '../translate';
import { LanguageContext, type LanguageContextValue } from './LanguageContext';

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [language, setLanguage] = useState(firstLanguage);

    // Screen readers and the browser's translator read the language from here.
    useEffect(() => {
        document.documentElement.lang = language;
    }, [language]);

    const value = useMemo<LanguageContextValue>(() => ({
        language,
        // Only a language chosen by the player is saved, not the one of the browser.
        setLanguage: (next) => {
            saveLanguage(next);
            setLanguage(next);
        },
        t: (key, values) => translate(language, key, values),
    }), [language]);

    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}