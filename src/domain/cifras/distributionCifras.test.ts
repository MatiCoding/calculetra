import { describe, expect, it } from 'vitest';
import { cifrasDistribution, cifrasGroup } from './distributionCifras';

describe('cifrasGroup', () => {
  it('is exact when the best number is the target', () => {
    expect(cifrasGroup(523, 523)).toBe('exact');
  });

  it('is within5 up to 5 away, above or below', () => {
    expect(cifrasGroup(523, 528)).toBe('within5');
    expect(cifrasGroup(523, 518)).toBe('within5');
  });

  it('is within10 from 6 to 10 away', () => {
    expect(cifrasGroup(523, 529)).toBe('within10');
    expect(cifrasGroup(523, 513)).toBe('within10');
  });

  it('is far from 11 away', () => {
    expect(cifrasGroup(523, 534)).toBe('far');
    expect(cifrasGroup(523, 100)).toBe('far');
  });
});

describe('cifrasDistribution', () => {
  it('has the four bars at 0 with no games', () => {
    expect(cifrasDistribution([])).toEqual([
      { key: 'exact', count: 0 },
      { key: 'within5', count: 0 },
      { key: 'within10', count: 0 },
      { key: 'far', count: 0 },
    ]);
  });

  it('counts each game in its group', () => {
    const results = [
      { target: 500, best: 500 },
      { target: 500, best: 500 },
      { target: 500, best: 503 },
      { target: 500, best: 900 },
    ];
    expect(cifrasDistribution(results)).toEqual([
      { key: 'exact', count: 2 },
      { key: 'within5', count: 1 },
      { key: 'within10', count: 0 },
      { key: 'far', count: 1 },
    ]);
  });

  it('ignores the hints: only the target and the best number matter', () => {
    const results = [{ target: 500, best: 500, hintsUsed: 3 }];
    expect(cifrasDistribution(results)[0]).toEqual({ key: 'exact', count: 1 });
  });
});
