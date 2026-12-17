import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getAccountHistory, getAccountResult, saveAccountResult } from './results'
import type { DailyResult } from '../storedResult'
import { supabase } from '../../auth/api/supabaseClient'

// Replace the real client with a fake one, so the tests never call Supabase
// and do not need environment variables.
vi.mock('../../auth/api/supabaseClient', () => ({
  supabase: { from: vi.fn() },
}))

// supabase.from('game_results').select(...).eq(...)... is a chain of calls.
// This fake chain returns itself from every method and, when awaited (or
// when .maybeSingle() is called), gives back `result`.
function fakeQuery(result: { data: unknown; error: unknown }) {
  const query = {
    select: vi.fn(() => query),
    insert: vi.fn(() => query),
    eq: vi.fn(() => query),
    order: vi.fn(() => query),
    maybeSingle: vi.fn(() => Promise.resolve(result)),
    then: (resolve: (value: unknown) => unknown) => Promise.resolve(result).then(resolve),
  }
  return query
}

// Each call to supabase.from() gets the next fake query, in order.
function nextQueries(...queries: Array<ReturnType<typeof fakeQuery>>) {
  for (const query of queries) {
    vi.mocked(supabase.from).mockReturnValueOnce(query as never)
  }
}

const TODAY = '2026-12-08'

const cifras: DailyResult<'cifras'> = {
  dateKey: TODAY,
  score: 7,
  details: { target: 532, best: 530, hintsUsed: 0 },
}

const cifrasRow = { date_key: TODAY, score: 7, details: { target: 532, best: 530, hintsUsed: 0 } }

