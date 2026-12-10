// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from '../auth/context/useAuth'
import type { AuthContextValue } from '../auth/context/AuthContext'
import { fakeUser } from '../test/fakeUser'
import { getAccountResult, saveAccountResult } from './api/results'
import { localResultKey } from './localResult'
import type { DailyResult } from './storedResult'
import { useDailyResult } from './useDailyResult'

vi.mock('../auth/context/useAuth', () => ({
  useAuth: vi.fn(),
}))

vi.mock('./api/results', () => ({
  getAccountResult: vi.fn(),
  saveAccountResult: vi.fn(),
}))

const TODAY = '2026-12-08'

const first: DailyResult<'cifras'> = {
  dateKey: TODAY,
  score: 5,
  details: { target: 532, best: 540, hintsUsed: 0 },
}

const second: DailyResult<'cifras'> = {
  dateKey: TODAY,
  score: 10,
  details: { target: 532, best: 532, hintsUsed: 0 },
}

function signedIn(id = 'user-1') {
  vi.mocked(useAuth).mockReturnValue({ user: fakeUser({ id }), loading: false } as AuthContextValue)
}

function anonymous(loading = false) {
  vi.mocked(useAuth).mockReturnValue({ user: null, loading } as AuthContextValue)
}

function savedOnDevice(result: DailyResult<'cifras'>) {
  localStorage.setItem(localResultKey('cifras'), JSON.stringify(result))
}

function onDevice(): unknown {
  const text = localStorage.getItem(localResultKey('cifras'))
  return text === null ? null : JSON.parse(text)
}

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
})

describe('useDailyResult without an account', () => {
  it('is ready with no result when nothing was played today', () => {
    anonymous()

    const { result } = renderHook(() => useDailyResult('cifras', TODAY))

    expect(result.current.ready).toBe(true)
    expect(result.current.result).toBeNull()
    expect(getAccountResult).not.toHaveBeenCalled()
  })

  it('shows the result saved on this device today', () => {
    anonymous()
    savedOnDevice(first)

    const { result } = renderHook(() => useDailyResult('cifras', TODAY))

    expect(result.current.result).toEqual(first)
  })

  it('is not ready while it is not known who is playing', () => {
    anonymous(true)
    savedOnDevice(first)

    const { result } = renderHook(() => useDailyResult('cifras', TODAY))

    expect(result.current.ready).toBe(false)
    expect(result.current.result).toBeNull()
  })

  it('saves the first result on this device and shows it', () => {
    anonymous()
    const { result } = renderHook(() => useDailyResult('cifras', TODAY))

    act(() => result.current.save(first))

    expect(result.current.result).toEqual(first)
    expect(onDevice()).toEqual(first)
    expect(saveAccountResult).not.toHaveBeenCalled()
  })

  it('does not change the result when the game is played again', () => {
    anonymous()
    const { result } = renderHook(() => useDailyResult('cifras', TODAY))

    act(() => result.current.save(first))
    act(() => result.current.save(second))

    expect(result.current.result).toEqual(first)
    expect(onDevice()).toEqual(first)
  })
})

