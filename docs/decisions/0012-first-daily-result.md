# 12. Save only the first result of each day

- Status: Accepted
- Date: 2026-12-11

## Context

[Issue #89](https://github.com/MatiCoding/calculetra/issues/89) is the first step of the stats: the daily leaderboard and the personal stats that come next need the results of every player. Calculetra is a daily challenge, the same for everyone, so:

- A player could play many times and keep only the best result, which would not be fair in a leaderboard.
- The game works without an account, and many players will play once before they create one.
- A computer can be shared: a result played without an account must not end up in someone else's account later.

## Decision

Only the **first result of each day** of each game counts, and it is never changed.

- The results are in the `public.game_results` table: `user_id` (references `auth.users(id)` with `on delete cascade`), `game` (`cifras` or `letras`), `date_key` (the day in Madrid, like the challenge), `score`, `details` (`jsonb`: target, best number and hints in Cifras; word, whether it is valid and hints in Letras) and `created_at`.
- A unique constraint on `(user_id, game, date_key)` keeps one result a day. The app treats its error (`23505`) as "already saved" and reads the result that is there.
- Row Level Security: a player can only read and insert their own results. Nobody can update or delete them from the browser (only the cascade when the account is deleted), `anon` has no access, and `insert` is granted only on the columns the app sends.
- Without an account, the result is kept only in the browser's `localStorage`, one key per game (`calculetra:result:<game>`). A value from another day, or one that is broken, is deleted when it is read.
- When a session starts, today's result in the browser goes up to the account if the account has none for that game, and then it is deleted from the browser in both cases.
- With an account, results are saved only in the account, not in the browser too, so a shared computer does not keep them.
- After the first result, the player can keep playing: those games are practice, they are marked as such and they are not saved.
- The SQL is in `supabase/migrations/` and is run by hand in the Supabase SQL Editor. The app reads and writes results only through `src/results/api`.

## Alternatives considered

- **Keep the best result of the day**: more fun for one player, but the leaderboard would reward playing many times, and the challenge would no longer be the same for everyone.
- **Keep every game**: more data for stats, but the leaderboard would still need a rule to pick one, and most of the rows would be practice.
- **Calculate the score on a server**: the browser sends the score now, so a player who knows how could send a fake one. A server function would stop it, but it is not worth it while the players are testers. It can come later without changing the table.

## Consequences

- The stats and the leaderboard can read `game_results` directly: there is never more than one row per player, game and day.
- A player who plays without an account on one device and logged in on another can have two different first results for the same day; the account keeps its own.
- The migration has to be run in every Supabase project. Without it, results cannot be saved in the account.
- A new game needs its value in the `game` check, its `details` check in `storedResult.ts` and its own key in `localStorage`.
