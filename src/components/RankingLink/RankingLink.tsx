import { Link } from 'react-router';
import Chevron from '../Chevron/Chevron';
import styles from './RankingLink.module.css';

// The way to the ranking after a game: the podium is only on the stats page.
function RankingLink() {
    return (
        <Link to="/stats#ranking" className={styles.link}>
            Ver el ranking
            <Chevron direction="right" />
        </Link>
    );
}

export default RankingLink;