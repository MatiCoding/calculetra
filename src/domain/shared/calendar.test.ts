import { describe, expect, it } from 'vitest';
import { addMonths, calendarMonth, monthOf } from './calendar';

describe('monthOf', () => {
  it('keeps the year and the month of a date key', () => {
    expect(monthOf('2026-12-17')).toBe('2026-12');
    expect(monthOf('2027-01-01')).toBe('2027-01');
  });
});

describe('addMonths', () => {
  it('moves to the next and the previous month', () => {
    expect(addMonths('2026-11', 1)).toBe('2026-12');
    expect(addMonths('2026-11', -1)).toBe('2026-10');
  });

  it('changes the year when it has to', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2026-01', -1)).toBe('2025-12');
  });

  it('can move several months at once', () => {
    expect(addMonths('2026-03', -5)).toBe('2025-10');
    expect(addMonths('2026-03', 12)).toBe('2027-03');
  });

  it('leaves the month as it is with 0', () => {
    expect(addMonths('2026-07', 0)).toBe('2026-07');
  });
});

describe('calendarMonth', () => {
  const today = '2026-12-17';

  it('has one box per day of the month', () => {
    expect(calendarMonth('2026-12', {}, today).days).toHaveLength(31);
    expect(calendarMonth('2026-11', {}, today).days).toHaveLength(30);
    expect(calendarMonth('2026-02', {}, today).days).toHaveLength(28);
    expect(calendarMonth('2028-02', {}, today).days).toHaveLength(29);
  });

  it('numbers the days and builds their date keys with leading zeros', () => {
    const { days } = calendarMonth('2026-12', {}, today);
    expect(days[0]).toMatchObject({ day: 1, dateKey: '2026-12-01' });
    expect(days[30]).toMatchObject({ day: 31, dateKey: '2026-12-31' });
  });

  it('puts the 1st under its weekday, with weeks starting on Monday', () => {
    // 1 Dec 2026 is a Tuesday, 1 Feb 2026 a Sunday, 1 Jun 2026 a Monday
    expect(calendarMonth('2026-12', {}, today).blanks).toBe(1);
    expect(calendarMonth('2026-02', {}, today).blanks).toBe(6);
    expect(calendarMonth('2026-06', {}, today).blanks).toBe(0);
  });

  it('gives the score of the days played and null for the others', () => {
    const scores = { '2026-12-01': 10, '2026-12-03': 0 };
    const { days } = calendarMonth('2026-12', scores, today);
    expect(days[0].score).toBe(10);
    expect(days[1].score).toBeNull();
    expect(days[2].score).toBe(0);
  });

  it('ignores the scores of other months', () => {
    const scores = { '2026-11-01': 7 };
    const { days } = calendarMonth('2026-12', scores, today);
    expect(days.every((day) => day.score === null)).toBe(true);
  });

  it('marks today and the days still to come', () => {
    const { days } = calendarMonth('2026-12', {}, today);
    expect(days[16]).toMatchObject({ day: 17, isToday: true, isFuture: false });
    expect(days[15]).toMatchObject({ isToday: false, isFuture: false });
    expect(days[17]).toMatchObject({ isToday: false, isFuture: true });
  });

  it('has no today and no future in a past month', () => {
    const { days } = calendarMonth('2026-11', {}, today);
    expect(days.some((day) => day.isToday || day.isFuture)).toBe(false);
  });
});
