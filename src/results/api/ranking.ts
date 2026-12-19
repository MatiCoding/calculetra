import { supabase } from '../../auth/api/supabaseClient'
import type { Avatar, AvatarColor, ThumbExpression } from '../../profile/avatar'
import type { Game } from '../storedResult'
// The ranking can be of one game or of both added up ('all').
export type RankingGame = Game | 'all'
export type RankingPeriod = 'month' | 'year'

// One row of the ranking: what daily_ranking returns, never the user id.
export type RankingEntry = {
  rank: number
  nickname: string
  avatar: Avatar
  score: number
  isMe: boolean // The row of the player who asked (always false without a session).
}

type RankingRow = {
  rank: number
  nickname: string
  tile_kind: Avatar['kind']
  tile_text: string
  thumb_expression: ThumbExpression
  thumb_color: AvatarColor
  tile_color: AvatarColor
  tile_style: Avatar['style']
  score: number
  is_me: boolean
}

function toEntry(row: RankingRow): RankingEntry {
  return {
    rank: row.rank,
    nickname: row.nickname,
    avatar: {
      kind: row.tile_kind,
      text: row.tile_text,
      expression: row.thumb_expression,
      thumbColor: row.thumb_color,
      color: row.tile_color,
      style: row.tile_style,
    },
    score: row.score,
    isMe: row.is_me,
  }
}

// The top 10 by total points of the month or year that holds `day`, plus the row of the player if they are further down.
// game_results cannot be read directly (RLS), so it calls the database function.
export async function getRanking(game: RankingGame, period: RankingPeriod, day: string): Promise<RankingEntry[]> {
  const { data, error } = await supabase.rpc('ranking', { game, period, day })
  if (error) throw error
  return ((data ?? []) as RankingRow[]).map(toEntry)
}