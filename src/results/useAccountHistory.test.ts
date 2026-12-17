// @vitest-environment jsdom
import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from '../auth/context/useAuth'
import type { AuthContextValue } from '../auth/context/AuthContext'
import { fakeUser } from '../test/fakeUser'
import { getAccountHistory, type ResultHistory } from './api/results'
import { useAccountHistory } from './useAccountHistory'

vi.mock('../auth/context/useAuth', () => ({
  useAuth: vi.fn(),
}))

vi.mock('./api/results', () => ({
  getAccountHistory: vi.fn(),
}))

const history: ResultHistory = {
  cifras: [{ dateKey: '2026-12-01', score: 10, details: { target: 500, best: 500, hintsUsed: 0 } }],
  letras: [],
}

const otherHistory: ResultHistory = { cifras: [], letras: [] }

function signedIn(id = 'user-1') {
  vi.mocked(useAuth).mockReturnValue({ user: fakeUser({ id }), loading: false } as AuthContextValue)
}

function anonymous(loading = false) {
  vi.mocked(useAuth).mockReturnValue({ user: null, loading } as AuthContextValue)
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('useAccountHistory', () => {
  it('is loading while the session is not known yet, and asks for nothing', () => {
    anonymous(true)

    const { result } = renderHook(() => useAccountHistory())

    expect(result.current).toEqual({ status: 'loading' })
    expect(getAccountHistory).not.toHaveBeenCalled()
  })

  it('is anonymous without an account, and asks for nothing', () => {
    anonymous()

    const { result } = renderHook(() => useAccountHistory())

    expect(result.current).toEqual({ status: 'anonymous' })
    expect(getAccountHistory).not.toHaveBeenCalled()
  })

  it('is loading while the account answers', () => {
    signedIn()
    vi.mocked(getAccountHistory).mockReturnValue(new Promise(() => {}))

    const { result } = renderHook(() => useAccountHistory())

    expect(result.current).toEqual({ status: 'loading' })
    expect(getAccountHistory).toHaveBeenCalledWith('user-1')
  })

  it('is ready with the history of the account', async () => {
    signedIn()
    vi.mocked(getAccountHistory).mockResolvedValue(history)

    const { result } = renderHook(() => useAccountHistory())

    await waitFor(() => expect(result.current).toEqual({ status: 'ready', history }))
  })

  it('has failed when the account cannot be read', async () => {
    signedIn()
    vi.mocked(getAccountHistory).mockRejectedValue(new Error('Network down'))

    const { result } = renderHook(() => useAccountHistory())

    await waitFor(() => expect(result.current).toEqual({ status: 'failed' }))
  })

  it('reads the account only once, not on every render', async () => {
    signedIn()
    vi.mocked(getAccountHistory).mockResolvedValue(history)

    const { result, rerender } = renderHook(() => useAccountHistory())
    await waitFor(() => expect(result.current.status).toBe('ready'))
    rerender()
    rerender()

    expect(getAccountHistory).toHaveBeenCalledTimes(1)
  })

  it('does not show the history of the previous user after a change of account', async () => {
    signedIn('user-1')
    vi.mocked(getAccountHistory).mockResolvedValueOnce(history)
    const { result, rerender } = renderHook(() => useAccountHistory())
    await waitFor(() => expect(result.current.status).toBe('ready'))

    signedIn('user-2')
    vi.mocked(getAccountHistory).mockResolvedValueOnce(otherHistory)
    rerender()

    expect(result.current).toEqual({ status: 'loading' })
    await waitFor(() => expect(result.current).toEqual({ status: 'ready', history: otherHistory }))
    expect(getAccountHistory).toHaveBeenLastCalledWith('user-2')
  })

  it('is anonymous again after logging out', async () => {
    signedIn()
    vi.mocked(getAccountHistory).mockResolvedValue(history)
    const { result, rerender } = renderHook(() => useAccountHistory())
    await waitFor(() => expect(result.current.status).toBe('ready'))

    anonymous()
    rerender()

    expect(result.current).toEqual({ status: 'anonymous' })
  })

  it('ignores a late answer for a user who is no longer signed in', async () => {
    let answer: (value: ResultHistory) => void = () => {}
    signedIn('user-1')
    vi.mocked(getAccountHistory).mockReturnValueOnce(new Promise((resolve) => (answer = resolve)))
    const { result, rerender } = renderHook(() => useAccountHistory())

    signedIn('user-2')
    vi.mocked(getAccountHistory).mockReturnValueOnce(new Promise(() => {}))
    rerender()
    answer(history)

    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(result.current).toEqual({ status: 'loading' })
  })
})
