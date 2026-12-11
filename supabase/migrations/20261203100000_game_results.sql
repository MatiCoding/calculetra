create table public.game_results (
  id bigint generated always as identity primary key,

  -- Deleting the account deletes its results too.
  user_id uuid not null references auth.users (id) on delete cascade,

  game text not null
    check (game in ('cifras', 'letras')),

  -- The day of the challenge, Madrid time (getDateKey).
  date_key date not null,

  score integer not null
    check (score >= 0),

  -- Cifras: { target, best, hintsUsed }. Letras: { word, isValid, hintsUsed }.
  details jsonb not null,

  created_at timestamptz not null default now(),

  -- Only the first result of each day counts.
  constraint game_results_one_per_day unique (user_id, game, date_key)
);

-- Row Level Security: without a policy that allows it, nobody can do anything.
alter table public.game_results enable row level security;

-- Each user only sees their own results (the ranking will come in its own issue).
create policy "Users can read their own results"
  on public.game_results for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- A user can only save results for themselves.
create policy "Users can save their own results"
  on public.game_results for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- No update or delete policies: a saved result can never change.
-- Supabase lets the browser key do everything on new tables, so we take it back:
-- anonymous users get nothing, and signed-in users can only read and insert these columns (id and created_at are always set by the database).
revoke all on public.game_results from anon;
revoke insert, update, delete on public.game_results from authenticated;
grant insert (user_id, game, date_key, score, details)
  on public.game_results to authenticated;