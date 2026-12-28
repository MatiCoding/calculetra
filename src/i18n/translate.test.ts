import { describe, expect, it } from 'vitest';
import { DEFAULT_LANGUAGE, LANGUAGES } from './languages';
import { TEXTS, translate } from './translate';
import type { PluralText } from './texts/types';

// Every form of a text: one if it is a plain text, several if it has plurals.
function formsOf(text: string | PluralText): string[] {
    return typeof text === 'string' ? [text] : Object.values(text);
}

// The gaps of a text, like ["count", "name"], without repeating them.
function gapsOf(text: string | PluralText): string[] {
    const gaps = formsOf(text).flatMap((form) => [...form.matchAll(/\{(\w+)\}/g)].map((match) => match[1]));
    return [...new Set(gaps)].sort();
}

describe('translate', () => {
    it('gives the text in each language', () => {
        expect(translate('es', 'footer.privacy')).toBe('Privacidad');
        expect(translate('en', 'footer.privacy')).toBe('Privacy');
    });

    it('fills in the gaps', () => {
        expect(translate('es', 'header.account', { name: 'mateo' })).toBe('Tu cuenta, mateo');
        expect(translate('en', 'header.account', { name: 'mateo' })).toBe('Your account, mateo');
    });

    it('leaves a gap as it is when its value is missing', () => {
        expect(translate('es', 'header.account')).toBe('Tu cuenta, {name}');
    });

    it('picks the plural form for the number', () => {
        expect(translate('es', 'common.points', { count: 1 })).toBe('1 punto');
        expect(translate('es', 'common.points', { count: 7 })).toBe('7 puntos');
        expect(translate('en', 'common.points', { count: 1 })).toBe('1 point');
        expect(translate('en', 'common.points', { count: 7 })).toBe('7 points');
    });

    it('uses the plural for zero', () => {
        expect(translate('es', 'common.points', { count: 0 })).toBe('0 puntos');
        expect(translate('en', 'common.points', { count: 0 })).toBe('0 points');
    });

    it('uses "other" when the language has a form that the text does not', () => {
        // In Spanish, one million is "many" (un millón de puntos), and the texts only have "one" and "other".
        expect(new Intl.PluralRules('es').select(1_000_000)).toBe('many');
        expect(translate('es', 'common.points', { count: 1_000_000 })).toBe('1000000 puntos');
    });
});

describe('the texts of each language', () => {
    const reference = TEXTS[DEFAULT_LANGUAGE];
    const keys = Object.keys(reference).sort();

    describe.each(LANGUAGES)('$name', ({ code }) => {
        const texts = TEXTS[code];

        it('has the same keys as Spanish', () => {
            expect(Object.keys(texts).sort()).toEqual(keys);
        });

        it('has no empty texts', () => {
            const empty = Object.entries(texts).filter(([, text]) => formsOf(text).some((form) => form.trim() === ''));
            expect(empty).toEqual([]);
        });

        it('has the same gaps as Spanish in each text', () => {
            const gaps = (all: typeof texts) => Object.fromEntries(Object.entries(all).map(([key, text]) => [key, gapsOf(text)]));
            expect(gaps(texts)).toEqual(gaps(reference));
        });
    });
});
