import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '../../auth/context/useAuth';
import type { RankingEntry, RankingGame, RankingPeriod } from '../../results/api/ranking';
import { useRanking } from '../../results/useRanking';
import RichText from '../../i18n/RichText';
import { useTranslation } from '../../i18n/context/useTranslation';
import type { TextKey } from '../../i18n/texts/types';
import { addPeriods, FIRST_DAY, firstDayOf, periodLabel, periodOf } from '../../stats/rankingPeriod';
import Avatar from '../Avatar/Avatar';
import Chevron from '../Chevron/Chevron';
import styles from './Ranking.module.css';

const PERIODS: { value: RankingPeriod, name: TextKey }[] = [
    { value: 'month', name: 'ranking.month' },
    { value: 'year', name: 'ranking.year' },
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
    const { t } = useTranslation();

    return (
        <ol aria-label={t('ranking.podium')} className={styles.podium}>
            {entries.map((entry) => (
                <li key={entry.rank} data-rank={entry.rank} data-me={entry.isMe}>
                    <Avatar nickname={entry.nickname} avatar={entry.avatar} size={entry.rank === 1 ? 52 : 44} decorative />
                    <span className={styles.podiumName}>{entry.isMe ? t('ranking.me', { nickname: entry.nickname }) : entry.nickname}</span>
                    <span className={styles.step}>
                        <strong>{entry.rank}</strong>
                        <span>{t('ranking.points', { points: entry.score })}</span>
                    </span>
                </li>
            ))}
        </ol>
    );
}

// One row of the list: position, avatar, nickname and points.
function Row({ entry }: { entry: RankingEntry }) {
    const { t } = useTranslation();

    return (
        <li value={entry.rank} data-me={entry.isMe} className={styles.row}>
            <span className={styles.rank}>{entry.rank}</span>
            <Avatar nickname={entry.nickname} avatar={entry.avatar} size={28} decorative />
            <span className={styles.nickname}>{entry.nickname}</span>
            {entry.isMe && <span className={styles.you}>{t('ranking.you')}</span>}
            <strong className={styles.score}>{entry.score}</strong>
        </li>
    );
}

// The place of the list while there are only 3 players or fewer, so it is not left blank.
function Waiting({ alone }: { alone: boolean }) {
    const { t } = useTranslation();

    return (
        <div className={styles.waiting}>
            <p className={styles.waitingTitle}>{t(alone ? 'ranking.alone' : 'ranking.nobodyElse')}</p>
            <p>{t('ranking.placesText')}</p>
        </div>
    );
}

// What goes under the arrows: the podium and the list, or why there is nothing to show.
function Results({ entries, current, period }: { entries: RankingEntry[], current: boolean, period: RankingPeriod }) {
    const { t } = useTranslation();

    if (entries.length === 0) {
        return (
            <p className={styles.message}>
                {t(!current ? 'ranking.emptyPast' : period === 'month' ? 'ranking.emptyMonth' : 'ranking.emptyYear')}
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
                <ol aria-label={t('ranking.rest')} className={styles.list}>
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
    const { t, language } = useTranslation();
    const { user } = useAuth();
    const { hash } = useLocation();
    const section = useRef<HTMLElement>(null);    
    const [game, setGame] = useState<RankingGame>('cifras');
    const [period, setPeriod] = useState<RankingPeriod>('month');
    // The month 'YYYY-MM' or year 'YYYY' shown. It starts on the one of today.
    const [value, setValue] = useState(() => periodOf('month', today));
    const ranking = useRanking(game, period, firstDayOf(period, value));

    const games: { value: RankingGame, name: string }[] = [
        { value: 'cifras', name: 'Cifras' },
        { value: 'letras', name: 'Letras' },
        { value: 'all', name: t('ranking.both') },
    ];
    const periods = PERIODS.map(({ value, name }) => ({ value, name: t(name) }));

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
            <h3 id="ranking-title">{t('ranking.title')}</h3>
            <Choice label={t('stats.game')} options={games} selected={game} onSelect={setGame} />
            <Choice label={t('ranking.period')} options={periods} selected={period} onSelect={choosePeriod} />
            <div className={styles.nav}>
                <button type="button" aria-label={t(period === 'month' ? 'calendar.previousMonth' : 'calendar.previousYear')} disabled={value <= first} onClick={() => setValue(addPeriods(period, value, -1))}>
                    <Chevron direction="left" />
                </button>
                <p aria-live="polite" className={styles.period}>{periodLabel(language, period, value)}</p>
                <button type="button" aria-label={t(period === 'month' ? 'calendar.nextMonth' : 'calendar.nextYear')} disabled={value >= current} onClick={() => setValue(addPeriods(period, value, 1))}>
                    <Chevron direction="right" />
                </button>
            </div>

            {ranking.status === 'loading' && (
                <ol aria-label={t('ranking.loading')} className={styles.list}>
                    {[1, 2, 3, 4].map((n) => <li key={n} className={styles.skeleton} />)}
                </ol>
            )}
            {ranking.status === 'failed' && (
                <p role="alert" className={styles.message}>{t('ranking.loadFailed')}</p>
            )}
            {ranking.status === 'ready' && <Results entries={ranking.entries} current={value === current} period={period} />}

            {!user && (
                <p className={styles.note}><RichText id="ranking.logIn" nodes={{ link: <Link to="/login">{t('ranking.logInLink')}</Link> }} /></p>
            )}
        </section>
    );
}

export default Ranking;