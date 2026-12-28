import { useContext } from 'react';
import { LanguageContext, type LanguageContextValue } from './LanguageContext';

// const { t } = useTranslation(); and then t('footer.privacy').
export function useTranslation(): LanguageContextValue {
    return useContext(LanguageContext);
}