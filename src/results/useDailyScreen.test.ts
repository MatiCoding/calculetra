// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { DailyResult } from './storedResult'
import { useDailyResult } from './useDailyResult'
import { useDailyScreen } from './useDailyScreen'

vi.mock('./useDailyResult', () => ({
  useDailyResult: vi.fn(),
}))

const TODAY = '2026-12-10'

const saved: DailyResult<'cifras'> = {
  dateKey: TODAY,
  score: 7,
  details: { target: 532, best: 530, hintsUsed: 0 },
}

const save = vi.fn()

// What useDailyResult answers in each test.
function daily(ready: boolean, result: DailyResult<'cifras'> | null) {
  vi.mocked(useDailyResult).mockReturnValue({ ready, result, save })
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('useDailyScreen', () => {
  it('shows nothing while it waits for the account', () => {
    daily(false, null)

    const { result } = renderHook(() => useDailyScreen('cifras', TODAY))

    expect(result.current.screen).toBe('loading')
  })

  it('shows the game when nothing was played today', () => {
    daily(true, null)

    const { result } = renderHook(() => useDailyScreen('cifras', TODAY))

    expect(result.current.screen).toBe('game')
  })

  it('shows the saved result when today was already played', () => {
    daily(true, saved)

    const { result } = renderHook(() => useDailyScreen('cifras', TODAY))

    expect(result.current.screen).toBe('saved')
    expect(result.current.result).toEqual(saved)
  })

  it('shows the game after "play again"', () => {
    daily(true, saved)
    const { result } = renderHook(() => useDailyScreen('cifras', TODAY))

    act(() => result.current.playAgain())

    expect(result.current.screen).toBe('game')
  })

  it('keeps the game on screen when its first result is saved', () => {
    daily(true, null)
    const { result, rerender } = renderHook(() => useDailyScreen('cifras', TODAY))

    daily(true, saved)
    rerender()

    expect(result.current.screen).toBe('game')
  })

  it('goes from waiting to the saved result when the account answers', () => {
    daily(false, null)
    const { result, rerender } = renderHook(() => useDailyScreen('cifras', TODAY))

    daily(true, saved)
    rerender()

    expect(result.current.screen).toBe('saved')
  })

  it('gives the save of useDailyResult to the game', () => {
    daily(true, null)

    const { result } = renderHook(() => useDailyScreen('cifras', TODAY))

    expect(result.current.save).toBe(save)
    expect(useDailyResult).toHaveBeenCalledWith('cifras', TODAY)
  })
})
