// @vitest-environment jsdom
import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from '../auth/context/useAuth'
import type { AuthContextValue } from '../auth/context/AuthContext'
import { fakeUser } from '../test/fakeUser'
import { getDailyRanking, type RankingEntry } from './api/ranking'
import { useDailyRanking } from './useDailyRanking'

vi.mock('../auth/context/useAuth', () => ({
  useAuth: vi.fn(),
}))

vi.mock('./api/ranking', () => ({
  getDailyRanking: vi.fn(),
}))

const lucia: RankingEntry = {
  rank: 1,
  nickname: 'Lucia',
  avatar: { kind: 'thumb', text: '', expression: 'happy', thumbColor: 'mustard', color: 'blue', style: 'flat' },
  score: 10,
  isMe: false,
}

const me: RankingEntry = { ...lucia, rank: 14, nickname: 'Mateo', score: 5, isMe: true }

function signedIn(id = 'user-1') {
  vi.mocked(useAuth).mockReturnValue({ user: fakeUser({ id }), loading: false } as AuthContextValue)
}

function anonymous(loading = false) {
  vi.mocked(useAuth).mockReturnValue({ user: null, loading } as AuthContextValue)
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('useDailyRanking', () => {
  it('is loading while the session is not known yet, and asks for nothing', () => {
    anonymous(true)

    const { result } = renderHook(() => useDailyRanking('cifras', '2026-12-19'))

    expect(result.current).toEqual({ status: 'loading' })
    expect(getDailyRanking).not.toHaveBeenCalled()
  })

  it('is loading while the database answers', () => {
    anonymous()
    vi.mocked(getDailyRanking).mockReturnValue(new Promise(() => {}))

    const { result } = renderHook(() => useDailyRanking('cifras', '2026-12-19'))

    expect(result.current).toEqual({ status: 'loading' })
  })

  it('asks for the ranking of that game and day', () => {
    anonymous()
    vi.mocked(getDailyRanking).mockReturnValue(new Promise(() => {}))

    renderHook(() => useDailyRanking('letras', '2026-12-19'))

    expect(getDailyRanking).toHaveBeenCalledWith('letras', '2026-12-19')
  })

  it('shows the ranking to anonymous players too', async () => {
    anonymous()
    vi.mocked(getDailyRanking).mockResolvedValue([lucia])

    const { result } = renderHook(() => useDailyRanking('cifras', '2026-12-19'))

    await waitFor(() => expect(result.current).toEqual({ status: 'ready', entries: [lucia] }))
  })

  it('gives the ranking with the row of the signed-in player', async () => {
    signedIn()
    vi.mocked(getDailyRanking).mockResolvedValue([lucia, me])

    const { result } = renderHook(() => useDailyRanking('cifras', '2026-12-19'))

    await waitFor(() => expect(result.current).toEqual({ status: 'ready', entries: [lucia, me] }))
  })

  it('gives an empty ranking when nobody has played yet', async () => {
    anonymous()
    vi.mocked(getDailyRanking).mockResolvedValue([])

    const { result } = renderHook(() => useDailyRanking('cifras', '2026-12-19'))

    await waitFor(() => expect(result.current).toEqual({ status: 'ready', entries: [] }))
  })

  it('fails when the ranking cannot be read', async () => {
    anonymous()
    vi.mocked(getDailyRanking).mockRejectedValue(new Error('Network down'))

    const { result } = renderHook(() => useDailyRanking('cifras', '2026-12-19'))

    await waitFor(() => expect(result.current).toEqual({ status: 'failed' }))
  })

  it('asks again when the game changes, and does not show the old ranking meanwhile', async () => {
    anonymous()
    vi.mocked(getDailyRanking).mockResolvedValueOnce([lucia]).mockReturnValueOnce(new Promise(() => {}))

    const { result, rerender } = renderHook(({ game }) => useDailyRanking(game, '2026-12-19'), {
      initialProps: { game: 'cifras' as 'cifras' | 'letras' },
    })
    await waitFor(() => expect(result.current.status).toBe('ready'))

    rerender({ game: 'letras' })

    expect(result.current).toEqual({ status: 'loading' })
    expect(getDailyRanking).toHaveBeenLastCalledWith('letras', '2026-12-19')
  })

  it('asks again when the player signs in, so their row comes too', async () => {
    anonymous()
    vi.mocked(getDailyRanking).mockResolvedValueOnce([lucia]).mockResolvedValueOnce([lucia, me])

    const { result, rerender } = renderHook(() => useDailyRanking('cifras', '2026-12-19'))
    await waitFor(() => expect(result.current).toEqual({ status: 'ready', entries: [lucia] }))

    signedIn()
    rerender()

    await waitFor(() => expect(result.current).toEqual({ status: 'ready', entries: [lucia, me] }))
    expect(getDailyRanking).toHaveBeenCalledTimes(2)
  })

  it('ignores an old answer that arrives after the game changed', async () => {
    anonymous()
    let answerCifras: (entries: RankingEntry[]) => void = () => {}
    vi.mocked(getDailyRanking)
      .mockReturnValueOnce(new Promise((resolve) => { answerCifras = resolve }))
      .mockResolvedValueOnce([me])

    const { result, rerender } = renderHook(({ game }) => useDailyRanking(game, '2026-12-19'), {
      initialProps: { game: 'cifras' as 'cifras' | 'letras' },
    })
    rerender({ game: 'letras' })
    await waitFor(() => expect(result.current).toEqual({ status: 'ready', entries: [me] }))

    answerCifras([lucia])

    await waitFor(() => expect(result.current).toEqual({ status: 'ready', entries: [me] }))
  })
})
