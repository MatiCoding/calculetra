import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../../auth/context/useAuth';
import type { RankingEntry, RankingGame, RankingPeriod } from '../../results/api/ranking';
import { useRanking } from '../../results/useRanking';
import { addPeriods, FIRST_DAY, firstDayOf, periodLabel, periodOf } from '../../stats/rankingPeriod';
import Avatar from '../Avatar/Avatar';
import Chevron from '../Chevron/Chevron';
import styles from './Ranking.module.css';

const GAMES: { value: RankingGame, name: string }[] = [
    { value: 'cifras', name: 'Cifras' },
    { value: 'letras', name: 'Letras' },
    { value: 'all', name: 'Ambos' },
];

const PERIODS: { value: RankingPeriod, name: string }[] = [
    { value: 'month', name: 'Mes' },
    { value: 'year', name: 'Año' },
];

// A row of buttons where one is chosen, like Cifras / Letras / Ambos.
function Choice<T extends string>({ label, options, selected, onSelect }: {
    label: string
    options: { value: T, name: string }[]
    selected: T
    onSelect: (value: T) => void
}) {
    return (
        <div role="group" aria-label={label} className={styles.choice}>
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    aria-pressed={option.value === selected}
                    onClick={() => onSelect(option.value)}
                >
                    {option.name}
                </button>
            ))}
        </div>
    );
}

// The top 3. They are in order in the page (1, 2, 3); the CSS puts the 1st in the middle.
function Podium({ entries }: { entries: RankingEntry[] }) {
    return (
        <ol aria-label="Podio" className={styles.podium}>
            {entries.map((entry) => (
                <li key={entry.rank} data-rank={entry.rank} data-me={entry.isMe}>
                    <Avatar nickname={entry.nickname} avatar={entry.avatar} size={entry.rank === 1 ? 52 : 44} decorative />
                    <span className={styles.podiumName}>{entry.nickname}{entry.isMe && ' (tú)'}</span>
                    <span className={styles.step}>
                        <strong>{entry.rank}</strong>
                        <span>{entry.score} pts</span>
                    </span>
                </li>
            ))}
        </ol>
    );
}

// One row of the list: position, avatar, nickname and points.
function Row({ entry }: { entry: RankingEntry }) {
    return (
        <li value={entry.rank} data-me={entry.isMe} className={styles.row}>
            <span className={styles.rank}>{entry.rank}</span>
            <Avatar nickname={entry.nickname} avatar={entry.avatar} size={28} decorative />
            <span className={styles.nickname}>{entry.nickname}</span>
            {entry.isMe && <span className={styles.you}>Tú</span>}
            <strong className={styles.score}>{entry.score}</strong>
        </li>
    );
}

// The place of the list while there are only 3 players or fewer, so it is not left blank.
function Waiting({ alone }: { alone: boolean }) {
    return (
        <div className={styles.waiting}>
            <p className={styles.waitingTitle}>{alone ? 'Todavía no hay nadie más, ¡estás solo!' : 'Todavía no hay nadie más.'}</p>
            <p>Aquí saldrán los jugadores del 4.º al 10.º puesto.</p>
        </div>
    );
}

// What goes under the arrows: the podium and the list, or why there is nothing to show.
function Results({ entries, current, period }: { entries: RankingEntry[], current: boolean, period: RankingPeriod }) {
    if (entries.length === 0) {
        return (
            <p className={styles.message}>
                {current
                    ? `Todavía no ha jugado nadie ${period === 'month' ? 'este mes' : 'este año'}. ¡Puedes ser el primero!`
                    : 'Nadie jugó en esas fechas.'}
            </p>
        );
    }
    const podium = entries.filter((entry) => entry.rank <= 3);
    const top = entries.filter((entry) => entry.rank > 3 && entry.rank <= 10);
    // The row of the player when they are not in the top 10.
    const me = entries.find((entry) => entry.isMe && entry.rank > 10);
    return (
        <>
            <Podium entries={podium} />
            {top.length > 0 || me ? (
                <ol aria-label="Resto del ranking" className={styles.list}>
                    {top.map((entry) => <Row key={entry.rank} entry={entry} />)}
                    {me && <li aria-hidden="true" className={styles.gap}>···</li>}
                    {me && <Row entry={me} />}
                </ol>
            ) : (
                <Waiting alone={entries.length === 1 && entries[0].isMe} />
            )}
        </>
    );
}

// The ranking of the players by total points in a month or a year, for one game or both.
function Ranking({ today }: { today: string }) {
    const { user } = useAuth();
    const { hash } = useLocation();
    const section = useRef<HTMLElement>(null);    
    const [game, setGame] = useState<RankingGame>('cifras');
    const [period, setPeriod] = useState<RankingPeriod>('month');
    // The month 'YYYY-MM' or year 'YYYY' shown. It starts on the one of today.
    const [value, setValue] = useState(() => periodOf('month', today));
    const ranking = useRanking(game, period, firstDayOf(period, value));

    const current = periodOf(period, today);
    const first = periodOf(period, FIRST_DAY);

    useEffect(() => {
        if (hash === '#ranking') section.current?.scrollIntoView?.({ block: 'start' });
    }, [hash]);    

    function choosePeriod(next: RankingPeriod) {
        setPeriod(next);
        setValue(periodOf(next, today));
    }

    return (
        <section ref={section} id="ranking" aria-labelledby="ranking-title" data-game={game} className={styles.ranking}>
            <h3 id="ranking-title">Ranking</h3>
            <Choice label="Juego" options={GAMES} selected={game} onSelect={setGame} />
            <Choice label="Periodo" options={PERIODS} selected={period} onSelect={choosePeriod} />
            <div className={styles.nav}>
                <button type="button" aria-label={period === 'month' ? 'Mes anterior' : 'Año anterior'} disabled={value <= first} onClick={() => setValue(addPeriods(period, value, -1))}>
                    <Chevron direction="left" />
                </button>
                <p aria-live="polite" className={styles.period}>{periodLabel(period, value)}</p>
                <button type="button" aria-label={period === 'month' ? 'Mes siguiente' : 'Año siguiente'} disabled={value >= current} onClick={() => setValue(addPeriods(period, value, 1))}>
                    <Chevron direction="right" />
                </button>
            </div>

            {ranking.status === 'loading' && (
                <ol aria-label="Cargando el ranking" className={styles.list}>
                    {[1, 2, 3, 4].map((n) => <li key={n} className={styles.skeleton} />)}
                </ol>
            )}
            {ranking.status === 'failed' && (
                <p role="alert" className={styles.message}>No se ha podido cargar el ranking. Recarga la página.</p>
            )}
            {ranking.status === 'ready' && <Results entries={ranking.entries} current={value === current} period={period} />}

            {!user && (
                <p className={styles.note}><Link to="/login">Inicia sesión</Link> para salir en el ranking.</p>
            )}
        </section>
    );
}

export default Ranking;