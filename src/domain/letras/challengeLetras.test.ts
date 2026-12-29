import { describe, expect, it } from 'vitest';
import { LETTER_BAGS, generateLetters, getDailyLetters, pickWeighted } from './challengeLetras';
import { createRandom } from '../shared/random';
import { LANGUAGES, type Language } from '../../i18n/languages';

const CODES = LANGUAGES.map(({ code }) => code);

function countVowels(letters: Array<string>, language: Language = 'es'): number {
  return letters.filter((letter) => letter in LETTER_BAGS[language].vowels).length;
}

describe.each(CODES)('letter bags of %s', (language) => {
  const { vowels, consonants } = LETTER_BAGS[language];

  it('has exactly the five vowels in the vowel bag', () => {
    expect(Object.keys(vowels).sort()).toEqual(['A', 'E', 'I', 'O', 'U']);
  });

  it('has no vowels in the consonant bag', () => {
    for (const vowel of Object.keys(vowels)) {
      expect(consonants).not.toHaveProperty(vowel);
    }
  });

  it('only has positive whole weights', () => {
    for (const weight of [...Object.values(vowels), ...Object.values(consonants)]) {
      expect(Number.isInteger(weight)).toBe(true);
      expect(weight).toBeGreaterThan(0);
    }
  });
});

describe('letters of each language', () => {
  it('has the Ñ only in Spanish', () => {
    expect(LETTER_BAGS.es.consonants).toHaveProperty('Ñ');
    expect(LETTER_BAGS.en.consonants).not.toHaveProperty('Ñ');
  });

  it('has the K and the W only in English', () => {
    for (const letter of ['K', 'W']) {
      expect(LETTER_BAGS.en.consonants).toHaveProperty(letter);
      expect(LETTER_BAGS.es.consonants).not.toHaveProperty(letter);
    }
  });

  it('has the 26 letters of the alphabet in English', () => {
    const { vowels, consonants } = LETTER_BAGS.en;
    expect([...Object.keys(vowels), ...Object.keys(consonants)].sort().join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  });
});

describe('pickWeighted', () => {
  const bag = { A: 1, B: 2, C: 1 }; // total 4: A [0, 1), B [1, 3), C [3, 4)

  it('picks the first letter when random gives 0', () => {
    expect(pickWeighted(bag, () => 0)).toBe('A');
  });

  it('picks the last letter when random gives almost 1', () => {
    expect(pickWeighted(bag, () => 0.9999)).toBe('C');
  });

  it('gives each letter a share as big as its weight', () => {
    expect(pickWeighted(bag, () => 0.24)).toBe('A'); // 0.96
    expect(pickWeighted(bag, () => 0.25)).toBe('B'); // 1
    expect(pickWeighted(bag, () => 0.74)).toBe('B'); // 2.96
    expect(pickWeighted(bag, () => 0.75)).toBe('C'); // 3
  });

  it('always returns a letter from the bag', () => {
    const { consonants } = LETTER_BAGS.es;
    let state = 0;
    const random = () => (state = (state + 0.137) % 1);

    for (let i = 0; i < 50; i++) {
      expect(Object.keys(consonants)).toContain(pickWeighted(consonants, random));
    }
  });
});

describe.each(CODES)('generateLetters in %s', (language) => {
  it('gives 9 letters', () => {
    expect(generateLetters(createRandom(1), language)).toHaveLength(9);
  });

  it('gives between 3 and 5 vowels and the rest consonants, all from its bags', () => {
    const { vowels, consonants } = LETTER_BAGS[language];

    for (let seed = 0; seed < 200; seed++) {
      const letters = generateLetters(createRandom(seed), language);

      expect(countVowels(letters, language)).toBeGreaterThanOrEqual(3);
      expect(countVowels(letters, language)).toBeLessThanOrEqual(5);
      for (const letter of letters) {
        expect(letter in vowels || letter in consonants).toBe(true);
      }
    }
  });

  it('uses every vowel count from 3 to 5 on some day', () => {
    const counts = new Set<number>();
    for (let seed = 0; seed < 200; seed++) {
      counts.add(countVowels(generateLetters(createRandom(seed), language), language));
    }

    expect([...counts].sort()).toEqual([3, 4, 5]);
  });

  it('does not always put the vowels first', () => {
    const vowelsFirst = (letters: Array<string>) =>
      letters.slice(0, countVowels(letters, language)).every((letter) => letter in LETTER_BAGS[language].vowels);
    let alwaysFirst = true;
    for (let seed = 0; seed < 50; seed++) {
      if (!vowelsFirst(generateLetters(createRandom(seed), language))) alwaysFirst = false;
    }

    expect(alwaysFirst).toBe(false);
  });

  it('gives the same letters for the same seed', () => {
    expect(generateLetters(createRandom(42), language)).toEqual(generateLetters(createRandom(42), language));
  });
});

describe('getDailyLetters', () => {
  it.each(CODES)('gives the same letters all day in Madrid in %s', (language) => {
    // 00:30 and 23:30 in Madrid on 14 October 2026
    expect(getDailyLetters(new Date('2026-10-13T22:30:00Z'), language)).toEqual(
      getDailyLetters(new Date('2026-10-14T21:30:00Z'), language),
    );
  });

  it.each(CODES)('gives different letters the next day in %s', (language) => {
    expect(getDailyLetters(new Date('2026-10-14T10:00:00Z'), language)).not.toEqual(
      getDailyLetters(new Date('2026-10-15T10:00:00Z'), language),
    );
  });

  // Everybody plays with these letters: if this fails, the Spanish challenge of every day has changed.
  it('keeps the Spanish letters of always', () => {
    expect(getDailyLetters(new Date('2026-10-14T10:00:00Z')).join('')).toBe('SOECSTMOA');
    expect(getDailyLetters(new Date('2026-12-29T10:00:00Z')).join('')).toBe('AASLSYAOP');
  });

  it('gives other letters in English', () => {
    const day = new Date('2026-12-29T10:00:00Z');
    expect(getDailyLetters(day, 'en')).not.toEqual(getDailyLetters(day, 'es'));
  });

  it('is in Spanish when no language is given', () => {
    const day = new Date('2026-12-29T10:00:00Z');
    expect(getDailyLetters(day)).toEqual(getDailyLetters(day, 'es'));
  });
});
