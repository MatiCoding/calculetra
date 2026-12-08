import { describe, expect, it } from 'vitest'
import { parseStoredResult, shouldUpload, type DailyResult } from './storedResult'

const TODAY = '2026-12-03'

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

describe('parseStoredResult', () => {
  it('returns a Cifras result from today', () => {
    expect(parseStoredResult('cifras', cifras, TODAY)).toEqual(cifras)
  })

  it('returns a Letras result from today', () => {
    expect(parseStoredResult('letras', letras, TODAY)).toEqual(letras)
  })

  it('accepts a score of 0 and a word that is not valid', () => {
    const invalidWord = { ...letras, score: 0, details: { ...letras.details, isValid: false } }

    expect(parseStoredResult('letras', invalidWord, TODAY)).toEqual(invalidWord)
  })

  it('keeps only the fields of a result', () => {
    const withExtra = { ...cifras, extra: 'hello' }

    expect(parseStoredResult('cifras', withExtra, TODAY)).toEqual(cifras)
  })

  it('ignores a result from another day', () => {
    expect(parseStoredResult('cifras', { ...cifras, dateKey: '2026-12-02' }, TODAY)).toBeNull()
    expect(parseStoredResult('letras', { ...letras, dateKey: '2026-12-04' }, TODAY)).toBeNull()
  })

  it.each([
    ['null', null],
    ['undefined', undefined],
    ['a string', 'hello'],
    ['a number', 7],
    ['an array', [cifras]],
    ['an empty object', {}],
  ])('ignores %s', (_name, value) => {
    expect(parseStoredResult('cifras', value, TODAY)).toBeNull()
  })

  it.each([
    ['without a date', { score: 7, details: cifras.details }],
    ['with a date that is not a string', { ...cifras, dateKey: 20261203 }],
    ['without a score', { dateKey: TODAY, details: cifras.details }],
    ['with a score as text', { ...cifras, score: '7' }],
    ['with a negative score', { ...cifras, score: -1 }],
    ['with a score with decimals', { ...cifras, score: 7.5 }],
    ['with a score that is not a number', { ...cifras, score: NaN }],
    ['without details', { dateKey: TODAY, score: 7 }],
    ['with details that are null', { ...cifras, details: null }],
  ])('ignores a result %s', (_name, value) => {
    expect(parseStoredResult('cifras', value, TODAY)).toBeNull()
  })

  it.each([
    ['without the target', { best: 530, hintsUsed: 0 }],
    ['without the best number', { target: 532, hintsUsed: 0 }],
    ['without the hints', { target: 532, best: 530 }],
    ['with a target as text', { target: '532', best: 530, hintsUsed: 0 }],
    ['with negative hints', { target: 532, best: 530, hintsUsed: -1 }],
  ])('ignores Cifras details %s', (_name, details) => {
    expect(parseStoredResult('cifras', { ...cifras, details }, TODAY)).toBeNull()
  })

  it.each([
    ['without the word', { isValid: true, hintsUsed: 0 }],
    ['with an empty word', { word: '', isValid: true, hintsUsed: 0 }],
    ['with a word that is not a string', { word: 7, isValid: true, hintsUsed: 0 }],
    ['without isValid', { word: 'CAMION', hintsUsed: 0 }],
    ['with isValid as text', { word: 'CAMION', isValid: 'true', hintsUsed: 0 }],
    ['without the hints', { word: 'CAMION', isValid: true }],
  ])('ignores Letras details %s', (_name, details) => {
    expect(parseStoredResult('letras', { ...letras, details }, TODAY)).toBeNull()
  })

  it('does not take the details of one game for the other', () => {
    expect(parseStoredResult('letras', cifras, TODAY)).toBeNull()
    expect(parseStoredResult('cifras', letras, TODAY)).toBeNull()
  })
})

describe('shouldUpload', () => {
  it('uploads the result of this device when the account has none today', () => {
    expect(shouldUpload(cifras, null)).toBe(true)
  })

  it('does not upload when the account already has a result today', () => {
    expect(shouldUpload(cifras, { ...cifras, score: 10 })).toBe(false)
  })

  it('has nothing to upload when this device has no result', () => {
    expect(shouldUpload(null, null)).toBe(false)
    expect(shouldUpload(null, cifras)).toBe(false)
  })
})
