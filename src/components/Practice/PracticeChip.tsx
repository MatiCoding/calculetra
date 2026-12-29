import { useTranslation } from '../../i18n/context/useTranslation';
import styles from './Practice.module.css';

// Shown on top of a game played after today's result is saved.
function PracticeChip() {
    const { t } = useTranslation();
    return <p className={styles.chip}>{t('game.practiceChip')}</p>;
}

export default PracticeChip;