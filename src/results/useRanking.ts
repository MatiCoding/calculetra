import { useEffect, useState } from 'react'
import { useAuth } from '../auth/context/useAuth'
import { getRanking, type RankingEntry, type RankingGame, type RankingPeriod } from './api/ranking'

// What the ranking can show.
export type RankingState =
  | { status: 'loading' }
  | { status: 'failed' }
  | { status: 'ready', entries: RankingEntry[] }

// The answer of the database and what it was asked for. entries is null if it could not be read.
type Loaded = {
  request: string
  entries: RankingEntry[] | null
}

// The ranking of that game in the month or year that holds `day`. Anonymous players can see it too.
export function useRanking(game: RankingGame, period: RankingPeriod, day: string): RankingState {
  const { user, loading } = useAuth()
  const userId = user?.id ?? null
  // Who asks matters too: with a session, the answer has the row of the player.
  const request = `${game}|${period}|${day}|${userId ?? ''}`
  const [loaded, setLoaded] = useState<Loaded | null>(null)

  useEffect(() => {
    // Wait for the session, so the row of the player is not missing.
    if (loading) return
    let ignore = false
    getRanking(game, period, day).then(
      (entries) => {
        if (!ignore) setLoaded({ request, entries })
      },
      () => {
        if (!ignore) setLoaded({ request, entries: null })
      },
    )
    return () => {
      ignore = true
    }
  }, [game, period, day, loading, request])
  if (loading) return { status: 'loading' }
  // What was read for another game, period, day or player does not count.
  if (loaded?.request !== request) return { status: 'loading' }
  if (loaded.entries === null) return { status: 'failed' }
  return { status: 'ready', entries: loaded.entries }
}