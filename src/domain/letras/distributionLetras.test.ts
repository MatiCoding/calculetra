import { describe, expect, it } from 'vitest';
import { letrasDistribution, letrasGroup } from './distributionLetras';

describe('letrasGroup', () => {
  it('is 18 for a valid word with all nine letters', () => {
    expect(letrasGroup('CAMIONETA', true)).toBe('18');
  });

  it('is 7-8 for a valid word of 7 or 8 letters', () => {
    expect(letrasGroup('CAMIONES', true)).toBe('7-8');
    expect(letrasGroup('CAMIONE', true)).toBe('7-8');
  });

  it('is 5-6 for a valid word of 5 or 6 letters', () => {
    expect(letrasGroup('CAMION', true)).toBe('5-6');
    expect(letrasGroup('CAMIO', true)).toBe('5-6');
  });

  it('is 1-4 for a valid word of 1 to 4 letters', () => {
    expect(letrasGroup('CAMA', true)).toBe('1-4');
    expect(letrasGroup('A', true)).toBe('1-4');
  });

  it('is 0 for a word that is not valid, however long', () => {
    expect(letrasGroup('CAMIONETA', false)).toBe('0');
    expect(letrasGroup('XYZ', false)).toBe('0');
  });
});

describe('letrasDistribution', () => {
  it('has the five bars at 0 with no games', () => {
    expect(letrasDistribution([])).toEqual([
      { key: '18', count: 0 },
      { key: '7-8', count: 0 },
      { key: '5-6', count: 0 },
      { key: '1-4', count: 0 },
      { key: '0', count: 0 },
    ]);
  });

  it('counts each game in its group', () => {
    const results = [
      { word: 'CAMIONETA', isValid: true },
      { word: 'CAMION', isValid: true },
      { word: 'MONTE', isValid: true },
      { word: 'NADA', isValid: false },
    ];
    expect(letrasDistribution(results).map((bar) => bar.count)).toEqual([1, 0, 2, 0, 1]);
  });

  it('ignores the hints: only the word matters', () => {
    const results = [{ word: 'CAMIONETA', isValid: true, hintsUsed: 3 }];
    expect(letrasDistribution(results)[0]).toEqual({ key: '18', count: 1 });
  });
});
