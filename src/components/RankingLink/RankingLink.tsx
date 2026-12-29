import { Link } from 'react-router';
import { useTranslation } from '../../i18n/context/useTranslation';
import Chevron from '../Chevron/Chevron';
import styles from './RankingLink.module.css';

// The way to the ranking after a game: the podium is only on the stats page.
function RankingLink() {
    const { t } = useTranslation();

    return (
        <Link to="/stats#ranking" className={styles.link}>
            {t('game.ranking')}
            <Chevron direction="right" />
        </Link>
    );
}

export default RankingLink;