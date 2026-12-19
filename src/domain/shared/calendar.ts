// A month is written 'YYYY-MM', like the first part of a date key, so two months can be compared as strings: '2026-11' < '2026-12'.
// The names of the months, in order, as they are written inside a sentence.
export const MONTH_NAMES = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
// The month of a date key: '2026-12-17' -> '2026-12'.
export function monthOf(dateKey: string): string {
    return dateKey.slice(0, 7);
}

// Moves a month forwards or backwards: addMonths('2026-01', -1) -> '2025-12'.
export function addMonths(month: string, amount: number): string {
    const [year, monthNumber] = month.split('-').map(Number);
    const date = new Date(Date.UTC(year, monthNumber - 1 + amount, 1));
    return date.toISOString().slice(0, 7);
}

export type CalendarDay = {
    dateKey: string
    day: number
    score: number | null
    isToday: boolean
    isFuture: boolean
};

export type CalendarMonth = {
    // Empty boxes before day 1, so the 1st falls under its weekday (weeks start on Monday).
    blanks: number
    days: CalendarDay[]
};

// The boxes of a month. scores has the score of each date key played.
export function calendarMonth(month: string, scores: Record<string, number>, today: string): CalendarMonth {
    const [year, monthNumber] = month.split('-').map(Number);
    const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
    const firstWeekday = new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay();
    const blanks = (firstWeekday + 6) % 7;

    const days: CalendarDay[] = [];
    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = `${month}-${String(day).padStart(2, '0')}`;
        days.push({
            dateKey,
            day,
            score: scores[dateKey] ?? null,
            isToday: dateKey === today,
            isFuture: dateKey > today,
        });
    }
    return { blanks, days };
}