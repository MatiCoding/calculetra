// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { localResultKey, readLocalResult, removeLocalResult, saveLocalResult } from './localResult'
import type { DailyResult } from './storedResult'

const TODAY = '2026-12-08'
const YESTERDAY = '2026-12-07'

const cifras: DailyResult<'cifras'> = {
  dateKey: TODAY,
  score: 7,
  details: { target: 532, best: 530, hintsUsed: 0 },
}

const letras: DailyResult<'letras'> = {
  dateKey: TODAY,
  score: 6,
  details: { word: 'CAMION', isValid: true, hintsUsed: 1 },
}

function stored(game: 'cifras' | 'letras'): string | null {
  return localStorage.getItem(localResultKey(game))
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('localResultKey', () => {
  it('uses a different key for each game', () => {
    expect(localResultKey('cifras')).toBe('calculetra:result:cifras')
    expect(localResultKey('letras')).toBe('calculetra:result:letras')
  })
})

describe('readLocalResult', () => {
  it('returns null when nothing is saved', () => {
    expect(readLocalResult('cifras', TODAY)).toBeNull()
  })

  it('returns the result of today', () => {
    localStorage.setItem(localResultKey('cifras'), JSON.stringify(cifras))

    expect(readLocalResult('cifras', TODAY)).toEqual(cifras)
  })

  it('does not mix the games', () => {
    localStorage.setItem(localResultKey('cifras'), JSON.stringify(cifras))

    expect(readLocalResult('letras', TODAY)).toBeNull()
  })

  it('ignores and removes a result from another day', () => {
    localStorage.setItem(localResultKey('cifras'), JSON.stringify({ ...cifras, dateKey: YESTERDAY }))

    expect(readLocalResult('cifras', TODAY)).toBeNull()
    expect(stored('cifras')).toBeNull()
  })

  it('ignores and removes text that is not JSON', () => {
    localStorage.setItem(localResultKey('letras'), '{ not json')

    expect(readLocalResult('letras', TODAY)).toBeNull()
    expect(stored('letras')).toBeNull()
  })

  it('ignores and removes JSON that is not a result', () => {
    localStorage.setItem(localResultKey('letras'), JSON.stringify({ hello: 'world' }))

    expect(readLocalResult('letras', TODAY)).toBeNull()
    expect(stored('letras')).toBeNull()
  })

  it('returns null without crashing when the storage cannot be read', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError')
    })

    expect(readLocalResult('cifras', TODAY)).toBeNull()
  })
})

describe('saveLocalResult', () => {
  it('saves the first result of the day', () => {
    expect(saveLocalResult('cifras', cifras)).toEqual(cifras)
    expect(JSON.parse(stored('cifras')!)).toEqual(cifras)
  })

  it('keeps the first result when the game is played again that day', () => {
    saveLocalResult('cifras', cifras)
    const better = { ...cifras, score: 10, details: { ...cifras.details, best: 532 } }

    expect(saveLocalResult('cifras', better)).toEqual(cifras)
    expect(JSON.parse(stored('cifras')!)).toEqual(cifras)
  })

  it('replaces a result from another day', () => {
    localStorage.setItem(localResultKey('letras'), JSON.stringify({ ...letras, dateKey: YESTERDAY }))

    expect(saveLocalResult('letras', letras)).toEqual(letras)
    expect(JSON.parse(stored('letras')!)).toEqual(letras)
  })

  it('replaces broken data', () => {
    localStorage.setItem(localResultKey('letras'), 'broken')

    expect(saveLocalResult('letras', letras)).toEqual(letras)
    expect(JSON.parse(stored('letras')!)).toEqual(letras)
  })

  it('saves each game on its own', () => {
    saveLocalResult('cifras', cifras)
    saveLocalResult('letras', letras)

    expect(readLocalResult('cifras', TODAY)).toEqual(cifras)
    expect(readLocalResult('letras', TODAY)).toEqual(letras)
  })

  it('returns the new result without crashing when the storage cannot be written', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })

    expect(saveLocalResult('cifras', cifras)).toEqual(cifras)
  })
})

describe('removeLocalResult', () => {
  it('removes the result of that game only', () => {
    saveLocalResult('cifras', cifras)
    saveLocalResult('letras', letras)

    removeLocalResult('cifras')

    expect(stored('cifras')).toBeNull()
    expect(readLocalResult('letras', TODAY)).toEqual(letras)
  })

  it('does not crash when the storage cannot be used', () => {
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('SecurityError')
    })

    expect(() => removeLocalResult('cifras')).not.toThrow()
  })
})
