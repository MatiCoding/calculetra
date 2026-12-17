import { useEffect, useState } from 'react'
import { useAuth } from '../auth/context/useAuth'
import { getAccountHistory, type ResultHistory } from './api/results'

// What the stats page can show.
export type AccountHistory =
  | { status: 'loading' }
  | { status: 'anonymous' }
  | { status: 'failed' }
  | { status: 'ready', history: ResultHistory }

// The answer of the account and whose it is. history is null if it could not be read.
type Loaded = {
  userId: string
  history: ResultHistory | null
}

// Every result of the signed-in player, read once when the page opens.
export function useAccountHistory(): AccountHistory {
  const { user, loading } = useAuth()
  const userId = user?.id
  const [loaded, setLoaded] = useState<Loaded | null>(null)

  useEffect(() => {
    if (!userId) return
    let ignore = false
    getAccountHistory(userId).then(
      (history) => {
        if (!ignore) setLoaded({ userId, history })
      },
      () => {
        if (!ignore) setLoaded({ userId, history: null })
      },
    )
    return () => {
      ignore = true
    }
  }, [userId])

  if (loading) return { status: 'loading' }
  if (!userId) return { status: 'anonymous' }
  // What was read for another user does not count.
  if (loaded?.userId !== userId) return { status: 'loading' }
  if (loaded.history === null) return { status: 'failed' }
  return { status: 'ready', history: loaded.history }
}