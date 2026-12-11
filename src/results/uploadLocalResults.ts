import { getAccountResult, saveAccountResult } from './api/results'
import { readLocalResult, removeLocalResult } from './localResult'
import { GAMES, shouldUpload, type Game } from './storedResult'

// Moves today's result of one game from this device to the account.
// If the account already has one, the account wins. Either way the device copy is removed,
// so it is not uploaded again or to another account later.
async function uploadLocalResult(userId: string, game: Game, today: string): Promise<void> {
  const local = readLocalResult(game, today)
  if (local === null) return
  const account = await getAccountResult(userId, game, today)
  if (shouldUpload(local, account)) await saveAccountResult(userId, game, local)
  removeLocalResult(game)
}

// Runs when a session starts: log in, sign up, OAuth return, or opening the app already logged in.
// A game that fails (no network...) keeps its device copy and is tried again next time.
export async function uploadLocalResults(userId: string, today: string): Promise<void> {
  await Promise.allSettled(GAMES.map((game) => uploadLocalResult(userId, game, today)))
}