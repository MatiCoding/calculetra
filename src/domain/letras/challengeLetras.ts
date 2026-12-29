import { hashString, createRandom } from "../shared/random";
import { getDateKey } from "../shared/date";
import { DEFAULT_LANGUAGE, type Language } from "../../i18n/languages";

type Bag = Record<string, number>;  // Each letter with its weight: the bigger, the more often it comes out.

// The letters of each language. The weights only compare letters of the same bag.
export const LETTER_BAGS: Record<Language, { vowels: Bag; consonants: Bag }> = {
    es: {
        vowels: { A: 12, E: 13, I: 7, O: 9, U: 4 },
        consonants: {
            B: 2, C: 4, D: 5, F: 1, G: 2, H: 1, J: 1, L: 5, M: 3, N: 7, Ñ: 1,
            P: 3, Q: 1, R: 7, S: 8, T: 5, V: 1, X: 1, Y: 1, Z: 1,
        },
    },
    // Very common letters weigh a lot here, because long words are harder to find in English.
    en: {
        vowels: { A: 14, E: 24, I: 12, O: 9, U: 3 },
        consonants: {
            B: 6, C: 12, D: 21, F: 3, G: 9, H: 6, J: 1, K: 3, L: 21, M: 9, N: 24,
            P: 12, Q: 1, R: 33, S: 54, T: 30, V: 3, W: 3, X: 1, Y: 3, Z: 1,
        },
    },
};

// Every letter that can come out in a language.
export function getAlphabet(language: Language): Array<string> {
    const { vowels, consonants } = LETTER_BAGS[language];
    return [...Object.keys(vowels), ...Object.keys(consonants)];
}

export const LETTERS_PER_CHALLENGE = 9;
const MIN_VOWELS = 3;
const MAX_VOWELS = 5;

// It takes out a letter from both bags.
export function pickWeighted(bag: Bag, random: ()=> number): string {
    const entries = Object.entries(bag);
    const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
    let r = random() * total;

    for (const [letter, weight] of entries){
        if (r < weight) return letter;
        r -= weight;
    }
    return entries[entries.length - 1][0];
}
export function generateLetters(random: () => number, language: Language = DEFAULT_LANGUAGE): Array<string> {
    const { vowels, consonants } = LETTER_BAGS[language];
    let vowelsLeft = MIN_VOWELS + Math.floor(random() * (MAX_VOWELS - MIN_VOWELS + 1));
    const letters: Array<string> = [];

    for (let slotsLeft = LETTERS_PER_CHALLENGE; slotsLeft > 0; slotsLeft--){
        const isVowel = random() < vowelsLeft / slotsLeft;
        if (isVowel) vowelsLeft--;
        letters.push(pickWeighted(isVowel ? vowels : consonants, random));
    }
    return letters;
}

// Each language has its own letters every day. The Spanish name must not change: it would change its letters.
export function getDailyLetters(date: Date, language: Language = DEFAULT_LANGUAGE): Array<string> {
    const name = language === 'es' ? 'letras' : `letras-${language}`;
    const seed = hashString(`${name}-${getDateKey(date)}`);
    return generateLetters(createRandom(seed), language);
}