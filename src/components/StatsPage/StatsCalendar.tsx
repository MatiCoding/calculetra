import { useState, type CSSProperties } from 'react';
import { addMonths, calendarMonth, monthOf } from '../../domain/shared/calendar';
import { useTranslation } from '../../i18n/context/useTranslation';
import { formatDay, formatMonth, weekdayLetters } from '../../i18n/format';
import type { Game } from '../../results/storedResult';
import Chevron from '../Chevron/Chevron';
import styles from './StatsPage.module.css';

// The most points a day can give: the box with this score has the strongest colour.
const MAX_SCORE: Record<Game, number> = { cifras: 10, letras: 18 };

type Props = {
    game: Game
    scores: Record<string, number>
    today: string
}

// The month with the score of each day. It opens on the month of today.
function StatsCalendar({ game, scores, today }: Props) {
    const { t, language } = useTranslation();
    const [month, setMonth] = useState(() => monthOf(today));
    const { blanks, days } = calendarMonth(month, scores, today);

    // No going past the month of today, nor before the first month played.
    const firstMonth = Object.keys(scores).reduce((first, dateKey) => (monthOf(dateKey) < first ? monthOf(dateKey) : first), monthOf(today));

    // What a screen reader says for a box: '17 de diciembre: 10 puntos' or '18 de diciembre: sin jugar'.
    function dayLabel(dateKey: string, score: number | null) {
        return `${formatDay(language, dateKey)}: ${score === null ? t('calendar.notPlayed') : t('common.points', { count: score })}`;
    }
    return (
        <section aria-label={t('calendar.title')} className={`${styles.card} ${styles.calendar} ${styles[game]}`}>
            <h3>{t('calendar.title')}</h3>
            <div className={styles.monthNav}>
                <button type="button" aria-label={t('calendar.previousMonth')} disabled={month <= firstMonth} onClick={() => setMonth(addMonths(month, -1))}><Chevron direction="left" /></button>
                <p aria-live="polite" className={styles.monthName}>{formatMonth(language, month)}</p>
                <button type="button" aria-label={t('calendar.nextMonth')} disabled={month >= monthOf(today)} onClick={() => setMonth(addMonths(month, 1))}><Chevron direction="right" /></button>
            </div>
            <ol className={styles.weekdays} aria-hidden="true">
                {weekdayLetters(language).map((letter, index) => <li key={index}>{letter}</li>)}
            </ol>
            <ol className={styles.days}>
                {Array.from({ length: blanks }, (_, index) => <li key={`blank-${index}`} aria-hidden="true" />)}
                {days.map((day) => (
                    <li
                        key={day.dateKey}
                        aria-label={dayLabel(day.dateKey, day.score)}
                        aria-current={day.isToday ? 'date' : undefined}
                        data-played={day.score !== null}
                        data-future={day.isFuture}
                        // From 0 (few points) to 1 (the most): the CSS mixes the colour of the game with it.
                        style={day.score === null ? undefined : ({ '--level': day.score / MAX_SCORE[game] } as CSSProperties)}
                    >
                        <span className={styles.dayNumber}>{day.day}</span>
                        <strong>{day.isFuture ? '' : (day.score ?? '·')}</strong>
                    </li>
                ))}
            </ol>
        </section>
    );
}

export default StatsCalendar;