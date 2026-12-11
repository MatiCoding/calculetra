import { supabase } from '../../auth/api/supabaseClient'
import { parseStoredResult, type DailyResult, type Game } from '../storedResult'

type ResultRow = {
  date_key: string
  score: number
  details: unknown
}

const COLUMNS = 'date_key, score, details'

// Postgres error code for "duplicate key value violates unique constraint".
const UNIQUE_VIOLATION = '23505'

// The result of that game and day in the account, or null if there is none.
// details is jsonb, so the row is checked like the one in localStorage.
export async function getAccountResult<G extends Game>(userId: string, game: G, dateKey: string): Promise<DailyResult<G> | null> {
  const { data, error } = await supabase
    .from('game_results')
    .select(COLUMNS)
    .eq('user_id', userId)
    .eq('game', game)
    .eq('date_key', dateKey)
    .maybeSingle()
  if (error) throw error
  if (data === null) return null
  const row = data as ResultRow
  return parseStoredResult(game, { dateKey: row.date_key, score: row.score, details: row.details }, dateKey)
}

// Saves the result in the account and returns the one that counts.
// If the account already has one for that game and day (another tab or device),
// the unique constraint stops the insert: that is not an error, the saved one wins.
export async function saveAccountResult<G extends Game>(userId: string, game: G, result: DailyResult<G>): Promise<DailyResult<G>> {
  const { error } = await supabase.from('game_results').insert({
    user_id: userId,
    game,
    date_key: result.dateKey,
    score: result.score,
    details: result.details,
  })
  if (error?.code === UNIQUE_VIOLATION) {
    return (await getAccountResult(userId, game, result.dateKey)) ?? result
  }
  if (error) throw error
  return result
}