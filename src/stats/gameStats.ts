import { getTotals } from '../domain/shared/stats'
import { bestStreak, currentStreak } from '../domain/shared/streak'
import type { DailyResult } from '../results/storedResult'

// Everything the stats page shows for one game, except the distribution, which depends on the game.
export type GameStats = {
  played: number
  total: number
  average: number | null
  currentStreak: number
  bestStreak: number
  // The score of each day played, for the calendar.
  scores: Record<string, number>
}

export function gameStats(results: DailyResult[], today: string): GameStats {
  const dateKeys = results.map((result) => result.dateKey)
  const scores: Record<string, number> = {}
  for (const result of results) {
    scores[result.dateKey] = result.score
  }
  return {
    ...getTotals(results.map((result) => result.score)),
    currentStreak: currentStreak(dateKeys, today),
    bestStreak: bestStreak(dateKeys),
    scores,
  }
}