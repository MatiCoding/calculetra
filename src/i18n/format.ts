import { LANGUAGES, type Language } from './languages';

// Dates and numbers, written the way each language does it.

function localeOf(language: Language): string | undefined {
    return LANGUAGES.find(({ code }) => code === language)?.locale;
}

// In UTC, so the day does not move with the time zone of the player.
function writeDate(language: Language, dateKey: string, options: Intl.DateTimeFormatOptions): string {
    return new Intl.DateTimeFormat(localeOf(language), { ...options, timeZone: 'UTC' }).format(new Date(`${dateKey}T00:00:00Z`));
}

// '2026-12-19' -> '19 de diciembre de 2026' or '19 December 2026'.
export function formatDate(language: Language, dateKey: string): string {
    return writeDate(language, dateKey, { day: 'numeric', month: 'long', year: 'numeric' });
}

// '2026-12-19' -> '19 de diciembre' or '19 December'.
export function formatDay(language: Language, dateKey: string): string {
    return writeDate(language, dateKey, { day: 'numeric', month: 'long' });
}

// '2026-12' -> 'diciembre 2026' or 'December 2026'.
export function formatMonth(language: Language, month: string): string {
    return `${writeDate(language, `${month}-01`, { month: 'long' })} ${month.slice(0, 4)}`;
}

// The first letter of each day of the week, from Monday: L M X J V S D or M T W T F S S.
export function weekdayLetters(language: Language): string[] {
    // 7 December 2026 is a Monday.
    return [7, 8, 9, 10, 11, 12, 13].map((day) => writeDate(language, `2026-12-${String(day).padStart(2, '0')}`, { weekday: 'narrow' }));
}

// The month of a moment, to put it in a sentence: 'diciembre de 2026' or 'December 2026'.
export function formatMonthOf(language: Language, date: Date): string {
    return date.toLocaleDateString(localeOf(language), { month: 'long', year: 'numeric' });
}

// With one decimal at most: 6.75 -> '6,8' or '6.8'.
export function formatNumber(language: Language, value: number): string {
    return new Intl.NumberFormat(localeOf(language), { maximumFractionDigits: 1 }).format(value);
}

// ['Google', 'GitHub'] -> 'Google o GitHub' or 'Google or GitHub'.
export function formatOptions(language: Language, options: string[]): string {
    return new Intl.ListFormat(localeOf(language), { type: 'disjunction' }).format(options);
}
