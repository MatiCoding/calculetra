import { useState } from 'react';
import { Link } from 'react-router';
import type { Game } from '../../results/storedResult';
import { useAccountHistory } from '../../results/useAccountHistory';
import { gameStats, type GameStats } from '../../stats/gameStats';
import { distributionOf } from '../../stats/distribution';
import { useTranslation } from '../../i18n/context/useTranslation';
import { formatNumber } from '../../i18n/format';
import ScoreChart from './ScoreChart';
import StatsCalendar from './StatsCalendar';
import Flame from '../Flame/Flame';
import LoadingScreen from '../LoadingScreen/LoadingScreen';
import Ranking from '../Ranking/Ranking';
import styles from './StatsPage.module.css';

const GAME_NAMES: Record<Game, string> = { cifras: 'Cifras', letras: 'Letras' };

// The big band with the current streak, its flame and the best streak.
function StreakBand({ game, stats }: { game: Game, stats: GameStats }) {
    const { t } = useTranslation();

    return (
        <section aria-label={t('stats.streak')} className={`${styles.band} ${styles[game]}`}>
            <div>
                <p className={styles.bandLabel}>{t('stats.currentStreak')}</p>
                <p className={styles.streak}>
                    <Flame game={game} lit={stats.currentStreak > 0} />
                    <span>{stats.currentStreak}</span>
                </p>
                <p className={styles.bandLabel}>{t('stats.days', { count: stats.currentStreak })}</p>
            </div>
            <p className={styles.best}>
                <span>{t('stats.bestStreak')}</span>
                <strong>{stats.bestStreak}</strong>
            </p>
        </section>
    );
}

// Games played, total points and average, in one row. The CSS puts each number above its name.
function Numbers({ stats }: { stats: GameStats }) {
    const { t, language } = useTranslation();

    return (
        <dl className={styles.numbers}>
            <div>
                <dt>{t('stats.played')}</dt>
                <dd>{stats.played}</dd>
            </div>
            <div>
                <dt>{t('stats.points')}</dt>
                <dd>{stats.total}</dd>
            </div>
            <div>
                <dt>{t('stats.average')}</dt>
                <dd>{stats.average === null ? '–' : formatNumber(language, stats.average)}</dd>
            </div>
        </dl>
    );
}

// A player with no games of this game yet.
function NoGames({ game }: { game: Game }) {
    const { t } = useTranslation();

    return (
        <section className={styles.empty}>
            <h3>{t('stats.noGames', { game: GAME_NAMES[game] })}</h3>
            <p>{t('stats.noGamesText')}</p>
            <Link to={`/${game}`} className={styles.primary}>{t('stats.play')}</Link>
        </section>
    );
}

function GameTabs({ selected, onSelect }: { selected: Game, onSelect: (game: Game) => void }) {
    const { t } = useTranslation();

    return (
        <div role="tablist" aria-label={t('stats.game')} className={styles.tabs}>
            {(['cifras', 'letras'] as const).map((game) => (
                <button
                    key={game}
                    type="button"
                    role="tab"
                    id={`tab-${game}`}
                    aria-selected={game === selected}
                    aria-controls={`panel-${game}`}
                    className={styles[game]}
                    onClick={() => onSelect(game)}
                >
                    {GAME_NAMES[game]}
                </button>
            ))}
        </div>
    );
}

function StatsPage({ today }: { today: string }) {
    const { t, language } = useTranslation();
    const account = useAccountHistory();
    const [game, setGame] = useState<Game>('cifras');

    if (account.status === 'loading') return <LoadingScreen />;

    if (account.status === 'anonymous') {
        return (
            <div className={styles.stats}>
                <h2>{t('stats.title')}</h2>
                <section className={styles.empty}>
                    <h3>{t('stats.logInTitle')}</h3>
                    <p>{t('stats.logInText')}</p>
                    <Link to="/login" className={styles.primary}>{t('auth.logIn')}</Link>
                    <Link to="/signup" className={styles.secondary}>{t('auth.signUp')}</Link>
                </section>
                <Ranking today={today} />
            </div>
        );
    }

    if (account.status === 'failed') {
        return (
            <div className={styles.stats}>
                <h2>{t('stats.title')}</h2>
                <p role="alert" className={styles.empty}>{t('stats.loadFailed')}</p>
                <Ranking today={today} />
            </div>
        );
    }

        const stats = gameStats(account.history[game], today);

    return (
        <div className={styles.stats}>
            <h2>{t('stats.title')}</h2>
            <GameTabs selected={game} onSelect={setGame} />
            <div role="tabpanel" id={`panel-${game}`} aria-labelledby={`tab-${game}`} className={`${styles.panel} ${styles[game]}`}>
                {stats.played === 0 ? (
                    <NoGames game={game} />
                ) : (
                    <>
                        <StreakBand game={game} stats={stats} />
                        <Numbers stats={stats} />
                        <StatsCalendar key={game} game={game} scores={stats.scores} today={today} />
                        <ScoreChart bars={distributionOf(language, game, account.history)} />                        
                    </>
                )}
            </div>
            <Ranking today={today} />
        </div>
    );
}

export default StatsPage;