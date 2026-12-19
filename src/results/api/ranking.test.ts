import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getDailyRanking } from './ranking'
import { supabase } from '../../auth/api/supabaseClient'

// Replace the real client with a fake one, so the tests never call Supabase
// and do not need environment variables.
vi.mock('../../auth/api/supabaseClient', () => ({
  supabase: { rpc: vi.fn() },
}))

function fakeRpc(result: { data: unknown; error: unknown }) {
  vi.mocked(supabase.rpc).mockResolvedValue(result as never)
}

const firstRow = {
  rank: 1,
  nickname: 'Lucia',
  tile_kind: 'thumb',
  tile_text: '',
  thumb_expression: 'happy',
  thumb_color: 'mustard',
  tile_color: 'blue',
  tile_style: 'flat',
  score: 10,
  is_me: false,
}

const myRow = {
  rank: 14,
  nickname: 'Mateo',
  tile_kind: 'text',
  tile_text: 'MR',
  thumb_expression: 'wink',
  thumb_color: 'teal',
  tile_color: 'plum',
  tile_style: 'outline',
  score: 5,
  is_me: true,
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('getDailyRanking', () => {
  it('calls the daily_ranking function with the game and the day', async () => {
    fakeRpc({ data: [], error: null })

    await getDailyRanking('cifras', '2026-12-17')

    expect(supabase.rpc).toHaveBeenCalledWith('daily_ranking', { game: 'cifras', date_key: '2026-12-17' })
  })

  it('passes the other game too', async () => {
    fakeRpc({ data: [], error: null })

    await getDailyRanking('letras', '2026-12-16')

    expect(supabase.rpc).toHaveBeenCalledWith('daily_ranking', { game: 'letras', date_key: '2026-12-16' })
  })

  it('returns each row with its rank, nickname, score and avatar', async () => {
    fakeRpc({ data: [firstRow], error: null })

    await expect(getDailyRanking('cifras', '2026-12-17')).resolves.toEqual([
      {
        rank: 1,
        nickname: 'Lucia',
        avatar: { kind: 'thumb', text: '', expression: 'happy', thumbColor: 'mustard', color: 'blue', style: 'flat' },
        score: 10,
        isMe: false,
      },
    ])
  })

  it('marks the row of the player with isMe', async () => {
    fakeRpc({ data: [firstRow, myRow], error: null })

    const ranking = await getDailyRanking('cifras', '2026-12-17')

    expect(ranking.map((entry) => entry.isMe)).toEqual([false, true])
    expect(ranking[1]).toMatchObject({
      rank: 14,
      nickname: 'Mateo',
      avatar: { kind: 'text', text: 'MR', expression: 'wink', thumbColor: 'teal', color: 'plum', style: 'outline' },
      score: 5,
    })
  })

  it('keeps the order of the database', async () => {
    const secondRow = { ...firstRow, rank: 2, nickname: 'Pablo', score: 7 }
    fakeRpc({ data: [firstRow, secondRow, myRow], error: null })

    const ranking = await getDailyRanking('cifras', '2026-12-17')

    expect(ranking.map((entry) => entry.rank)).toEqual([1, 2, 14])
  })

  it('never returns other fields that could come in the row', async () => {
    fakeRpc({ data: [{ ...firstRow, user_id: 'user-1', email: 'lucia@example.com' }], error: null })

    const [entry] = await getDailyRanking('cifras', '2026-12-17')

    expect(entry).not.toHaveProperty('user_id')
    expect(entry).not.toHaveProperty('email')
  })

  it('returns an empty list when nobody has played that day', async () => {
    fakeRpc({ data: [], error: null })

    await expect(getDailyRanking('letras', '2026-12-17')).resolves.toEqual([])
  })

  it('returns an empty list when there is no data', async () => {
    fakeRpc({ data: null, error: null })

    await expect(getDailyRanking('letras', '2026-12-17')).resolves.toEqual([])
  })

  it('throws the Supabase error', async () => {
    fakeRpc({ data: null, error: new Error('Network down') })

    await expect(getDailyRanking('cifras', '2026-12-17')).rejects.toThrow('Network down')
  })
})
