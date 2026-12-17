-- The ranking of one game and day (issue #91): the top 10 and the row of the
-- player who asks, if they are further down.
--
-- game_results keeps its RLS (each user only reads their own rows) and anon
-- cannot read profiles, so the ranking cannot be a normal select. This
-- function runs with the rights of its owner and returns only what the
-- ranking shows: never user_id, email or details.
create or replace function public.daily_ranking(game text, date_key date)
returns table (
  rank bigint,
  nickname text,
  tile_kind text,
  tile_text text,
  thumb_expression text,
  thumb_color text,
  tile_color text,
  tile_style text,
  score integer,
  is_me boolean
)
language sql
stable
security definer
-- Empty search_path, like delete_account: every name is written with its schema.
set search_path = ''
as $$
  with ranked as (
    select
      -- Ties: whoever saved the result first goes higher.
      row_number() over (order by r.score desc, r.created_at asc) as rank,
      p.nickname,
      p.tile_kind,
      p.tile_text,
      p.thumb_expression,
      p.thumb_color,
      p.tile_color,
      p.tile_style,
      r.score,
      -- auth.uid() is null for anonymous users: then nobody is "me".
      coalesce(r.user_id = (select auth.uid()), false) as is_me
    from public.game_results r
    join public.profiles p on p.id = r.user_id
    -- daily_ranking.game is the parameter; r.game is the column.
    where r.game = daily_ranking.game
      and r.date_key = daily_ranking.date_key
  )
  select *
  from ranked
  where ranked.rank <= 10 or ranked.is_me
  order by ranked.rank;
$$;
-- Everyone can see the ranking, with or without a session.
revoke execute on function public.daily_ranking(text, date) from public;
grant execute on function public.daily_ranking(text, date) to anon, authenticated;