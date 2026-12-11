import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getAccountResult, saveAccountResult } from './results'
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
