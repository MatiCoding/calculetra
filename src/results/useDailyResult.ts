import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../auth/context/useAuth'
import { getAccountResult, saveAccountResult } from './api/results'
import { readLocalResult, saveLocalResult } from './localResult'
import type { DailyResult, Game } from './storedResult'

// A result and what it belongs to: the user (or nobody), the game and the day.
type Known<G extends Game> = {
  owner: string
  result: DailyResult<G> | null
}

// The result of today that counts for this game, and a way to save it when a game finishes.
// Signed-in players: the one in the account. Everyone: the one on this device, if any.
export function useDailyResult<G extends Game>(game: G, today: string) {
  const { user, loading } = useAuth()
  const userId = user?.id
  const owner = `${userId ?? 'anonymous'}|${game}|${today}`
  const [known, setKnown] = useState<Known<G> | null>(null)

  // Signed in: ask the account. A result saved meanwhile in this page is kept.
  useEffect(() => {
    if (!userId) return
    let ignore = false
    getAccountResult(userId, game, today).then(
      (result) => {
        if (!ignore) setKnown((old) => (old?.owner === owner && old.result !== null ? old : { owner, result }))
      },
      () => {
        if (!ignore) setKnown((old) => (old?.owner === owner ? old : { owner, result: null }))
      },
    )
    return () => {
      ignore = true
    }
  }, [userId, game, today, owner])

  // This device. Reading it is quick (one short text), so it is read on every render
  // and is never out of date, for example after logging in or out.
  const local = loading ? null : readLocalResult(game, today)

  // What was known for another user, game or day does not count.
  const current = known?.owner === owner ? known : null
  const result = current?.result ?? local
  // Signed-in players wait for the account. Nobody waits for this device.
  const ready = !loading && (userId === undefined || current !== null)
  const hasResult = result !== null

  const save = useCallback(
    (newResult: DailyResult<G>) => {
      // Only the first result of the day counts.
      if (hasResult) return
      if (!userId) {
        setKnown({ owner, result: saveLocalResult(game, newResult) })
        return
      }
      // Shown at once. The account answers with the one that counts (another tab may have saved first).
      setKnown({ owner, result: newResult })
      saveAccountResult(userId, game, newResult).then(
        (kept) => setKnown((old) => (old?.owner === owner ? { owner, result: kept } : old)),
        () => {
          // Not saved: the page still shows it, it just does not count in the account.
        },
      )
    },
    [hasResult, userId, game, owner],
  )

  return { result, ready, save }
}  