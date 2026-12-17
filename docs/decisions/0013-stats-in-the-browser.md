# 13. Work out the stats in the browser

- Status: Accepted
- Date: 2026-12-17

## Context

[Issue #90](https://github.com/MatiCoding/calculetra/issues/90) adds a stats page: games played, total and average, current and best streak, a distribution and a calendar of each month, for each game. Since [ADR 0012](0012-first-daily-result.md) the `game_results` table has one row per player, game and day, so all of it can be worked out from those rows. The question is where.

## Decision

The stats page reads **all the rows of the player once** and works out everything in the browser.

- `getAccountHistory` in `src/results/api` makes one query (`game, date_key, score, details` of the user, oldest first) and splits the rows by game. Each row is checked like a saved result; a broken row is left out instead of breaking the page.
- The calculations are pure functions with tests: streaks, totals and groups in `src/domain` (no React, no Supabase), and `src/stats` puts them together for one game.
- Nothing about the stats is saved. A streak is counted every time the page opens.
- Streaks use the `date_key` days, turned into day numbers with `Date.UTC`, so two days in a row are always 1 apart, also when the clocks change. If today is not played yet, the streak that ended yesterday is still the current one (like Wordle).
- The distribution groups the score **before** the hints: in Cifras by how close the best number was (exact, 5 or less, 10 or less, further), in Letras by the word (18, 7-8, 5-6, 1-4 and 0). The score after hints would leave gaps (a 9-letter word with hints can give 12 to 17).
- The Row Level Security of `game_results` already lets a player read only their own rows, so the database does not change.

## Alternatives considered

- **Keep the streak in a column or table**: it would have to change every day and go back to 0 when someone stops playing, even if they never open the app, which needs a scheduled job. Counting it every time cannot get out of date.
- **A database view or function that returns the stats**: less data over the network, but the logic would be in SQL, harder to test, and one row per day is little data (about 730 rows after a year of both games).

## Consequences

- The page makes one request, and changing a stat is a change in TypeScript with unit tests.
- With many years of games the query would grow; then it can be limited (for example by month) or moved to a database function without changing the page.
- The daily leaderboard compares players, so it cannot read other players' rows from the browser: it will need its own decision.