describe('useDailyResult with an account', () => {
  it('is not ready while the account result loads', () => {
    signedIn()
    vi.mocked(getAccountResult).mockReturnValue(new Promise(() => {}))

    const { result } = renderHook(() => useDailyResult('cifras', TODAY))

    expect(result.current.ready).toBe(false)
    expect(getAccountResult).toHaveBeenCalledWith('user-1', 'cifras', TODAY)
  })

  it('shows the result of the account', async () => {
    signedIn()
    vi.mocked(getAccountResult).mockResolvedValue(first)

    const { result } = renderHook(() => useDailyResult('cifras', TODAY))

    await waitFor(() => expect(result.current.ready).toBe(true))
    expect(result.current.result).toEqual(first)
  })

  it('shows the account result before the one on this device', async () => {
    signedIn()
    savedOnDevice(second)
    vi.mocked(getAccountResult).mockResolvedValue(first)

    const { result } = renderHook(() => useDailyResult('cifras', TODAY))

    await waitFor(() => expect(result.current.ready).toBe(true))
    expect(result.current.result).toEqual(first)
  })

  it('shows the one on this device when the account has none', async () => {
    signedIn()
    savedOnDevice(first)
    vi.mocked(getAccountResult).mockResolvedValue(null)

    const { result } = renderHook(() => useDailyResult('cifras', TODAY))

    await waitFor(() => expect(result.current.ready).toBe(true))
    expect(result.current.result).toEqual(first)
  })

  it('is ready with no result when the account cannot be read', async () => {
    signedIn()
    vi.mocked(getAccountResult).mockRejectedValue(new Error('Network down'))

    const { result } = renderHook(() => useDailyResult('cifras', TODAY))

    await waitFor(() => expect(result.current.ready).toBe(true))
    expect(result.current.result).toBeNull()
  })

  it('saves the first result in the account only, and shows it at once', async () => {
    signedIn()
    vi.mocked(getAccountResult).mockResolvedValue(null)
    vi.mocked(saveAccountResult).mockResolvedValue(first)
    const { result } = renderHook(() => useDailyResult('cifras', TODAY))
    await waitFor(() => expect(result.current.ready).toBe(true))

    act(() => result.current.save(first))

    expect(result.current.result).toEqual(first)
    expect(saveAccountResult).toHaveBeenCalledWith('user-1', 'cifras', first)
    expect(onDevice()).toBeNull()
  })

  it('shows the result the account kept when another tab saved first', async () => {
    signedIn()
    vi.mocked(getAccountResult).mockResolvedValue(null)
    vi.mocked(saveAccountResult).mockResolvedValue(first)
    const { result } = renderHook(() => useDailyResult('cifras', TODAY))
    await waitFor(() => expect(result.current.ready).toBe(true))

    act(() => result.current.save(second))

    await waitFor(() => expect(result.current.result).toEqual(first))
  })

  it('does not save again when the account already has a result', async () => {
    signedIn()
    vi.mocked(getAccountResult).mockResolvedValue(first)
    const { result } = renderHook(() => useDailyResult('cifras', TODAY))
    await waitFor(() => expect(result.current.result).toEqual(first))

    act(() => result.current.save(second))

    expect(saveAccountResult).not.toHaveBeenCalled()
    expect(result.current.result).toEqual(first)
  })

  it('keeps showing the result when it cannot be saved in the account', async () => {
    signedIn()
    vi.mocked(getAccountResult).mockResolvedValue(null)
    vi.mocked(saveAccountResult).mockRejectedValue(new Error('Network down'))
    const { result } = renderHook(() => useDailyResult('cifras', TODAY))
    await waitFor(() => expect(result.current.ready).toBe(true))

    act(() => result.current.save(first))

    await waitFor(() => expect(saveAccountResult).toHaveBeenCalled())
    expect(result.current.result).toEqual(first)
  })

  it('keeps a result saved while the account was still loading', async () => {
    signedIn()
    let answer: (value: DailyResult<'cifras'> | null) => void = () => {}
    vi.mocked(getAccountResult).mockReturnValue(new Promise((resolve) => { answer = resolve }))
    vi.mocked(saveAccountResult).mockResolvedValue(first)
    const { result } = renderHook(() => useDailyResult('cifras', TODAY))

    act(() => result.current.save(first))
    await act(async () => answer(null))

    expect(result.current.result).toEqual(first)
    expect(result.current.ready).toBe(true)
  })

  it('does not show the result of the user who logged out', async () => {
    signedIn('user-1')
    vi.mocked(getAccountResult).mockResolvedValue(first)
    const { result, rerender } = renderHook(() => useDailyResult('cifras', TODAY))
    await waitFor(() => expect(result.current.result).toEqual(first))

    anonymous()
    rerender()

    expect(result.current.result).toBeNull()
  })
})
