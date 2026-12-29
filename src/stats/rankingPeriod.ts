import { addMonths, monthOf } from '../domain/shared/calendar';
import { formatMonth } from '../i18n/format';
import type { Language } from '../i18n/languages';
import type { RankingPeriod } from '../results/api/ranking';

// The day of the first challenge: there is no ranking before it.
export const FIRST_DAY = '2026-10-19';

// A period is written like the start of a date key: a month 'YYYY-MM' or a year 'YYYY'.
// So two periods of the same kind can be compared as strings: '2026-11' < '2026-12'.

// The period that holds a date key: ('month', '2026-12-19') -> '2026-12', ('year', '2026-12-19') -> '2026'.
export function periodOf(period: RankingPeriod, dateKey: string): string {
    return period === 'month' ? monthOf(dateKey) : dateKey.slice(0, 4);
}

// Moves a period forwards or backwards: ('month', '2026-01', -1) -> '2025-12', ('year', '2026', -1) -> '2025'.
export function addPeriods(period: RankingPeriod, value: string, amount: number): string {
    return period === 'month' ? addMonths(value, amount) : String(Number(value) + amount);
}

// The first day of a period, to ask the database for it: '2026-11' -> '2026-11-01', '2026' -> '2026-01-01'.
export function firstDayOf(period: RankingPeriod, value: string): string {
    return period === 'month' ? `${value}-01` : `${value}-01-01`;
}

// What the arrows show: '2026-12' -> 'diciembre 2026' or 'December 2026', '2026' -> '2026'.
export function periodLabel(language: Language, period: RankingPeriod, value: string): string {
    return period === 'year' ? value : formatMonth(language, value);
}