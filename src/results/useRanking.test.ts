// @vitest-environment jsdom
import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from '../auth/context/useAuth'
import type { AuthContextValue } from '../auth/context/AuthContext'
import { fakeUser } from '../test/fakeUser'
import { getRanking, type RankingEntry, type RankingGame, type RankingPeriod } from './api/ranking'
import { useRanking } from './useRanking'

vi.mock('../auth/context/useAuth', () => ({
  useAuth: vi.fn(),
}))

vi.mock('./api/ranking', () => ({
  getRanking: vi.fn(),
}))

const lucia: RankingEntry = {
  rank: 1,
  nickname: 'Lucia',
  avatar: { kind: 'thumb', text: '', expression: 'happy', thumbColor: 'mustard', color: 'blue', style: 'flat' },
  score: 164,
  isMe: false,
}

const me: RankingEntry = { ...lucia, rank: 14, nickname: 'Mateo', score: 52, isMe: true }

type Props = { game: RankingGame, period: RankingPeriod, day: string }
const december: Props = { game: 'cifras', period: 'month', day: '2026-12-19' }

function signedIn(id = 'user-1') {
  vi.mocked(useAuth).mockReturnValue({ user: fakeUser({ id }), loading: false } as AuthContextValue)
}

function anonymous(loading = false) {
  vi.mocked(useAuth).mockReturnValue({ user: null, loading } as AuthContextValue)
}

function renderRanking(initialProps: Props = december) {
  return renderHook(({ game, period, day }: Props) => useRanking(game, period, day), { initialProps })
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('useRanking', () => {
  it('is loading while the session is not known yet, and asks for nothing', () => {
    anonymous(true)

    const { result } = renderRanking()

    expect(result.current).toEqual({ status: 'loading' })
    expect(getRanking).not.toHaveBeenCalled()
  })

  it('is loading while the database answers', () => {
    anonymous()
    vi.mocked(getRanking).mockReturnValue(new Promise(() => {}))

    const { result } = renderRanking()

    expect(result.current).toEqual({ status: 'loading' })
  })

  it('asks for the ranking of that game, period and day', () => {
    anonymous()
    vi.mocked(getRanking).mockReturnValue(new Promise(() => {}))

    renderRanking({ game: 'all', period: 'year', day: '2026-12-19' })

    expect(getRanking).toHaveBeenCalledWith('all', 'year', '2026-12-19')
  })

  it('shows the ranking to anonymous players too', async () => {
    anonymous()
    vi.mocked(getRanking).mockResolvedValue([lucia])

    const { result } = renderRanking()

    await waitFor(() => expect(result.current).toEqual({ status: 'ready', entries: [lucia] }))
  })

  it('gives the ranking with the row of the signed-in player', async () => {
    signedIn()
    vi.mocked(getRanking).mockResolvedValue([lucia, me])

    const { result } = renderRanking()

    await waitFor(() => expect(result.current).toEqual({ status: 'ready', entries: [lucia, me] }))
  })

  it('gives an empty ranking when nobody has played in that period', async () => {
    anonymous()
    vi.mocked(getRanking).mockResolvedValue([])

    const { result } = renderRanking()

    await waitFor(() => expect(result.current).toEqual({ status: 'ready', entries: [] }))
  })

  it('fails when the ranking cannot be read', async () => {
    anonymous()
    vi.mocked(getRanking).mockRejectedValue(new Error('Network down'))

    const { result } = renderRanking()

    await waitFor(() => expect(result.current).toEqual({ status: 'failed' }))
  })

  it('asks again when the game changes, and does not show the old ranking meanwhile', async () => {
    anonymous()
    vi.mocked(getRanking).mockResolvedValueOnce([lucia]).mockReturnValueOnce(new Promise(() => {}))

    const { result, rerender } = renderRanking()
    await waitFor(() => expect(result.current.status).toBe('ready'))

    rerender({ ...december, game: 'all' })

    expect(result.current).toEqual({ status: 'loading' })
    expect(getRanking).toHaveBeenLastCalledWith('all', 'month', '2026-12-19')
  })

  it('asks again when the period changes', async () => {
    anonymous()
    vi.mocked(getRanking).mockResolvedValueOnce([lucia]).mockReturnValueOnce(new Promise(() => {}))

    const { result, rerender } = renderRanking()
    await waitFor(() => expect(result.current.status).toBe('ready'))

    rerender({ ...december, period: 'year' })

    expect(result.current).toEqual({ status: 'loading' })
    expect(getRanking).toHaveBeenLastCalledWith('cifras', 'year', '2026-12-19')
  })

  it('asks again when the arrows move to another month', async () => {
    anonymous()
    vi.mocked(getRanking).mockResolvedValueOnce([lucia]).mockResolvedValueOnce([me])

    const { result, rerender } = renderRanking()
    await waitFor(() => expect(result.current).toEqual({ status: 'ready', entries: [lucia] }))

    rerender({ ...december, day: '2026-11-01' })

    await waitFor(() => expect(result.current).toEqual({ status: 'ready', entries: [me] }))
    expect(getRanking).toHaveBeenLastCalledWith('cifras', 'month', '2026-11-01')
  })

  it('asks again when the player signs in, so their row comes too', async () => {
    anonymous()
    vi.mocked(getRanking).mockResolvedValueOnce([lucia]).mockResolvedValueOnce([lucia, me])

    const { result, rerender } = renderRanking()
    await waitFor(() => expect(result.current).toEqual({ status: 'ready', entries: [lucia] }))

    signedIn()
    rerender(december)

    await waitFor(() => expect(result.current).toEqual({ status: 'ready', entries: [lucia, me] }))
    expect(getRanking).toHaveBeenCalledTimes(2)
  })

  it('ignores an old answer that arrives after the game changed', async () => {
    anonymous()
    let answerCifras: (entries: RankingEntry[]) => void = () => {}
    vi.mocked(getRanking)
      .mockReturnValueOnce(new Promise((resolve) => { answerCifras = resolve }))
      .mockResolvedValueOnce([me])

    const { result, rerender } = renderRanking()
    rerender({ ...december, game: 'letras' })
    await waitFor(() => expect(result.current).toEqual({ status: 'ready', entries: [me] }))

    answerCifras([lucia])

    await waitFor(() => expect(result.current).toEqual({ status: 'ready', entries: [me] }))
  })
})
