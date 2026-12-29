import { describe, expect, it } from 'vitest';
import { addPeriods, FIRST_DAY, firstDayOf, periodLabel, periodOf } from './rankingPeriod';

describe('periodOf', () => {
    it('gives the month of a date key', () => {
        expect(periodOf('month', '2026-12-19')).toBe('2026-12');
    });

    it('gives the year of a date key', () => {
        expect(periodOf('year', '2026-12-19')).toBe('2026');
    });

    it('keeps the first and the last day inside their month', () => {
        expect(periodOf('month', '2026-11-01')).toBe('2026-11');
        expect(periodOf('month', '2026-11-30')).toBe('2026-11');
    });

    it('gives the period of the first challenge', () => {
        expect(periodOf('month', FIRST_DAY)).toBe('2026-10');
        expect(periodOf('year', FIRST_DAY)).toBe('2026');
    });
});

describe('addPeriods', () => {
    it('goes back one month', () => {
        expect(addPeriods('month', '2026-12', -1)).toBe('2026-11');
    });

    it('goes forward one month', () => {
        expect(addPeriods('month', '2026-11', 1)).toBe('2026-12');
    });

    it('goes back to December of the year before', () => {
        expect(addPeriods('month', '2026-01', -1)).toBe('2025-12');
    });

    it('goes forward to January of the next year', () => {
        expect(addPeriods('month', '2026-12', 1)).toBe('2027-01');
    });

    it('goes back and forward one year', () => {
        expect(addPeriods('year', '2026', -1)).toBe('2025');
        expect(addPeriods('year', '2026', 1)).toBe('2027');
    });

    it('does not move with 0', () => {
        expect(addPeriods('month', '2026-12', 0)).toBe('2026-12');
        expect(addPeriods('year', '2026', 0)).toBe('2026');
    });
});

describe('firstDayOf', () => {
    it('gives the first day of a month', () => {
        expect(firstDayOf('month', '2026-11')).toBe('2026-11-01');
    });

    it('gives the first day of a year', () => {
        expect(firstDayOf('year', '2026')).toBe('2026-01-01');
    });

    it('gives a day that is inside the same period', () => {
        expect(periodOf('month', firstDayOf('month', '2026-02'))).toBe('2026-02');
        expect(periodOf('year', firstDayOf('year', '2027'))).toBe('2027');
    });
});

describe('periodLabel', () => {
    it('writes the month in Spanish with its year', () => {
        expect(periodLabel('es', 'month', '2026-12')).toBe('diciembre 2026');
    });

    it('writes January and other months', () => {
        expect(periodLabel('es', 'month', '2027-01')).toBe('enero 2027');
        expect(periodLabel('es', 'month', '2026-10')).toBe('octubre 2026');
    });

    it('writes only the year for a year', () => {
        expect(periodLabel('es', 'year', '2026')).toBe('2026');
    });

    it('is in the language of the app', () => {
        expect(periodLabel('en', 'month', '2026-12')).toBe('December 2026');
        expect(periodLabel('en', 'year', '2026')).toBe('2026');
    });
});
