# Contributing to Calculetra

Thanks for wanting to help! This guide explains how to propose a change. To understand what the project is and how it is built, read the [README](README.md) and the [architecture document](docs/architecture.md) first.

## Reporting a bug or proposing a feature

Use the issue templates when you open a [new issue](https://github.com/MatiCoding/calculetra/issues/new/choose):

- **Bug report**: something does not work as expected. Explain what happened, the steps to reproduce it and what you expected instead.
- **Feature request**: a new feature or an improvement. Explain what you want and how we will know it is done (acceptance criteria).

Please open an issue before starting any non-trivial change, so we can agree on it before you spend time on the code. The maintainer adds the area labels (`cifras`, `letras`, `core`, `infra`, `documentation`).

## Workflow

The repository has two long-lived branches:

- `main` only receives changes that are finished and ready to be published, from `developer` or from a hotfix. Merging into `main` does not deploy anything: production is the latest published release (see [Releases](#releases)).
- `developer` is where changes are integrated before they go to `main`.

To propose a change:

1. [Fork the repository](https://github.com/MatiCoding/calculetra/fork) and clone **your fork**:

   ```bash
   git clone https://github.com/<your-user>/calculetra.git
   cd calculetra
   ```

2. Add the original repository as `upstream`, so you can bring in new changes:

   ```bash
   git remote add upstream https://github.com/MatiCoding/calculetra.git
   ```

3. Create your branch from the latest `developer`. Name it `<type>/<issue>-<short-description>`:

   ```bash
   git fetch upstream
   git switch -c feat/42-letters-board upstream/developer
   ```

4. Commit your changes (see [Commit messages](#commit-messages)), push the branch to your fork and open a pull request **to `developer`**:

   ```bash
   git push -u origin feat/42-letters-board
   ```

5. If `developer` moves on while you work, merge it into your branch:

   ```bash
   git fetch upstream
   git merge upstream/developer
   ```

If your change is something a player will notice, add a line to the `[Unreleased]` section of [`CHANGELOG.md`](CHANGELOG.md) in the same pull request (under `### Added`, `### Changed` or `### Fixed`). Internal changes such as tests, CI or refactors do not need one.

CI runs four separate checks on every pull request: `lint`, `test`, `build` and `docs`. They run in parallel, so one failing does not hide the others, and each one shows its own result on the pull request. A pull request needs all four green before it is merged. Pushing a new commit cancels the run still in progress for the same branch.

### Merging into main

The maintainer merges `developer` into `main` when the changes in it are finished and ready to be published. It does not have to be a release:

1. Open a pull request from `developer` to `main` with a title that summarizes what it brings, for example `Merge session security changes`.
2. Merge it when CI is green. The version and `CHANGELOG.md` do not change: the entries stay under `[Unreleased]` until the next release.
3. Bring `main` back into `developer` (`git switch developer && git merge main && git push`).

Several merges can go into `main` before a release. The reasons are in [ADR 0005](docs/decisions/0005-merge-without-release.md).

### Hotfixes

Only for an urgent bug in production: create the branch from `main` and open the pull request to `main`. After it is merged, `main` is merged into `developer` so both branches have the fix.

A hotfix is a patch release (for example `v0.1.1`): add the fix under `### Fixed` in `CHANGELOG.md`, and add the `chore: release vX.Y.Z` commit (steps 1–4 of [Releases](#releases)) to the hotfix branch itself, so the hotfix pull request is the release. Then tag, publish and merge back as in steps 5–7. The release also includes any unreleased changes already in `main`.

## Releases

Releases are made by the maintainer, when they decide to publish what is in `main`. Versions follow [Semantic Versioning](https://semver.org/). The reasons are in [ADR 0002](docs/decisions/0002-versioning-and-releases.md) and [ADR 0005](docs/decisions/0005-merge-without-release.md).

### Which version

- **Minor** (`0.2.0`): a milestone is complete or there are new features.
- **Patch** (`0.1.1`): only fixes to the published version, including hotfixes.
- **Major** (`1.0.0`): reserved for when Cifras and Letras are stable.

A version without a suffix is a normal release and is marked as *Latest* on GitHub. Only test versions with a suffix (`v1.0.0-rc.1`, `v0.4.0-beta.1`) are published as a *pre-release*: they are tagged on `developer`, tested on a preview URL from `npx wrangler versions upload` and never merged into `main`.

### Steps

1. On `developer`, set the new version in `package.json` and `package-lock.json` without creating a commit or a tag:

   ```bash
   npm version 0.2.0 --no-git-tag-version
   ```

2. In `CHANGELOG.md`:
   - Rename `## [Unreleased]` to `## [0.2.0] - YYYY-MM-DD` and add a new, empty `## [Unreleased]` above it.
   - Update the links at the bottom: `[Unreleased]` compares from the new tag, and the new version compares with the previous one.

   ```md
   [Unreleased]: https://github.com/MatiCoding/calculetra/compare/v0.2.0...HEAD
   [0.2.0]: https://github.com/MatiCoding/calculetra/compare/v0.1.0...v0.2.0
   ```

3. In `src/config/releaseNotes.ts`, add the new version at the top of `RELEASE_NOTES`, with its date and a short summary of the changes, each line in Spanish and in English (`{ es: '…', en: '…' }`). It is what players see when they press the version in the footer. A test fails if the version in `package.json` has no notes.

4. Commit these files as `chore: release v0.2.0`, push and open a pull request from `developer` to `main` titled `Release v0.2.0`. Merge it when CI is green.

5. Tag the merge on `main` with an annotated tag and push the tag (`git push` does not push tags):

   ```bash
   git switch main
   git pull
   git tag -a v0.2.0 -m "v0.2.0: <short summary>"
   git push origin v0.2.0
   ```

6. On GitHub, go to **Releases → Draft a new release**, choose the tag, use the version as the title and paste only that version's section of the changelog. Leave *Set as a pre-release* unchecked and publish it.

7. Bring `main` back into `developer`:

   ```bash
   git switch developer
   git merge main
   git push
   ```

Publishing the release in step 6 is what deploys it: the **Deploy** workflow builds that tag and deploys it to Cloudflare with Wrangler and the **Docs** workflow publishes the documentation site. Merging into `main` deploys nothing on its own, and pre-releases are never deployed to production.

### Deploying an older version

To go back to a previous version, open **Actions → Deploy → Run workflow** on GitHub and enter its tag (for example `v0.8.0`). It deploys that tag to production without changing `main`. Then fix the problem and publish a new patch release.
Tags up to v0.7.0 were hosted on Vercel and cannot be deployed this way.

## Commit messages

Commits follow [Conventional Commits](https://www.conventionalcommits.org): `<type>(<optional scope>): <description>`, in English, in the imperative ("add", not "added") and without a final period.

| Type       | When to use it                                   | Example                                         |
| ---------- | ------------------------------------------------ | ----------------------------------------------- |
| `feat`     | A new feature                                    | `feat: calculate score`                         |
| `fix`      | A bug fix                                        | `fix: draw each number at most once`            |
| `style`    | Visual changes: CSS, layout, animations          | `style(cifras): show selected tile and operator`|
| `refactor` | Code changes that do not change behaviour        | `refactor: group auth files into folders`|
| `test`     | Adding or changing tests only                    | `test: expect no repeat numbers`                |
| `docs`     | Documentation only                               | `docs: add game rules`                          |
| `ci`       | Changes to the GitHub Actions workflows          | `ci: run checks on pull requests to developer`  |
| `chore`    | Anything else (config, dependencies, comments)   | `chore: add VITE_UNDER_CONSTRUCTION to .env.example` |

Reference the issue in the commit body: `Refs #42` while you are working on it, and `Closes #42` in the last commit. GitHub closes the issue when that commit reaches `main`, even if it has not been released yet. Note that `Closes #42` in the description of a pull request to `developer` does **not** close the issue.

## Before opening a pull request

Run the same checks as CI (Node.js 22 or later):

```bash
npm ci
npm run lint
npm test
npm run build
npm run docs:build
```

If any of them fails, CI will fail too. See [Available scripts](README.md#available-scripts) in the README for what each command does.

## Code conventions

- **Game logic** goes in `src/domain`, as plain TypeScript with no React imports, and every module has its tests next to it (`score.ts` → `score.test.ts`).
- **New components** go in their own folder, `src/components/Name/`, with `Name.tsx`, a test in `Name.test.tsx` and its styles in a CSS Module, `Name.module.css`.
- Tests use [Vitest](https://vitest.dev), and components are tested with [Testing Library](https://testing-library.com).
- For testing, accessibility and styling details, see [Cross-cutting concepts](docs/architecture.md#8-cross-cutting-concepts) in the architecture document.

## Texts and languages

The app is in Spanish and English. Every text the player sees is in [`src/i18n/texts/`](src/i18n/texts/), one file for each language, and never in a component. That includes buttons, errors, titles and the names for screen readers (`aria-label`). The only exception is the notes of each version, which are in `src/config/releaseNotes.ts`, also in both languages. The reasons are in [ADR 0015](docs/decisions/0015-translations.md).

**To change a text**, find it in `es.ts` and change it there and in `en.ts`, under the same key.

**To add a text:**

1. Add its key to `es.ts`, in the group of its page, and to `en.ts`. If you forget one, TypeScript does not compile.

   ```ts
   'home.challenge': 'Reto nº {number}',
   ```

2. Use it in the component:

   ```tsx
   const { t } = useTranslation();
   // ...
   <p>{t('home.challenge', { number: 74 })}</p>
   ```

Some texts need a bit more:

- **A value inside the text** goes in a gap, `{number}`.
- **A text that changes with a number** has one form for each case, and `t()` chooses it with `count`: `{ one: '{count} punto', other: '{count} puntos' }`.
- **A link or a bold word inside the text** goes in a gap too, and the component uses `RichText` instead of `t()`.
- **Dates and decimals** are written with the functions of `src/i18n/format.ts`.
- **Functions that return an error** return its key (the type `TextKey`), and the component translates it.

Tests are in Spanish. To test a component in English, wrap it in `InEnglish` from `src/test/inEnglish.tsx`. `src/AppEnglish.test.tsx` opens the pages in English and fails if it finds a Spanish text.

**To add a language**, add it to `src/i18n/languages.ts` and follow the errors of TypeScript: its texts, its letters for Letras (`LETTER_BAGS`) and its notes of each version. Then add its flag to `LanguageMenu`, its word list to `scripts/build-words.js` and its texts to the [email templates](#2-templates).

## Working without Supabase keys

Accounts use [Supabase](https://supabase.com), which needs two environment variables: `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.

- **Without keys**, `npm run lint`, `npm test` and `npm run build` work: the tests mock Supabase and CI runs without any keys. You can work on the game logic and the components and pass CI.
- **`npm run dev` needs keys.** The Supabase client throws an error when it loads if the variables are missing, so the app does not start.

To run the app locally, create a free Supabase project, copy `.env.example` to `.env` and fill in the URL and the publishable key from your project settings. Never commit your `.env` file (it is already in `.gitignore`).

Your Supabase project also needs the database migrations. Run each file of [`supabase/migrations/`](supabase/migrations/), in order, in the SQL Editor of your project. Without `…_profiles.sql`, the Perfil tab of the account page cannot load your profile.

## Setting up log in with Google and GitHub

Log in with Google and GitHub goes through Supabase Auth: the browser only ever talks to Supabase, and the provider's client secret is stored in Supabase, never in `.env` or in the repository. You only need this if you want to try these buttons with your own Supabase project; email and password work without it.

There are two redirects, and each one is configured in a different place:

1. **Provider → Supabase.** The provider sends the user back to your project's callback URL, `https://<your-project>.supabase.co/auth/v1/callback`. You find it in Supabase under **Authentication → Sign In / Providers → (provider)**. It is the same for local development and production.
2. **Supabase → the app.** Supabase sends the user to the `redirectTo` that the app asks for (the home page of the current site), but only if it is in its allow list. If it is not, Supabase sends them to the Site URL instead.

### 1. Allowed redirect URLs (Supabase)

In **Authentication → URL Configuration**:

- **Site URL:** `https://calculetra.maticoding.workers.dev` (or your own deployment).
- **Redirect URLs:** `https://calculetra.maticoding.workers.dev/**` and `http://localhost:5173/**`.

### 2. GitHub

1. GitHub → **Settings → Developer settings → OAuth Apps → New OAuth App**.
2. Application name `Calculetra`, homepage URL `https://calculetra.maticoding.workers.dev`, and as **Redirect URI** the Supabase callback URL. Leave wildcard matching and device flow off.
3. Copy the **Client ID**, generate a **client secret** and copy it.
4. Supabase → **Authentication → Sign In / Providers → GitHub**: enable it and paste both.

GitHub apps work for every user straight away, with no review.

### 3. Google

1. In [Google Cloud](https://console.cloud.google.com), create a project called `Calculetra`.
2. **Google Auth Platform → Get started**: app name `Calculetra`, your support email, audience **External**, your contact email.
3. **Data access**: add the scopes `openid`, `.../auth/userinfo.email` and `.../auth/userinfo.profile`. They are non-sensitive, so they need no verification.
4. **Branding**: homepage `https://maticoding.workers.dev`, and as authorized domains `maticoding.workers.dev` and `<your-project>.supabase.co`. Do not upload a logo yet: a logo makes Google ask for verification.
5. **Clients → Create client**: type **Web application**, JavaScript origins `https://maticoding.workers.dev` and `http://localhost:5173`, and as redirect URI the Supabase callback URL. Copy the client ID and the client secret.
6. Supabase → **Authentication → Sign In / Providers → Google**: enable it and paste both.
7. While the app is in **Testing**, only the users listed in **Audience → Test users** can log in. To open it to everyone, press **Publish app** in **Audience** (see the requirements below).

### Before it works for everyone

- **GitHub:** nothing else.
- **Google:** the app must be published (**Audience → Publish app**). With only the basic scopes no verification is needed, but Google asks for a privacy policy link on the branding page before publishing, and uploading a logo needs brand verification.
- Google's screen says "Iniciar sesión en `<your-project>.supabase.co`", because Google shows the domain of the redirect URI. Showing "Calculetra" needs a Supabase custom domain (paid) or Google's own sign-in button (see the issue about it).

### Adding another provider

`logInWithProvider` takes the provider as a parameter, so a new provider needs no new auth logic:

1. Add its Supabase name to `OAuthProvider` in `src/auth/api/auth.ts`.
2. Add its name, colour and logo to `src/components/SocialButtons/socialProviders.ts`.
3. Add it to the `it.each` tests in `auth.test.ts` and `SocialButtons.test.tsx`.
4. Set it up in its developer console and in Supabase, as above, and check that it gives a verified email (see [ADR 0007](docs/decisions/0007-one-account-per-email.md)).

## Auth emails

Supabase Auth sends the account emails: confirm sign up, reset password and change email. Their templates are in [`supabase/templates/`](supabase/templates/), so a change to an email is reviewed in a pull request like the rest of the code. Supabase does not read these files: after merging a change, copy it into the dashboard by hand.

The emails are sent through Gmail's SMTP server from `calculetra.game@gmail.com` (see [ADR 0009](docs/decisions/0009-auth-email-sender.md)). You only need this section if you want real emails in your own Supabase project.

### 1. Sender (SMTP)

Supabase only lets you change the templates with your own SMTP server.

1. In the Google account that sends the emails, turn on **2-Step Verification** (**Security → How you sign in to Google**). Having the methods set up is not enough: it must say *On*.
2. Go to `myaccount.google.com/apppasswords`, create an app password called `Supabase Calculetra` and copy the 16 letters without spaces.
3. Supabase → **Authentication → Emails → SMTP Settings**: turn on **Enable Custom SMTP** and fill in:
   - **Sender email** and **Username**: the Gmail address.
   - **Sender name**: `Calculetra`.
   - **Host**: `smtp.gmail.com`, **Port**: `465`.
   - **Password**: the app password.
4. Supabase → **Authentication → Rate Limits**: set **Rate limit for sending emails** to `20` per hour, below Gmail's daily limit.

The app password is only saved in Supabase. Never commit it or put it in `.env`. If it leaks, delete it in the same Google page and create a new one.

### 2. Templates

In **Authentication → Emails → Templates**, for each template set the subject, paste the file in the message body and save:

| Template | Subject | File |
| --- | --- | --- |
| Confirm signup | `{{ if eq .Data.lang "en" }}Confirm your Calculetra account{{ else }}Confirma tu cuenta de Calculetra{{ end }}` | `confirmation.html` |
| Reset password | `{{ if eq .Data.lang "en" }}Reset your Calculetra password{{ else }}Restablece tu contraseña de Calculetra{{ end }}` | `recovery.html` |
| Change email address | `{{ if eq .Data.lang "en" }}Confirm your new email in Calculetra{{ else }}Confirma tu nuevo correo en Calculetra{{ end }}` | `email_change.html` |

The templates use Supabase's variables: `{{ .ConfirmationURL }}` (the link), `{{ .Email }}` and, in the change email template, `{{ .NewEmail }}`. Every text is in Spanish and in English, chosen with `{{ if eq .Data.lang "en" }}`: `lang` is the language that the app saves in the account, and without it the email is in Spanish. Email clients ignore most CSS, so keep the layout in tables with inline styles and the title as text, not as an image.

### 3. Links

Each email opens the page that the app asks for (`emailRedirectTo` or `redirectTo` in `src/auth/api/auth.ts`), on the current site. For that to work locally and in production, both sites must be in **Authentication → URL Configuration → Redirect URLs** (see [Allowed redirect URLs](#1-allowed-redirect-urls-supabase)).

If an email does not arrive, check the spam folder and **Logs → Auth** in Supabase.

