// @vitest-environment jsdom
import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from '../auth/context/useAuth'
import type { AuthContextValue } from '../auth/context/AuthContext'
import { fakeUser } from '../test/fakeUser'
import { uploadLocalResults } from './uploadLocalResults'
import { useUploadLocalResults } from './useUploadLocalResults'

vi.mock('../auth/context/useAuth', () => ({
  useAuth: vi.fn(),
}))

vi.mock('./uploadLocalResults', () => ({
  uploadLocalResults: vi.fn(() => Promise.resolve()),
}))

function signedIn(id: string) {
  vi.mocked(useAuth).mockReturnValue({ user: fakeUser({ id }), loading: false } as AuthContextValue)
}

function anonymous() {
  vi.mocked(useAuth).mockReturnValue({ user: null, loading: false } as AuthContextValue)
}

beforeEach(() => {
  vi.clearAllMocks()
  // 10 December 2026 at 23:30 in Madrid is still the 10th there.
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-10T22:30:00Z'))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('useUploadLocalResults', () => {
  it('does nothing without a user', () => {
    anonymous()

    renderHook(() => useUploadLocalResults())

    expect(uploadLocalResults).not.toHaveBeenCalled()
  })

  it('uploads the results of today, Madrid time, when there is a user', () => {
    signedIn('user-1')

    renderHook(() => useUploadLocalResults())

    expect(uploadLocalResults).toHaveBeenCalledWith('user-1', '2026-12-10')
  })

  it('uploads once per session, not on every render', () => {
    signedIn('user-1')
    const { rerender } = renderHook(() => useUploadLocalResults())

    rerender()
    rerender()

    expect(uploadLocalResults).toHaveBeenCalledTimes(1)
  })

  it('uploads again when someone logs in after logging out', () => {
    signedIn('user-1')
    const { rerender } = renderHook(() => useUploadLocalResults())

    anonymous()
    rerender()
    signedIn('user-2')
    rerender()

    expect(uploadLocalResults).toHaveBeenCalledTimes(2)
    expect(uploadLocalResults).toHaveBeenLastCalledWith('user-2', '2026-12-10')
  })
})
