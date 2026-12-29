# Architecture

This document explains how Calculetra is built and why: which systems it talks to, where the logic lives and which decisions shape the code. It is meant for anyone who clones the repository and wants to understand it without reading every folder.

It follows a reduced version of the [arc42](https://arc42.org) template: only the sections that are useful for a project of this size, keeping their original numbers.

## 1. Introduction and goals

Calculetra is a daily puzzle inspired by the Spanish TV show *Cifras y Letras*. Every day there is one numbers challenge (**Cifras**) and one letters challenge (**Letras**), the same for every player. Players can create an account and log in. The home page (`/`) shows the number of today's challenge and the games: in a carousel on wide screens, and on phones in a list that opens one card at a time; Cifras is played at `/cifras` and Letras at `/letras`. The header has the logo and, for logged-in players, a menu that opens from their avatar and nickname. The footer has the version of the app, which opens what is new in it. The account page `/account` shows a profile card and the account options in tabs. The app is in Spanish and English, and a menu with flags in the header changes the language. The rules of the games are in [`docs/rules/cifras.md`](rules/cifras.md) and [`docs/rules/letras.md`](rules/letras.md).

### Quality goals

| Quality goal | What it means in Calculetra |
| --- | --- |
| Same challenge for everyone, without a server | Every player gets the same numbers and target on the same day. The challenge is calculated in the browser from the date, so no server or database is needed to play. |
| Testable game logic | The rules of the game live in plain TypeScript functions with no React and no network, so every rule can be checked with fast unit tests. |
| Replaceable backend | Only `src/auth` knows about Supabase. Changing provider should not require changes in the components. |

## 3. Context

```mermaid
flowchart LR
    player(["Player"])
    browser["Calculetra<br/>React app in the browser"]
    cloudflare["Cloudflare Workers<br/>static assets"]
    supabase[("Supabase Auth")]
    db[("Supabase database<br/>delete_account function, profiles,<br/>game_results, ranking function")]

    player -->|plays and logs in| browser
    cloudflare -->|HTML, JS and CSS| browser
    browser -->|sign up, log in, log out, session, password reset| supabase
    browser -->|delete account| db
    browser -->|read and change profiles| db    
    browser -->|read and save the daily result| db
    browser -->|read all the results, for the stats| db
    browser -->|read the ranking, also without a session| db
```

| Partner | What goes between it and the app |
| --- | --- |
| Player | Uses the app in a browser. The game works without an account: then today's result is kept only in the browser's `localStorage`. |
| Cloudflare Workers | Serves the static build (`dist/`) with the security headers in `public/_headers`. Every page, including `/login` or `/signup`, is answered with `index.html` (`not_found_handling` in `wrangler.jsonc`) so the router in the browser can handle it. Each published release is deployed by the Deploy workflow (see [ADR 0010](decisions/0010-hosting-cloudflare.md)); merges into main are not deployed on their own. |
| Supabase Auth | Accounts with email and password, called directly from the browser through `@supabase/supabase-js`. It also sends the account emails, in the language that the app saves in each account. See [ADR 0001](decisions/0001-backend-supabase.md). |
| Supabase database | Has the function `delete_account()`, that lets a logged-in user delete their own account, because the browser key cannot delete users (see [ADR 0006](decisions/0006-delete-account.md)), the `profiles` table with the nickname and the avatar of every player (see [ADR 0011](decisions/0011-profiles-table.md)), and the `game_results` table with the first result of each day of every player (see [ADR 0012](decisions/0012-first-daily-result.md)). The SQL is in `supabase/migrations/` and is run by hand in the Supabase SQL Editor. The stats page reads all the rows of the player from `game_results` and works out everything in the browser (see [ADR 0013](decisions/0013-stats-in-the-browser.md)). The function `ranking(game, period, day)` gives the top 10 of a month or a year, and the row of the player who asks, to anyone, also without a session: it runs with its owner's rights and returns only position, nickname, avatar, points and whether the row is yours (see [ADR 0014](decisions/0014-ranking.md)). |

The daily challenge does not come from any server: see the seeded random in section 4.

## 4. Solution strategy

- **Pure domain logic in `src/domain`.** Generating the challenge, applying an operation, the game state and the score are plain functions. They do not import React or Supabase, so they are easy to test and reuse.
- **Game state as a reducer.** `gameReducer` in `src/domain/cifras/game.ts` receives the current state and an action (`selectTile`, `selectOperator`, `undo`, `reset`, `finish`) and returns the new state. `NumbersGame` only calls it with `useReducer` and draws the result.
- **Seeded random from the date.** `getDailyChallenge` turns the date in the `Europe/Madrid` time zone (for example `2026-10-16`) into a seed with a hash (FNV-1a), and uses it in a seeded generator (Mulberry32). Same date, same seed, same challenge, wherever the player is. The challenge changes at midnight Madrid time. Both live in `src/domain/shared` and both games use them; Letras adds `letras-` before the date (`letras-en-` in English), so its letters do not depend on the Cifras numbers and each language has its own.
- **Provider wrapped in `src/auth`.** Components use `useAuth()` and the app's own `AuthUser` type, never Supabase directly. See [ADR 0001](decisions/0001-backend-supabase.md).
- **Profiles wrapped in `src/profile/api`.** Components get the profile of the logged-in player with `useMyProfile()` and save it with `updateProfile()`, never with Supabase directly. `ProfileProvider` loads it once and shares it, so the header changes as soon as the Perfil tab saves. See [ADR 0011](decisions/0011-profiles-table.md).
- **Daily results in `src/results`.** Only the first result of each day counts. `storedResult.ts` checks any saved value before using it, `localResult.ts` keeps it in `localStorage` without an account, `api/results.ts` reads and saves it in the account, and `useDailyResult` / `useDailyScreen` choose which one the game pages use. When a session starts, `useUploadLocalResults` moves today's result from the browser to the account if the account has none. Games played after that are practice and are not saved. See [ADR 0012](decisions/0012-first-daily-result.md). Letras in a language other than Spanish is always practice: its page never asks for a result or saves one.
- **Every text in `src/i18n`.** Components take their texts from `t()`, the function that `useTranslation()` gives, and never write them. Errors and messages between pages are keys, translated when they are drawn. The language is the one the player chose (kept in `localStorage`), or the one of the browser. It is also saved in the account (`useAccountLanguage`), because the email templates of Supabase read it. See [ADR 0015](decisions/0015-translations.md).
- **Stats worked out in the browser.** `/stats` reads every result of the player once (`getAccountHistory`) and works out the rest with pure functions: streaks, totals and groups in `src/domain`, and `src/stats` puts them together for one game. Nothing about the stats is saved: a streak is never out of date because it is counted every time. See [ADR 0013](decisions/0013-stats-in-the-browser.md).
- **One source for the version.** `vite.config.ts` reads the version from `package.json` and Vite writes it in place of `__APP_VERSION__`, which only `src/config/version.ts` uses. The footer shows it, and `VersionDialog` shows the notes of that version from `src/config/releaseNotes.ts`, in both languages and shorter than the changelog. A test fails if the current version has no notes.
- **Ranking through a database function.** The ranking needs other players' results, which Row Level Security hides, so the browser calls `ranking()` (`getRanking` in `src/results/api/ranking.ts`, `useRanking` for the components). It adds up the points of the period in SQL and sends only what the podium and the list show. See [ADR 0014](decisions/0014-ranking.md).
- **Build-time feature flags.** `VITE_UNDER_CONSTRUCTION` is read when Vite builds the app. With the flag on, only the "under construction" page is shipped; the game is not even in the bundle.
- **Letras dictionaries out of the bundle.** There is one word list for each language, a text file in `public/letras/` generated by `scripts/build-words.js`, and only the one of the current language is downloaded, when `/letras` opens. See [ADR 0008](decisions/0008-letras-dictionary.md).

## 5. Building blocks

```mermaid
flowchart TD
    entry["main.tsx, Root.tsx, App.tsx<br/>entry, router and routes"]
    components["components/<br/>screens and UI"]
    domain["domain/cifras, letras, shared<br/>game logic"]
    authContext["auth/context/<br/>AuthProvider, useAuth"]
    authForms["auth/signUp, auth/logIn, auth/password<br/>validation and error messages"]
    authApi["auth/api/<br/>Supabase client and calls"]
    profile["profile/<br/>nickname and avatar rules, useProfile"]
    profileContext["profile/context/<br/>ProfileProvider, useMyProfile"]
    profileApi["profile/api/<br/>profiles table calls"]    
    results["results/<br/>daily result: checks, localStorage, hooks"]
    resultsApi["results/api/<br/>game_results table calls"]
    stats["stats/<br/>stats of one game"]
    config["config/<br/>feature flags"]
    hooks["hooks/<br/>shared React hooks"]
    i18n["i18n/<br/>languages, texts, t()"]
    supabaseLib[("@supabase/supabase-js")]

    entry --> components
    entry --> authContext
    entry --> profileContext
    entry --> config
    components --> domain
    components --> authContext
    components --> authForms
    components --> hooks
    entry --> i18n
    components --> i18n
    authContext --> i18n
    authApi --> i18n
    authForms --> i18n
    profile --> i18n
    domain --> i18n
    stats --> i18n
    config --> i18n
    authContext --> authApi
    authApi --> supabaseLib
    authForms --> supabaseLib
    components --> profile
    components --> profileContext
    profileContext --> authContext
    profileContext --> profile
    profile --> profileApi
    profileApi --> authApi    
    entry --> results
    components --> results
    results --> authContext
    results --> resultsApi
    resultsApi --> authApi
    components --> stats
    stats --> domain
    stats --> results
```

| Block | Responsibility | Depends on |
| --- | --- | --- |
| `main.tsx`, `Root.tsx`, `App.tsx` | Start React, set up the `LanguageProvider`, choose between the "under construction" page and the app, set up the router, the `AuthProvider` and the `ProfileProvider`, and define the routes (`/` with the game carousel, `/cifras`, `/letras`, `/signup`, `/login`, `/account`, `/stats`, `/forgot-password`, `/reset-password`, `/privacy`, 404). The Cifras and Letras pages show today's saved result or the game, and upload the result played without an account when a session starts. In a language other than Spanish, the Letras page is only the practice game. | `components`, `auth/context`, `profile/context`, `results`, `config`, `i18n` |
| `components/` | One folder per component with its `.tsx`, CSS Module and test. `HomePage` shows the Letras, Cifras and Más retos cards in a carousel, or with `GameList` as a list that opens one card at a time on phones; `FloatingTiles` draws the number and letter tiles behind it; `NumbersGame` and `LettersGame` are the games and `BackToGames` the link back to the home page, which starts the exit of the game; `magnet.ts` has the timings of the circles that the games use in their entrance and their exit; `Header` has the logo and, on the right, `LanguageMenu` (the flag that opens the list of languages, also in the corner of the log in, sign up and 404 pages) and `UserMenu` (the avatar and nickname, or the email if the profile cannot be loaded, that open a menu with the account, the stats and log out) or the links to the stats and to log in without an account; on `/account` it shows the stats and log out instead of the menu, and on `/privacy` only the logo and the language; `Footer` has the version, which opens `VersionDialog`, and the links to the privacy page and GitHub; `SignUpForm`, `LogInForm`, `AccountPage` (with ProfileCard, AccountSummary, ProfileForm and the AccountIcon icons, in tabs), `ForgotPasswordForm`, `ResetPasswordPage`, `NewPasswordForm`, `ChangeEmailForm` and `DeleteAccountForm` use the account; `NoticeDialog` shows, in a dialog, a message left by another page. `ProviderLogo` draws the Google and GitHub logos for `SocialButtons` and the profile card. `Avatar` draws a player's avatar (a Thumbs character from DiceBear or up to 3 letters, on a colour of `avatarPalette.ts`) at any size. `SavedResult` shows today's result when a game opens, `GameCover` keeps the game's colour on screen while the page waits for it, `NextChallenge` counts down to the next letters, and `Practice` has the tag and the notes of practice games. `StatsPage` is `/stats`: a tab per game with the streak band (and its `Flame`), the numbers, the month calendar (`StatsCalendar`) and the distribution (`ScoreChart`), or a message to log in, and `Ranking` under all of it. `Ranking` has its own choice of game (Cifras, Letras or both) and period (month or year), arrows (`Chevron`, shared with the calendar), the podium and the list. `RankingLink` is the "Ver el ranking" link that the game pages put under a finished game (the games leave room for it with their `afterResult` prop) and under `SavedResult`. | `domain`, `auth`, `profile`, `results`, `stats`, `i18n` |
| `domain/cifras/` | Challenge generation and number, operations, game reducer, score and the groups of the stats distribution (`distributionCifras.ts`). | `domain/shared` |
| `domain/letras/` | Daily letters from the weighted bags of each language, word checks (normalize, can it be built, can it be sent), dictionary loading, game reducer, score and the groups of the stats distribution (`distributionLetras.ts`). | `domain/shared`, `i18n` (only the list of languages) |
| `domain/shared/` | The seeded random (`hashString`, `createRandom`), `getDateKey` (the date in Madrid), and for the stats: streaks (`streak.ts`, with days counted in UTC so clock changes do not matter), totals and groups (`stats.ts`) and the boxes of a month (`calendar.ts`). | Nothing |
| `auth/api/` | The Supabase client and the functions `signUp`, `logIn`, `logOut`, `resetPassword`, `updatePassword`, `changeEmail`, `saveAccountLanguage`, `deleteAccount`, `getCurrentUser` and `onAuthChange`. Turns Supabase's user into `AuthUser` (email, whether it has a password, how it logs in, when it was created and the language of its emails). | `@supabase/supabase-js`, `i18n` |
| `auth/context/` | `AuthProvider` keeps the current user and `useAuth()` gives it to components. It also keeps the language of the app in the account, with `useAccountLanguage`. | `auth/api`, `i18n` |
| `profile/context/` | `ProfileProvider` loads the profile of the current user with `useProfile` (and forgets it when the user logs out or changes), and `useMyProfile()` gives it, and `setProfile` to replace it after saving, to the header and the account page. | `auth/context`, `profile` |
| `results/` | The first result of the day: `DailyResult` and the checks of a saved value (`storedResult.ts`), keeping it in `localStorage` (`localResult.ts`), uploading it when a session starts (`uploadLocalResults.ts`) and the hooks `useDailyResult`, `useDailyScreen` and `useUploadLocalResults`. `useAccountHistory` reads every result of the player for the stats page, and `useRanking` the ranking of a game and period. | `results/api`, `auth/context`, `domain/shared` |
| `results/api/` | `getAccountResult` and `saveAccountResult` on the `game_results` table. A second save of the same day (error `23505`) returns the one already saved. `getAccountHistory` reads all the results of a player in one query, split by game. `getRanking` (`ranking.ts`) calls the `ranking` function and turns each row into a `RankingEntry`, copying only the fields it knows. | `auth/api` |
| `stats/` | `gameStats` (games played, points, average, streaks and the score of each day of one game) and `distributionOf` (the bars of the chart with the keys of their names). `rankingPeriod.ts` moves between months and years for the arrows of the ranking, from the month of the first challenge (`FIRST_DAY`). | `domain`, `results`, `i18n` |
| `auth/signUp/`, `auth/logIn/`, `auth/password/` | Form validation and turning Supabase errors into the key of the text to show. | `@supabase/supabase-js` (only its error helpers), `i18n` |
| `config/` | Feature flags read from environment variables, the version of the app (`version.ts`) and what is new in each version, in every language (`releaseNotes.ts`). | `i18n` (only the list of languages) |
| `i18n/` | The list of languages (`languages.ts`), the texts of each one (`texts/`), `translate.ts` with the gaps and the plurals, `RichText` for the texts with a link or a bold word inside, dates and numbers (`format.ts`) and the first language of a visit (`firstLanguage.ts`). `LanguageProvider` keeps the current language, saves the one the player chooses and sets `<html lang>`; `useTranslation()` gives `t`, `language` and `setLanguage`. | Nothing |
| `hooks/` | React hooks shared by several components, such as `useMediaQuery`, which tells whether a media query (for example the phone width) matches. | React |

The arrow from `auth/signUp`, `auth/logIn` and `auth/password` to Supabase is not a break of the rule in section 4: they only use Supabase's error helpers, and they are still inside `src/auth`.

## 8. Cross-cutting concepts

### Testing

- Tests use [Vitest](https://vitest.dev) and live next to the file they test (`game.ts` and `game.test.ts`).
- Domain tests run in Node, with no browser and no network.
- Component tests use [Testing Library](https://testing-library.com) in a `jsdom` environment, chosen per file with `// @vitest-environment jsdom`. They find elements by role and label, as a user would.
- `tests/production-build.test.ts` builds the app and checks that the feature flag ships only the right page.
- CI (GitHub Actions, `.github/workflows/ci.yml`) runs `npm run lint`, `npm test` and `npm run build` on every push to `developer` and on every pull request to `main`.
- jsdom has no `matchMedia`. Tests that need it call `fakeMatchMedia` from `src/test/`, with `true` or `false` for every query, or with a function that answers each query on its own.
- Without a `LanguageProvider` the app is in Spanish, so tests do not need one. `InEnglish` from `src/test/inEnglish.tsx` shows a component in English.
- `src/AppEnglish.test.tsx` opens the pages in English and fails if it finds a Spanish text.
- `src/test/fakeUser.ts` builds an AuthUser for tests; pass only the fields the test cares about.
- `src/test/fakeProfile.ts` builds a Profile for tests, with the avatar fields apart: `fakeProfile({ nickname: 'ana' }, { color: 'plum' })`.
- A test that renders `AccountPage` or `Header` without faking `useMyProfile` must wrap them in `ProfileProvider` (the whole app gets it in `Root`).
- A test that renders `AccountPage` (or the whole app) must `vi.mock` `src/profile/api/profile`. If it does not, it loads the Supabase client, which fails in CI because there are no keys.
- In the same way, a test that renders the whole app must `vi.mock` `src/results/api/results` and `src/results/api/ranking`.
- `StatsPage` tests fake `useAccountHistory` and pass `today`, so they choose the history and the day. They replace `Ranking` with a stand-in; `Ranking` tests fake `useRanking` and `useAuth`.

### Accessibility

- Selected numbers and operators use `aria-pressed`, so screen readers announce which one is selected.
- Groups and lists of the game have an `aria-label` in the language of the app (`Números`, `Operaciones`, `Pasos`, `Resultado`).
- Decorative elements use `aria-hidden="true"`.
- Form fields have a `<label>`, errors use `role="alert"` and confirmations use `role="status"`.
- Animations are turned off with `prefers-reduced-motion: reduce`.
- In the home carousel the dots use `aria-current` for the card in the middle, and the cards that cannot be played yet use `aria-disabled`.
- In the list of games on phones, each row is a button inside a heading, with `aria-expanded` and `aria-controls`, and the closed cards are `inert`, so their content cannot get the focus.
- The account page follows the ARIA tabs pattern: `role="tablist"`, `"tab"` and `"tabpanel"`, `aria-selected` and `aria-controls`, only the selected tab can get the focus with Tab, and the arrow keys, Home and End move between tabs.
- The user menu follows the ARIA menu button pattern: `aria-haspopup="menu"` and `aria-expanded` on the button, `role="menu"` and `"menuitem"`. The focus goes to the first option when it opens, the arrow keys, Home and End move between options, and Escape closes it and gives the focus back to the button.
- The language menu follows the same pattern, with `role="menuitemradio"` and `aria-checked` for the current one. Each language is written in its own language, with its `lang`, and the flags are decorative.
- `<html lang>` changes with the language, so screen readers use the right voice.
- An avatar is `role="img"` with the name `Avatar de <nickname>`. Where the nickname is next to it, or it is only a sample in an option, it is `aria-hidden`.

### Styling

- Each component has its own [CSS Module](https://github.com/css-modules/css-modules) (`Component.module.css`), so class names do not clash. `auth/signUp`, `auth/logIn` and `auth/password` share `components/AuthForm.module.css`; the buttons of the account forms use `components/buttons.module.css`.
- Global styles and colour tokens (`--color-bg`, `--color-number`, `--color-accent`…) are defined in `src/index.css`. Most components use them.
- The font is Inter, loaded with `@fontsource-variable/inter`.

### Environment variables and feature flags

Vite reads variables that start with `VITE_` from `.env` files and replaces them in the code at build time. They are declared in `src/vite-env.d.ts`.

| Variable | Used for | If it is missing |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL | `supabaseClient.ts` throws an error and the app does not start. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase public key | Same as above. |
| `VITE_UNDER_CONSTRUCTION` | Feature flag: show only the "under construction" page | The flag is off and the app is shown. Only the exact value `true` turns it on. |

Locally the values go in `.env` (copy `.env.example`); in production they are GitHub repository variables that the Deploy workflow passes to the build. Both are public values in the browser bundle; the Supabase secret key must never be used here (see [ADR 0001](decisions/0001-backend-supabase.md)).

## 9. Decisions

Decisions are recorded as ADRs in [`docs/decisions/`](decisions/README.md).

| # | Decision | Status |
| --- | --- | --- |
| 0001 | [Use Supabase as the backend](decisions/0001-backend-supabase.md) | Accepted |
| 0006 | [Delete accounts with a database function](decisions/0006-delete-account.md) | Accepted |
| 0011 | [Keep nicknames and avatars in a profiles table](decisions/0011-profiles-table.md) | Accepted |
| 0012 | [Save only the first result of each day](decisions/0012-first-daily-result.md) | Accepted |
