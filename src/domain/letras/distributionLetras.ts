import { countByGroup, type Bar } from '../shared/stats';
import { calculateScore } from './scoreLetras';

export const LETRAS_GROUPS = ['18', '7-8', '5-6', '1-4', '0'] as const;

export type LetrasGroup = (typeof LETRAS_GROUPS)[number];

// The group of the word, without the hints: the score before taking them away.
// That score is 18 (all nine letters), 0 (not valid) or the length of the word.
export function letrasGroup(word: string, isValid: boolean): LetrasGroup {
    const score = calculateScore(word, isValid);
    if (score === 18) return '18';
    if (score >= 7) return '7-8';
    if (score >= 5) return '5-6';
    if (score >= 1) return '1-4';
    return '0';
}

export function letrasDistribution(results: { word: string, isValid: boolean }[]): Bar<LetrasGroup>[] {
    return countByGroup(results, LETRAS_GROUPS, (result) => letrasGroup(result.word, result.isValid));
}