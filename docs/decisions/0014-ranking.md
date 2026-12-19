# 14. Rank players with a database function, by month and year

- Status: Accepted
- Date: 2026-12-19

## Context

[Issue #91](https://github.com/MatiCoding/calculetra/issues/91) adds a ranking of the players. It was planned as the ranking of the day, but a day is short: on most days many players get the same score in Cifras. While building it, it changed to the total of a **month** or a **year**, for Cifras, Letras or both games added up, so that playing every day, and playing both games, is what counts.

The ranking needs the results of every player, but the Row Level Security of `game_results` lets each player read only their own rows ([ADR 0012](0012-first-daily-result.md)), and anonymous visitors cannot read `profiles` ([ADR 0011](0011-profiles-table.md)). The ranking must also be visible without an account.

## Decision

A database function, `public.ranking(game text, period text, day date)`, gives the ranking.

- `game` is `cifras`, `letras` or `all` (both added up); `period` is `month` or `year`; `day` is any day inside it. Any other value returns an empty list.
- It adds up the points of each player in the period, numbers them with `row_number()` and returns the **top 10 and the row of the player who asks** if they are further down.
- **Ties**: whoever reached that total first (the time of their last result in the period) goes higher.
- Only players with at least one result in that game and period appear. With `all`, at least one in either game.
- It returns only the position, the nickname, the fields of the avatar, the points and `is_me`. Never `user_id`, email or `details`. `getRanking` in the app copies only those fields too.
- It is `security definer` with an empty `search_path`, like `delete_account`, and `execute` is granted to `anon` and `authenticated`. The tables keep their Row Level Security.
- The first version, `daily_ranking(game, date_key)`, was only on the developer branch; the migration `20261219100000_ranking.sql` drops it.
- On the page, the ranking is a card at the bottom of `/stats` with a podium, shown to everyone. After a game there is only a "Ver el ranking" link.

## Alternatives considered

- **A policy that lets everyone read `game_results`**: Row Level Security chooses rows, not columns, so anyone with the public key could read every `user_id`, the `details` and the history of each player.
- **A view of the totals**: views run with the rights of whoever made them and are harder to limit to "top 10 plus you"; a function with parameters is clearer.
- **The average instead of the total**: one game of 10 points would be first. The total rewards playing every day.
- **Ranking of the day**: many ties in Cifras and little to compare; it can come back as a third period if players ask for it.

## Consequences

- Anyone can see a player's nickname, avatar and total points of each month and year. The privacy page says so.
- The points are still sent by the browser, so someone could save a fake score. Limits on the score and only today's date are in the security issue planned before v1.0.0.
- The sum runs over all the rows of the period on every request. With many players it may need an index on `(game, date_key)` or a table of totals.
- Adding up both games favours Letras (up to 18 points a day) over Cifras (up to 10). It was accepted, to invite players to play both.
