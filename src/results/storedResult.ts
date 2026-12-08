export const GAMES = ['cifras', 'letras'] as const

export type Game = (typeof GAMES)[number]

export type CifrasDetails = { target: number, best: number, hintsUsed: number }
export type LetrasDetails = { word: string, isValid: boolean, hintsUsed: number }

type DetailsByGame = { cifras: CifrasDetails, letras: LetrasDetails }

// The first result of a day. The same shape is saved in localStorage and read from the account.
export type DailyResult<G extends Game = Game> = {
  dateKey: string
  score: number
  details: DetailsByGame[G]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// A whole number that is 0 or more: scores, hints, Cifras numbers.
function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
}

function isCifrasDetails(value: unknown): value is CifrasDetails {
  return isRecord(value) && isCount(value.target) && isCount(value.best) && isCount(value.hintsUsed)
}

function isLetrasDetails(value: unknown): value is LetrasDetails {
  return (
    isRecord(value) &&
    typeof value.word === 'string' &&
    value.word.length > 0 &&
    typeof value.isValid === 'boolean' &&
    isCount(value.hintsUsed)
  )
}

const IS_DETAILS: { [G in Game]: (value: unknown) => value is DetailsByGame[G] } = {
  cifras: isCifrasDetails,
  letras: isLetrasDetails,
}

// localStorage can hold anything: old data, another day, or text someone changed by hand.
// Returns today's result of that game, or null if the value is not one.
export function parseStoredResult<G extends Game>(game: G, value: unknown, today: string): DailyResult<G> | null {
  if (!isRecord(value)) return null
  const { dateKey, score, details } = value
  if (dateKey !== today || !isCount(score)) return null
  const isDetails: (value: unknown) => value is DetailsByGame[G] = IS_DETAILS[game]
  if (!isDetails(details)) return null
  return { dateKey, score, details }
}

// The result kept on this device goes up only when the account has none for that game today.
// If the account already has one, the account wins.
export function shouldUpload(local: DailyResult | null, account: DailyResult | null): boolean {
  return local !== null && account === null
}