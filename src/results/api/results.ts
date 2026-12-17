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

// Every result of the account, one list per game, oldest first.
export type ResultHistory = { [G in Game]: DailyResult<G>[] }

type HistoryRow = ResultRow & { game: string }

// The rows of one game as DailyResults. Each row is checked like the one in localStorage,
// against its own day; the ones that are not valid are left out.
function historyOf<G extends Game>(game: G, rows: HistoryRow[]): DailyResult<G>[] {
  return rows
    .filter((row) => row.game === game)
    .map((row) => parseStoredResult(game, { dateKey: row.date_key, score: row.score, details: row.details }, row.date_key))
    .filter((result) => result !== null)
}

// Reads all the results of the user at once, for the stats page.
export async function getAccountHistory(userId: string): Promise<ResultHistory> {
  const { data, error } = await supabase
    .from('game_results')
    .select(`game, ${COLUMNS}`)
    .eq('user_id', userId)
    .order('date_key', { ascending: true })
  if (error) throw error
  const rows = (data ?? []) as HistoryRow[]
  return { cifras: historyOf('cifras', rows), letras: historyOf('letras', rows) }
}