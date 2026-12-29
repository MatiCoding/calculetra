import { describe, expect, it } from 'vitest';
import { formatDate, formatDay, formatMonth, formatMonthOf, formatNumber, formatOptions, weekdayLetters } from './format';

describe('formatDate', () => {
    it('writes the date in each language', () => {
        expect(formatDate('es', '2026-12-19')).toBe('19 de diciembre de 2026');
        expect(formatDate('en', '2026-12-19')).toBe('19 December 2026');
    });

    it('does not move the day at the start of the year', () => {
        expect(formatDate('es', '2027-01-01')).toBe('1 de enero de 2027');
        expect(formatDate('en', '2027-01-01')).toBe('1 January 2027');
    });
});

describe('formatDay', () => {
    it('writes the day without the year', () => {
        expect(formatDay('es', '2026-12-17')).toBe('17 de diciembre');
        expect(formatDay('en', '2026-12-17')).toBe('17 December');
    });
});

describe('formatMonth', () => {
    it('writes the month and the year', () => {
        expect(formatMonth('es', '2026-12')).toBe('diciembre 2026');
        expect(formatMonth('en', '2026-12')).toBe('December 2026');
    });

    it('does not move the month at the start of the year', () => {
        expect(formatMonth('es', '2027-01')).toBe('enero 2027');
        expect(formatMonth('en', '2027-01')).toBe('January 2027');
    });
});

describe('weekdayLetters', () => {
    it('starts on Monday', () => {
        expect(weekdayLetters('es')).toEqual(['L', 'M', 'X', 'J', 'V', 'S', 'D']);
        expect(weekdayLetters('en')).toEqual(['M', 'T', 'W', 'T', 'F', 'S', 'S']);
    });
});

describe('formatMonthOf', () => {
    // A mid-month date, so the month is the same in every time zone.
    it('writes the month to put it in a sentence', () => {
        const date = new Date('2026-10-15T12:00:00Z');
        expect(formatMonthOf('es', date)).toBe('octubre de 2026');
        expect(formatMonthOf('en', date)).toBe('October 2026');
    });
});

describe('formatNumber', () => {
    it('uses the decimal sign of each language, with one decimal at most', () => {
        expect(formatNumber('es', 6.75)).toBe('6,8');
        expect(formatNumber('en', 6.75)).toBe('6.8');
    });

    it('has no decimals when the number does not need them', () => {
        expect(formatNumber('es', 6)).toBe('6');
        expect(formatNumber('en', 6)).toBe('6');
    });
});

describe('formatOptions', () => {
    it('joins the options with the word of each language', () => {
        expect(formatOptions('es', ['Google', 'GitHub'])).toBe('Google o GitHub');
        expect(formatOptions('en', ['Google', 'GitHub'])).toBe('Google or GitHub');
    });

    it('leaves a single option as it is', () => {
        expect(formatOptions('es', ['Google'])).toBe('Google');
    });
});
