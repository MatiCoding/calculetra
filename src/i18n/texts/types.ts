import type { es } from './es';

// A text that changes with a number: 1 punto, 2 puntos.
// Every language has "other". The rest depend on the language: Spanish and English use "one".
export type PluralText = { other: string } & Partial<Record<Intl.LDMLPluralRule, string>>;

export type TextKey = keyof typeof es;

// What the file of every language must have: the same keys as es.ts, each one of the same kind.
export type Texts = { [Key in TextKey]: (typeof es)[Key] extends string ? string : PluralText };