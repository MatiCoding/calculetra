import { describe, expect, it } from 'vitest'
import type { DailyResult } from '../results/storedResult'
import { gameStats } from './gameStats'

const TODAY = '2026-12-17'

function cifras(dateKey: string, score: number): DailyResult<'cifras'> {
  return { dateKey, score, details: { target: 500, best: 500, hintsUsed: 0 } }
}

describe('gameStats', () => {
  it('has zeros, no average and no scores with no games', () => {
    expect(gameStats([], TODAY)).toEqual({
      played: 0,
      total: 0,
      average: null,
      currentStreak: 0,
      bestStreak: 0,
      scores: {},
    })
  })

  it('counts the games, the points and the average', () => {
    const stats = gameStats([cifras('2026-12-01', 10), cifras('2026-12-05', 7), cifras('2026-12-09', 0)], TODAY)

    expect(stats.played).toBe(3)
    expect(stats.total).toBe(17)
    expect(stats.average).toBeCloseTo(5.667, 3)
  })

  it('works out both streaks from the days played', () => {
    const results = [
      cifras('2026-12-01', 10),
      cifras('2026-12-02', 7),
      cifras('2026-12-03', 5),
      cifras('2026-12-15', 10),
      cifras('2026-12-16', 0),
    ]

    const stats = gameStats(results, TODAY)

    expect(stats.bestStreak).toBe(3)
    // Today is not played yet: the run that ended yesterday still counts.
    expect(stats.currentStreak).toBe(2)
  })

  it('keeps the score of each day for the calendar, 0 included', () => {
    const stats = gameStats([cifras('2026-12-01', 10), cifras('2026-12-16', 0)], TODAY)

    expect(stats.scores).toEqual({ '2026-12-01': 10, '2026-12-16': 0 })
  })
})
