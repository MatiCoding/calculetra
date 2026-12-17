import { describe, expect, it } from 'vitest';
import { countByGroup, getTotals } from './stats';

describe('getTotals', () => {
  it('has no average with no games', () => {
    expect(getTotals([])).toEqual({ played: 0, total: 0, average: null });
  });

  it('counts the games and adds up the points', () => {
    const totals = getTotals([10, 7, 0, 5]);
    expect(totals.played).toBe(4);
    expect(totals.total).toBe(22);
  });

  it('gives the average without rounding it', () => {
    expect(getTotals([10, 7, 5]).average).toBeCloseTo(7.333, 3);
  });

  it('counts games with 0 points in the average', () => {
    expect(getTotals([10, 0]).average).toBe(5);
  });
});

describe('countByGroup', () => {
  const groups = ['small', 'big'] as const;
  const sizeOf = (n: number) => (n < 10 ? 'small' : 'big');

  it('keeps every group, in order, even with no items', () => {
    expect(countByGroup([], groups, sizeOf)).toEqual([
      { key: 'small', count: 0 },
      { key: 'big', count: 0 },
    ]);
  });

  it('counts the items of each group', () => {
    expect(countByGroup([1, 20, 3, 4], groups, sizeOf)).toEqual([
      { key: 'small', count: 3 },
      { key: 'big', count: 1 },
    ]);
  });

  it('follows the order of the groups, not of the items', () => {
    expect(countByGroup([20, 1], groups, sizeOf).map((bar) => bar.key)).toEqual(['small', 'big']);
  });
});
