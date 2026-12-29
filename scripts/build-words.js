// Builds the Letras dictionaries: public/letras/words-es.txt and words-en.txt, one word per line.
// Sources: an-array-of-spanish-words and an-array-of-english-words (MIT). Run with `npm run words`

import { mkdirSync, writeFileSync } from "node:fs";
import spanishWords from 'an-array-of-spanish-words' with {type: 'json'}
import englishWords from 'an-array-of-english-words' with {type: 'json'}

const MIN_LENGTH = 3;
const MAX_LENGTH = 9;
const OUTPUT_DIR = 'public/letras';
const SOURCES = { es: spanishWords, en: englishWords }; // One list of words for each language of the app, with the codes of src/i18n/languages.ts.

// Same rules as normalizeWord.
function normalize(word) {
    return [...word.trim().toUpperCase().normalize('NFC')]
        .map((letter) => (letter === 'Ñ' ? letter : letter.normalize('NFD')[0]))
        .join('');
}

// The words that can be played, normalized and without repeats.
function playableWords(words) {
    const result = new Set();
    for (const word of words){
        const normalized = normalize(word);
        const fits = normalized.length >= MIN_LENGTH && normalized.length <= MAX_LENGTH;
        if (fits && /^[A-ZÑ]+$/.test(normalized)) result.add(normalized);
    }
    return [...result].sort();
}

mkdirSync(OUTPUT_DIR, { recursive: true });
for (const [language, words] of Object.entries(SOURCES)) {
    const result = playableWords(words);
    const file = `${OUTPUT_DIR}/words-${language}.txt`;
    writeFileSync(file, result.join('\n') + '\n');
    console.log(`${result.length} words written to ${file}`);
}