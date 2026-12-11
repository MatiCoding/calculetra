import { parseStoredResult, type DailyResult, type Game } from './storedResult'

// One key per game, so a Cifras result never touches the Letras one.
export function localResultKey(game: Game): string {
  return `calculetra:result:${game}`
}

// localStorage can throw (private mode, blocked storage). Removing is best effort.
export function removeLocalResult(game: Game): void {
  try {
    localStorage.removeItem(localResultKey(game))
  } catch {
    // Nothing to remove if the storage cannot be used.
  }
}

// Today's result of that game on this device, or null.
// A result from another day, or broken data, is removed so it is not read again.
export function readLocalResult<G extends Game>(game: G, today: string): DailyResult<G> | null {
  let text: string | null
  try {
    text = localStorage.getItem(localResultKey(game))
  } catch {
    return null
  }
  if (text === null) return null

  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    value = null
  }

  const result = parseStoredResult(game, value, today)
  if (result === null) removeLocalResult(game)
  return result
}

// Saves the result only if this device has none for that game that day.
// Returns the result that counts: the one already saved, or the new one.
export function saveLocalResult<G extends Game>(game: G, result: DailyResult<G>): DailyResult<G> {
  const saved = readLocalResult(game, result.dateKey)
  if (saved !== null) return saved
  try {
    localStorage.setItem(localResultKey(game), JSON.stringify(result))
  } catch {
    // Full or blocked storage: the game goes on, the result is just not kept on this device.
  }
  return result
}