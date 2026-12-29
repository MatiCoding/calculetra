# 15. Translate the app with our own t() function

- Status: Accepted
- Date: 2026-12-29

## Context

[Issue #57](https://github.com/MatiCoding/calculetra/issues/57) makes the app available in Spanish and English. Until now every text was written in Spanish inside the components, the error functions and the release notes.

We need a way to translate that:

- covers the more than 300 texts of the app, some of them with values ("Reto nº 74"), plurals ("1 punto", "2 puntos") or a piece that is not plain text (a bold word, a link),
- fails when a text is missing in one language, before a player sees it,
- makes it easy to add a third language later.

The language also affects two things that are not texts of the interface: **Letras**, which depends on the letters and the dictionary, and the **emails** that Supabase sends.

## Decision

### Texts

**Our own small `t()` function, in `src/i18n`, with no library.**

- `languages.ts` has the list of languages. The types, the menu and the tests come from it.
- `texts/es.ts` and `texts/en.ts` have the texts, with flat keys grouped by page (`'login.title'`). `es.ts` decides which keys exist: TypeScript does not compile if another language is missing one, and a test checks it too.
- Gaps are written `{name}`. A text that changes with a number has one form for each rule of `Intl.PluralRules` (`one`, `other`), so languages with more forms than Spanish also work.
- `RichText` puts a React element in a gap, so each language can place a link or a bold word where it needs it.
- Dates and numbers are written with `Intl` in `format.ts`.
- Errors and messages that travel between pages are keys, not sentences. They are translated when they are drawn, so they change with the language too.

The first time, the app uses the language of the browser if it has it, and Spanish otherwise. The menu in the header (in the corner on the pages without a header) changes it without reloading, and the choice is kept in `localStorage`.

### Letras

**Letras counts only in Spanish. In the other languages it is practice:** nothing is saved, and it does not count for the streak or the ranking. Each language has its own bags of letters, its own dictionary and its own letters of the day. Changing the language opens another game.

Cifras is the same game in every language, so it always counts.

### Emails

**The account keeps the language of the app** in the user metadata (`lang`): when it is created, when the player logs in and when they change it. Each email template has the texts in both languages and chooses one with a condition on `.Data.lang`. An account without a language gets the emails in Spanish.

## Alternatives considered

- **react-i18next**: the most used library, with namespaces, loading languages on demand and many plugins. For two languages and one file each it is more to learn and to download than the few lines of `translate.ts`. The keys and the gaps are written in a similar way, so moving to it later is possible.
- **Loading only the texts of the current language**: it saves a few KB, but the page would have to wait for a file before it draws anything. With two languages it is not worth it.
- **The language in the URL (`/en/letras`)**: better for search engines, but every link and route would need it. It can come back if we want to be found in English.
- **One result of Letras per language**: it needs a migration and a ranking for each language, with very few players in some of them.
- **Counting the English result in the same ranking**: the letters and the dictionary are different, so the points cannot be compared. Players could also choose the easier language each day.
- **One email in both languages**: no need to save the language, but every email would be twice as long.

## Consequences

- To change a text you edit it in every language, always in `src/i18n/texts`. How to do it is in [the contribution guide](https://github.com/MatiCoding/calculetra/blob/main/CONTRIBUTING.md#texts-and-languages).
- Adding a language means: its code in `languages.ts`, its texts, its flag, its letters, its dictionary and its notes of each version. TypeScript asks for most of them.
- All the texts travel in the main bundle, also the ones of the language that is not used.
- The description of the site in `index.html`, which search engines and link previews read, is only in Spanish.
- The words of each language are in a different file: this changes the file name that [ADR 0008](0008-letras-dictionary.md) describes.
- If someone asks for a new password without logging in, the email uses the language saved in the account, not the one of the page.
