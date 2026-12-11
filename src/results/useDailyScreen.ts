import { useCallback, useState } from 'react'
import type { Game } from './storedResult'
import { useDailyResult } from './useDailyResult'

export type DailyScreen = 'loading' | 'saved' | 'game'

// What a game page shows: nothing while it waits for the account, today's saved result,
// or the game. Once the game is on screen it stays, even after its first result is saved.
export function useDailyScreen<G extends Game>(game: G, today: string) {
  const { result, ready, save } = useDailyResult(game, today)
  const [playing, setPlaying] = useState(false)

  // Nothing played today: go straight to the game. Changing state while rendering is the
  // React way to adjust it when what it depends on changes, without an extra effect.
  if (ready && result === null && !playing) setPlaying(true)

  const playAgain = useCallback(() => setPlaying(true), [])

  let screen: DailyScreen = 'saved'
  if (playing) screen = 'game'
  else if (!ready) screen = 'loading'

  return { screen, result, save, playAgain }
}