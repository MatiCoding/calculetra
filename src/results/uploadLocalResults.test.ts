// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getAccountResult, saveAccountResult } from './api/results'
import { localResultKey } from './localResult'
import type { DailyResult } from './storedResult'
import { uploadLocalResults } from './uploadLocalResults'

vi.mock('./api/results', () => ({
  getAccountResult: vi.fn(),
  saveAccountResult: vi.fn(),
}))

const TODAY = '2026-12-10'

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

function saveOnDevice(game: 'cifras' | 'letras', result: DailyResult) {
  localStorage.setItem(localResultKey(game), JSON.stringify(result))
}

function onDevice(game: 'cifras' | 'letras'): string | null {
  return localStorage.getItem(localResultKey(game))
}

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  vi.mocked(getAccountResult).mockResolvedValue(null)
  vi.mocked(saveAccountResult).mockImplementation(async (_userId, _game, result) => result)
})

describe('uploadLocalResults', () => {
  it('does nothing when this device has no result today', async () => {
    await uploadLocalResults('user-1', TODAY)

    expect(getAccountResult).not.toHaveBeenCalled()
    expect(saveAccountResult).not.toHaveBeenCalled()
  })

  it('uploads the result of this device when the account has none today', async () => {
    saveOnDevice('cifras', cifras)

    await uploadLocalResults('user-1', TODAY)

    expect(getAccountResult).toHaveBeenCalledWith('user-1', 'cifras', TODAY)
    expect(saveAccountResult).toHaveBeenCalledWith('user-1', 'cifras', cifras)
    expect(onDevice('cifras')).toBeNull()
  })

  it('keeps the account result and removes the one on this device', async () => {
    saveOnDevice('cifras', cifras)
    vi.mocked(getAccountResult).mockResolvedValue({ ...cifras, score: 10 })

    await uploadLocalResults('user-1', TODAY)

    expect(saveAccountResult).not.toHaveBeenCalled()
    expect(onDevice('cifras')).toBeNull()
  })

  it('uploads both games', async () => {
    saveOnDevice('cifras', cifras)
    saveOnDevice('letras', letras)

    await uploadLocalResults('user-1', TODAY)

    expect(saveAccountResult).toHaveBeenCalledWith('user-1', 'cifras', cifras)
    expect(saveAccountResult).toHaveBeenCalledWith('user-1', 'letras', letras)
  })

  it('does not upload a result from another day, and removes it', async () => {
    saveOnDevice('letras', { ...letras, dateKey: '2026-12-09' })

    await uploadLocalResults('user-1', TODAY)

    expect(saveAccountResult).not.toHaveBeenCalled()
    expect(onDevice('letras')).toBeNull()
  })

  it('keeps the result on this device when the account cannot be read', async () => {
    saveOnDevice('cifras', cifras)
    vi.mocked(getAccountResult).mockRejectedValue(new Error('Network down'))

    await expect(uploadLocalResults('user-1', TODAY)).resolves.toBeUndefined()

    expect(onDevice('cifras')).not.toBeNull()
  })

  it('keeps the result on this device when it cannot be uploaded', async () => {
    saveOnDevice('cifras', cifras)
    vi.mocked(saveAccountResult).mockRejectedValue(new Error('Network down'))

    await uploadLocalResults('user-1', TODAY)

    expect(onDevice('cifras')).not.toBeNull()
  })

  it('still uploads one game when the other fails', async () => {
    saveOnDevice('cifras', cifras)
    saveOnDevice('letras', letras)
    vi.mocked(saveAccountResult).mockImplementation(async (_userId, game, result) => {
      if (game === 'cifras') throw new Error('Network down')
      return result
    })

    await uploadLocalResults('user-1', TODAY)

    expect(onDevice('cifras')).not.toBeNull()
    expect(onDevice('letras')).toBeNull()
  })
})