const letras: DailyResult<'letras'> = {
  dateKey: TODAY,
  score: 6,
  details: { word: 'CAMION', isValid: true, hintsUsed: 1 },
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('getAccountResult', () => {
  it('reads the result of that user, game and day from game_results', async () => {
    const query = fakeQuery({ data: cifrasRow, error: null })
    nextQueries(query)

    await getAccountResult('user-1', 'cifras', TODAY)

    expect(supabase.from).toHaveBeenCalledWith('game_results')
    expect(query.eq).toHaveBeenCalledWith('user_id', 'user-1')
    expect(query.eq).toHaveBeenCalledWith('game', 'cifras')
    expect(query.eq).toHaveBeenCalledWith('date_key', TODAY)
    expect(query.maybeSingle).toHaveBeenCalled()
  })

  it('returns the row as a DailyResult', async () => {
    nextQueries(fakeQuery({ data: cifrasRow, error: null }))

    await expect(getAccountResult('user-1', 'cifras', TODAY)).resolves.toEqual(cifras)
  })

  it('returns null when the account has no result that day', async () => {
    nextQueries(fakeQuery({ data: null, error: null }))

    await expect(getAccountResult('user-1', 'letras', TODAY)).resolves.toBeNull()
  })

  it('returns null when the saved details are not valid for that game', async () => {
    nextQueries(fakeQuery({ data: { ...cifrasRow, details: { word: 'CAMION' } }, error: null }))

    await expect(getAccountResult('user-1', 'cifras', TODAY)).resolves.toBeNull()
  })

  it('throws the Supabase error', async () => {
    nextQueries(fakeQuery({ data: null, error: new Error('Network down') }))

    await expect(getAccountResult('user-1', 'cifras', TODAY)).rejects.toThrow('Network down')
  })
})

describe('saveAccountResult', () => {
  it('inserts the result in game_results', async () => {
    const query = fakeQuery({ data: null, error: null })
    nextQueries(query)

    await saveAccountResult('user-1', 'letras', letras)

    expect(supabase.from).toHaveBeenCalledWith('game_results')
    expect(query.insert).toHaveBeenCalledWith({
      user_id: 'user-1',
      game: 'letras',
      date_key: TODAY,
      score: 6,
      details: { word: 'CAMION', isValid: true, hintsUsed: 1 },
    })
  })

  it('returns the new result when it is the first of the day', async () => {
    nextQueries(fakeQuery({ data: null, error: null }))

    await expect(saveAccountResult('user-1', 'cifras', cifras)).resolves.toEqual(cifras)
  })

  it('returns the saved result when the account already has one that day', async () => {
    const better: DailyResult<'cifras'> = { ...cifras, score: 10, details: { ...cifras.details, best: 532 } }
    const insert = fakeQuery({ data: null, error: { code: '23505', message: 'duplicate key' } })
    const select = fakeQuery({ data: cifrasRow, error: null })
    nextQueries(insert, select)

    await expect(saveAccountResult('user-1', 'cifras', better)).resolves.toEqual(cifras)
    expect(select.eq).toHaveBeenCalledWith('date_key', TODAY)
  })

  it('returns the new result if the saved one cannot be read back', async () => {
    const insert = fakeQuery({ data: null, error: { code: '23505', message: 'duplicate key' } })
    const select = fakeQuery({ data: null, error: null })
    nextQueries(insert, select)

    await expect(saveAccountResult('user-1', 'cifras', cifras)).resolves.toEqual(cifras)
  })

  it('throws any other Supabase error', async () => {
    nextQueries(fakeQuery({ data: null, error: { code: '42501', message: 'permission denied' } }))

    await expect(saveAccountResult('user-1', 'cifras', cifras)).rejects.toEqual({
      code: '42501',
      message: 'permission denied',
    })
  })
})

describe('getAccountHistory', () => {
  const rows = [
    { game: 'cifras', date_key: '2026-12-01', score: 10, details: { target: 500, best: 500, hintsUsed: 0 } },
    { game: 'letras', date_key: '2026-12-01', score: 5, details: { word: 'MONTE', isValid: true, hintsUsed: 0 } },
    { game: 'cifras', date_key: '2026-12-02', score: 7, details: { target: 600, best: 603, hintsUsed: 0 } },
  ]

  it('reads all the rows of that user from game_results, oldest first', async () => {
    const query = fakeQuery({ data: [], error: null })
    nextQueries(query)

    await getAccountHistory('user-1')

    expect(supabase.from).toHaveBeenCalledWith('game_results')
    expect(query.select).toHaveBeenCalledWith('game, date_key, score, details')
    expect(query.eq).toHaveBeenCalledWith('user_id', 'user-1')
    expect(query.eq).toHaveBeenCalledTimes(1)
    expect(query.order).toHaveBeenCalledWith('date_key', { ascending: true })
  })

  it('splits the rows by game, keeping their order', async () => {
    nextQueries(fakeQuery({ data: rows, error: null }))

    const history = await getAccountHistory('user-1')

    expect(history.cifras.map((result) => result.dateKey)).toEqual(['2026-12-01', '2026-12-02'])
    expect(history.letras).toEqual([
      { dateKey: '2026-12-01', score: 5, details: { word: 'MONTE', isValid: true, hintsUsed: 0 } },
    ])
  })

  it('returns two empty lists when the account has no results', async () => {
    nextQueries(fakeQuery({ data: [], error: null }))

    await expect(getAccountHistory('user-1')).resolves.toEqual({ cifras: [], letras: [] })
  })

  it('treats a null data as no results', async () => {
    nextQueries(fakeQuery({ data: null, error: null }))

    await expect(getAccountHistory('user-1')).resolves.toEqual({ cifras: [], letras: [] })
  })

  it('leaves out rows whose details are not valid for their game', async () => {
    const broken = { game: 'cifras', date_key: '2026-12-03', score: 7, details: { word: 'MONTE' } }
    nextQueries(fakeQuery({ data: [...rows, broken], error: null }))

    const history = await getAccountHistory('user-1')

    expect(history.cifras).toHaveLength(2)
  })

  it('leaves out rows of a game it does not know', async () => {
    const other = { game: 'panel', date_key: '2026-12-01', score: 3, details: {} }
    nextQueries(fakeQuery({ data: [other], error: null }))

    await expect(getAccountHistory('user-1')).resolves.toEqual({ cifras: [], letras: [] })
  })

  it('throws the Supabase error', async () => {
    nextQueries(fakeQuery({ data: null, error: new Error('Network down') }))

    await expect(getAccountHistory('user-1')).rejects.toThrow('Network down')
  })
})
