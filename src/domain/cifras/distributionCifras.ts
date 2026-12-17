import { countByGroup, type Bar } from '../shared/stats';
import { calculateScore } from './scoreCifras';

export const CIFRAS_GROUPS = ['exact', 'within5', 'within10', 'far'] as const;

export type CifrasGroup = (typeof CIFRAS_GROUPS)[number];

const GROUP_BY_SCORE: Record<number, CifrasGroup> = { 10: 'exact', 7: 'within5', 5: 'within10', 0: 'far' };

// How close you got to the target, without the hints: the score before taking them away.
export function cifrasGroup(target: number, best: number): CifrasGroup {
    return GROUP_BY_SCORE[calculateScore(target, best)];
}

export function cifrasDistribution(results: { target: number, best: number }[]): Bar<CifrasGroup>[] {
    return countByGroup(results, CIFRAS_GROUPS, (result) => cifrasGroup(result.target, result.best));
}