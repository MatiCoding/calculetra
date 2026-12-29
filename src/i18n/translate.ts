import type { Language } from './languages';
import { en } from './texts/en';
import { es } from './texts/es';
import type { PluralText, TextKey, Texts } from './texts/types';

export const TEXTS: Record<Language, Texts> = { es, en };

export type Values = Record<string, string | number>;

// The function t() that useTranslation gives: translate() with the language already chosen.
export type Translate = (key: TextKey, values?: Values) => string;

// For keys that come from outside, like the state of the navigation, which can be anything.
export function isTextKey(value: unknown): value is TextKey {
    return typeof value === 'string' && Object.hasOwn(TEXTS.es, value);
}

// Picks the form for that number with the rules of the language: 1 -> "one", 5 -> "other".
function pickPlural(language: Language, text: PluralText, count: number): string {
    const rule = new Intl.PluralRules(language).select(count);
    return text[rule] ?? text.other;
}

// Changes each {name} for its value. A gap without a value stays as it is, so the mistake is easy to see.
function fillIn(text: string, values: Values): string {
    return text.replace(/\{(\w+)\}/g, (gap, name: string) => String(values[name] ?? gap));
}

// The text of that key in that language. A text with plural forms needs the value "count".
export function translate(language: Language, key: TextKey, values: Values = {}): string {
    const text: string | PluralText = TEXTS[language][key];
    const chosen = typeof text === 'string' ? text : pickPlural(language, text, Number(values.count));
    return fillIn(chosen, values);
}