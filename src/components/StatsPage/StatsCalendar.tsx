import { useState, type CSSProperties } from 'react';
import { addMonths, calendarMonth, monthOf, type CalendarDay } from '../../domain/shared/calendar';
import type { Game } from '../../results/storedResult';
import styles from './StatsPage.module.css';

const MONTH_NAMES = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

// The arrows to change month, drawn like in the prototype.
function Chevron({ direction }: { direction: 'left' | 'right' }) {
    return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" aria-hidden="true" focusable="false">
            <path d={direction === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} />
        </svg>
    );
}

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

// The most points a day can give: the box with this score has the strongest colour.
const MAX_SCORE: Record<Game, number> = { cifras: 10, letras: 18 };

// '2026-12' -> { name: 'diciembre', year: '2026' }
function monthName(month: string) {
    const [year, monthNumber] = month.split('-');
    return { name: MONTH_NAMES[Number(monthNumber) - 1], year };
}

// What a screen reader says for a box: '17 de diciembre: 10 puntos' or '18 de diciembre: sin jugar'.
function dayLabel(day: CalendarDay, month: string) {
    const date = `${day.day} de ${monthName(month).name}`;
    if (day.score === null) return `${date}: sin jugar`;
    return `${date}: ${day.score} ${day.score === 1 ? 'punto' : 'puntos'}`;
}

type Props = {
    game: Game
    scores: Record<string, number>
    today: string
}

// The month with the score of each day. It opens on the month of today.
function StatsCalendar({ game, scores, today }: Props) {
    const [month, setMonth] = useState(() => monthOf(today));
    const { blanks, days } = calendarMonth(month, scores, today);

    // No going past the month of today, nor before the first month played.
    const firstMonth = Object.keys(scores).reduce((first, dateKey) => (monthOf(dateKey) < first ? monthOf(dateKey) : first), monthOf(today));
    const { name, year } = monthName(month);
    return (
        <section aria-label="Historial" className={`${styles.card} ${styles.calendar} ${styles[game]}`}>
            <h3>Historial</h3>
            <div className={styles.monthNav}>
                <button type="button" aria-label="Mes anterior" disabled={month <= firstMonth} onClick={() => setMonth(addMonths(month, -1))}><Chevron direction="left" /></button>
                <p aria-live="polite" className={styles.monthName}>{name} {year}</p>
                <button type="button" aria-label="Mes siguiente" disabled={month >= monthOf(today)} onClick={() => setMonth(addMonths(month, 1))}><Chevron direction="right" /></button>
            </div>
            <ol className={styles.weekdays} aria-hidden="true">
                {WEEKDAYS.map((weekday) => <li key={weekday}>{weekday}</li>)}
            </ol>
            <ol className={styles.days}>
                {Array.from({ length: blanks }, (_, index) => <li key={`blank-${index}`} aria-hidden="true" />)}
                {days.map((day) => (
                    <li
                        key={day.dateKey}
                        aria-label={dayLabel(day, month)}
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