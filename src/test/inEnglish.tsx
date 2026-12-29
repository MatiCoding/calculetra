import type { ReactNode } from 'react';
import { LanguageContext, type LanguageContextValue } from '../i18n/context/LanguageContext';
import { translate } from '../i18n/translate';

const ENGLISH: LanguageContextValue = {
    language: 'en',
    setLanguage: () => {},
    t: (key, values) => translate('en', key, values),
};

// Tests are in Spanish. To see a component in English: render(<InEnglish><Footer /></InEnglish>).
export function InEnglish({ children }: { children: ReactNode }) {
    return <LanguageContext.Provider value={ENGLISH}>{children}</LanguageContext.Provider>;
}
