-- The ranking changes from "the day" to "the month or the year" (issue #91).
-- daily_ranking was only used on the developer branch: it goes away.
drop function if exists public.daily_ranking(text, date);

-- The ranking of a month or a year: the top 10 by total points and the row of the
-- player who asks, if they are further down. game is 'cifras', 'letras' or 'all'
-- (both games added up); period is 'month' or 'year'; day is any day inside it.
--
-- game_results keeps its RLS (each user only reads their own rows) and anon
-- cannot read profiles, so the ranking cannot be a normal select. This
-- function runs with the rights of its owner and returns only what the
-- ranking shows: never user_id, email or details.
create or replace function public.ranking(game text, period text, day date)
returns table (
  rank bigint,
  nickname text,
  tile_kind text,
  tile_text text,
  thumb_expression text,
  thumb_color text,
  tile_color text,
  tile_style text,
  score bigint,
  is_me boolean
)
language sql
stable
security definer
-- Empty search_path, like delete_account: every name is written with its schema.
set search_path = ''
as $$
  with bounds as (
    -- First day of the month or year, and the first day of the next one.
    select
      date_trunc(ranking.period, ranking.day::timestamp)::date as first_day,
      (date_trunc(ranking.period, ranking.day::timestamp)
        + case ranking.period when 'month' then interval '1 month' else interval '1 year' end)::date as next_first_day
  ),
  totals as (
    -- One row per player who played at least once in that game and period.
    select
      r.user_id,
      sum(r.score) as score,
      -- When they reached that total: the time of their last result.
      max(r.created_at) as reached_at
    from public.game_results r, bounds b
    where ranking.game in ('cifras', 'letras', 'all')
      and ranking.period in ('month', 'year')
      and (ranking.game = 'all' or r.game = ranking.game)
      and r.date_key >= b.first_day
      and r.date_key < b.next_first_day
    group by r.user_id
  ),
  ranked as (
    select
      -- Ties: whoever reached that total first goes higher.
      row_number() over (order by t.score desc, t.reached_at asc) as rank,
      p.nickname,
      p.tile_kind,
      p.tile_text,
      p.thumb_expression,
      p.thumb_color,
      p.tile_color,
      p.tile_style,
      t.score,
      -- auth.uid() is null for anonymous users: then nobody is "me".
      coalesce(t.user_id = (select auth.uid()), false) as is_me
    from totals t
    join public.profiles p on p.id = t.user_id
  )
  select *
  from ranked
  where ranked.rank <= 10 or ranked.is_me
  order by ranked.rank;
$$;

-- Everyone can see the ranking, with or without a session.
revoke execute on function public.ranking(text, text, date) from public;
grant execute on function public.ranking(text, text, date) to anon, authenticated;