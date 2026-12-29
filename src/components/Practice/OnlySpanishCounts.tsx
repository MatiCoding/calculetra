import { useTranslation } from '../../i18n/context/useTranslation';
import styles from './Practice.module.css';

// Under a result of Letras in a language that never counts: tells the player why.
function OnlySpanishCounts() {
    const { t } = useTranslation();
    return <p className={styles.counted}>{t('letras.onlySpanishCounts')}</p>;
}

export default OnlySpanishCounts;