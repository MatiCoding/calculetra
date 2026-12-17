import { describe, expect, it } from 'vitest';
import { bestStreak, currentStreak, dayNumber } from './streak';

describe('dayNumber', () => {
  it('gives numbers 1 apart to two days in a row', () => {
    expect(dayNumber('2026-12-12') - dayNumber('2026-12-11')).toBe(1);
  });

  it('works across the end of a month and of a year', () => {
    expect(dayNumber('2026-12-01') - dayNumber('2026-11-30')).toBe(1);
    expect(dayNumber('2027-01-01') - dayNumber('2026-12-31')).toBe(1);
  });

  it('works on the October time change (25 Oct 2026 has 25 hours in Madrid)', () => {
    expect(dayNumber('2026-10-25') - dayNumber('2026-10-24')).toBe(1);
    expect(dayNumber('2026-10-26') - dayNumber('2026-10-25')).toBe(1);
  });

  it('works on the March time change (29 Mar 2026 has 23 hours in Madrid)', () => {
    expect(dayNumber('2026-03-30') - dayNumber('2026-03-29')).toBe(1);
  });

  it('knows about leap years', () => {
    expect(dayNumber('2028-03-01') - dayNumber('2028-02-28')).toBe(2);
    expect(dayNumber('2027-03-01') - dayNumber('2027-02-28')).toBe(1);
  });

  it('always gives a whole number', () => {
    expect(Number.isInteger(dayNumber('2026-10-25'))).toBe(true);
  });
});

describe('bestStreak', () => {
  it('is 0 with no games', () => {
    expect(bestStreak([])).toBe(0);
  });

  it('is 1 with a single day', () => {
    expect(bestStreak(['2026-12-01'])).toBe(1);
  });

  it('counts days in a row', () => {
    expect(bestStreak(['2026-12-01', '2026-12-02', '2026-12-03'])).toBe(3);
  });

  it('keeps the longest run when there are gaps', () => {
    const keys = ['2026-12-01', '2026-12-02', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-08'];
    expect(bestStreak(keys)).toBe(3);
  });

  it('does not care about the order', () => {
    expect(bestStreak(['2026-12-03', '2026-12-01', '2026-12-02'])).toBe(3);
  });

  it('counts a repeated day only once', () => {
    expect(bestStreak(['2026-12-01', '2026-12-01', '2026-12-02'])).toBe(2);
  });

  it('keeps the run going across the October time change', () => {
    expect(bestStreak(['2026-10-24', '2026-10-25', '2026-10-26'])).toBe(3);
  });

  it('keeps the run going across the end of the year', () => {
    expect(bestStreak(['2026-12-30', '2026-12-31', '2027-01-01'])).toBe(3);
  });
});

describe('currentStreak', () => {
  const today = '2026-12-12';

  it('is 0 with no games', () => {
    expect(currentStreak([], today)).toBe(0);
  });

  it('counts today when it is played', () => {
    expect(currentStreak(['2026-12-10', '2026-12-11', '2026-12-12'], today)).toBe(3);
  });

  it('keeps the run that ended yesterday if today is not played yet', () => {
    expect(currentStreak(['2026-12-10', '2026-12-11'], today)).toBe(2);
  });

  it('is 1 when only today is played', () => {
    expect(currentStreak(['2026-12-12'], today)).toBe(1);
  });

  it('is 0 when neither today nor yesterday is played', () => {
    expect(currentStreak(['2026-12-09', '2026-12-10'], today)).toBe(0);
  });

  it('stops at the first gap', () => {
    const keys = ['2026-12-05', '2026-12-06', '2026-12-07', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12'];
    expect(currentStreak(keys, today)).toBe(4);
  });

  it('can be shorter than the best streak', () => {
    const keys = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-11'];
    expect(currentStreak(keys, today)).toBe(1);
    expect(bestStreak(keys)).toBe(4);
  });

  it('does not care about the order or repeated days', () => {
    expect(currentStreak(['2026-12-12', '2026-12-11', '2026-12-12'], today)).toBe(2);
  });

  it('keeps the run going across the October time change', () => {
    expect(currentStreak(['2026-10-24', '2026-10-25', '2026-10-26'], '2026-10-26')).toBe(3);
  });
});
