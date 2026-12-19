import { useEffect, useState } from 'react'
import { useAuth } from '../auth/context/useAuth'
import { getDailyRanking, type RankingEntry } from './api/ranking'
import type { Game } from './storedResult'

// What the ranking can show.
export type DailyRanking =
  | { status: 'loading' }
  | { status: 'failed' }
  | { status: 'ready', entries: RankingEntry[] }

// The answer of the database and what it was asked for. entries is null if it could not be read.
type Loaded = {
  request: string
  entries: RankingEntry[] | null
}

// The ranking of that game and day. Anonymous players can see it too.
export function useDailyRanking(game: Game, dateKey: string): DailyRanking {
  const { user, loading } = useAuth()
  const userId = user?.id ?? null
  // Who asks matters too: with a session, the answer has the row of the player.
  const request = `${game}|${dateKey}|${userId ?? ''}`
  const [loaded, setLoaded] = useState<Loaded | null>(null)

  useEffect(() => {
    // Wait for the session, so the row of the player is not missing.
    if (loading) return
    let ignore = false
    getDailyRanking(game, dateKey).then(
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
  }, [game, dateKey, loading, request])

  if (loading) return { status: 'loading' }
  // What was read for another game, day or player does not count.
  if (loaded?.request !== request) return { status: 'loading' }
  if (loaded.entries === null) return { status: 'failed' }
  return { status: 'ready', entries: loaded.entries }
}