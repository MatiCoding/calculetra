export type Totals = { played: number, total: number, average: number | null };

// Games played, points and average. With no games there is no average: null, not 0 or NaN.
export function getTotals(scores: number[]): Totals {
    const played = scores.length;
    const total = scores.reduce((sum, score) => sum + score, 0);
    return { played, total, average: played === 0 ? null : total / played };
}

export type Bar<K extends string> = { key: K, count: number };

// Counts how many items fall in each group. Every group is always there,
// in the given order, even with 0, so the chart keeps its shape.
export function countByGroup<T, K extends string>(items: T[], groups: readonly K[], groupOf: (item: T) => K): Bar<K>[] {
    return groups.map((key) => ({ key, count: items.filter((item) => groupOf(item) === key).length }));
}