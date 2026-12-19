import { useState } from 'react';
import { Link } from 'react-router';
import type { Game } from '../../results/storedResult';
import { useAccountHistory } from '../../results/useAccountHistory';
import { gameStats, type GameStats } from '../../stats/gameStats';
import { distributionOf } from '../../stats/distribution';
import ScoreChart from './ScoreChart';
import StatsCalendar from './StatsCalendar';
import Flame from '../Flame/Flame';
import LoadingScreen from '../LoadingScreen/LoadingScreen';
import Ranking from '../Ranking/Ranking';
import styles from './StatsPage.module.css';

const GAME_NAMES: Record<Game, string> = { cifras: 'Cifras', letras: 'Letras' };

const formatAverage = (average: number | null) =>
    average === null ? '–' : average.toLocaleString('es-ES', { maximumFractionDigits: 1 });

// The big band with the current streak, its flame and the best streak.
function StreakBand({ game, stats }: { game: Game, stats: GameStats }) {
    return (
        <section aria-label="Racha" className={`${styles.band} ${styles[game]}`}>
            <div>
                <p className={styles.bandLabel}>Racha actual</p>
                <p className={styles.streak}>
                    <Flame game={game} lit={stats.currentStreak > 0} />
                    <span>{stats.currentStreak}</span>
                </p>
                <p className={styles.bandLabel}>{stats.currentStreak === 1 ? 'día seguido' : 'días seguidos'}</p>
            </div>
            <p className={styles.best}>
                <span>Mejor</span>
                <strong>{stats.bestStreak}</strong>
            </p>
        </section>
    );
}

// Games played, total points and average, in one row. The CSS puts each number above its name.
function Numbers({ stats }: { stats: GameStats }) {
    return (
        <dl className={styles.numbers}>
            <div>
                <dt>jugadas</dt>
                <dd>{stats.played}</dd>
            </div>
            <div>
                <dt>puntos</dt>
                <dd>{stats.total}</dd>
            </div>
            <div>
                <dt>de media</dt>
                <dd>{formatAverage(stats.average)}</dd>
            </div>
        </dl>
    );
}

// A player with no games of this game yet.
function NoGames({ game }: { game: Game }) {
    return (
        <section className={styles.empty}>
            <h3>Aún no has jugado a {GAME_NAMES[game]}</h3>
            <p>Juega el reto de hoy y aquí empezarán tus rachas y tu historial.</p>
            <Link to={`/${game}`} className={styles.primary}>Jugar el reto de hoy</Link>
        </section>
    );
}

function GameTabs({ selected, onSelect }: { selected: Game, onSelect: (game: Game) => void }) {
    return (
        <div role="tablist" aria-label="Juego" className={styles.tabs}>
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
    const account = useAccountHistory();
    const [game, setGame] = useState<Game>('cifras');

    if (account.status === 'loading') return <LoadingScreen />;

    if (account.status === 'anonymous') {
        return (
            <div className={styles.stats}>
                <h2>Tus estadísticas</h2>
                <section className={styles.empty}>
                    <h3>Inicia sesión para ver tus estadísticas</h3>
                    <p>Con una cuenta guardamos tu resultado de cada día y verás tus rachas, tu media y tu historial.</p>
                    <Link to="/login" className={styles.primary}>Iniciar sesión</Link>
                    <Link to="/signup" className={styles.secondary}>Crear cuenta</Link>
                </section>
                <Ranking today={today} />
            </div>
        );
    }

    if (account.status === 'failed') {
        return (
            <div className={styles.stats}>
                <h2>Tus estadísticas</h2>
                <p role="alert" className={styles.empty}>No se han podido cargar tus estadísticas. Recarga la página.</p>
                <Ranking today={today} />
            </div>
        );
    }

        const stats = gameStats(account.history[game], today);

    return (
        <div className={styles.stats}>
            <h2>Tus estadísticas</h2>
            <GameTabs selected={game} onSelect={setGame} />
            <div role="tabpanel" id={`panel-${game}`} aria-labelledby={`tab-${game}`} className={`${styles.panel} ${styles[game]}`}>
                {stats.played === 0 ? (
                    <NoGames game={game} />
                ) : (
                    <>
                        <StreakBand game={game} stats={stats} />
                        <Numbers stats={stats} />
                        <StatsCalendar key={game} game={game} scores={stats.scores} today={today} />
                        <ScoreChart bars={distributionOf(game, account.history)} />                        
                    </>
                )}
            </div>
            <Ranking today={today} />
        </div>
    );
}

export default StatsPage;