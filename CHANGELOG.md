# Changelog

All notable changes to this project are documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.10.0] - 2026-12-29

### Added
- A menu in the header: press your avatar to go to your account or your stats, or to log out. On phones it slides up from the bottom of the screen.
- The footer shows the version of the app. Press it to see what is new in that version, with a link to the release on GitHub.
- The link to the stats page is in the header also without an account.
- Calculetra is now in English too. The first time, it opens in the language of your browser (Spanish if it is not one of the two), and a menu with flags in the header changes it on any page without reloading. On the log in, sign up and 404 pages the menu is in the corner. Your choice is remembered.
- Letras in English, with its own letters and an English dictionary. It is only for practice: it is not saved and does not count for your streak or the ranking, which are for the Spanish one. Cifras counts in both languages.
- The account emails arrive in the language in which you last used Calculetra with your account.

### Changed
- The header has a new look, with the Calculetra logo and buttons that look like the tiles of the game, and there is more space under it.
- The footer is now a single line with the logo symbol, the version and the links to the privacy page and GitHub.
- On the account page the header shows your stats and log out instead of your avatar, which is already in the card. On the privacy page it is only the logo and the language menu.
- On phones the header says "Entrar" and "Salir" instead of "Iniciar sesión" and "Cerrar sesión", so the language menu fits.
- The privacy page explains that your language is saved in your browser and in your account.

## [0.9.0] - 2026-12-19

### Added
- Every player has a profile with a nickname and an avatar. New accounts get a nickname like `player_4821`, and so do the accounts that already existed.
- A new Perfil tab on the account page (`/account?tab=perfil`) to change both. The nickname has 3 to 20 letters, numbers or `_`, and the page says while you type whether it is free. The avatar is a little character with 8 expressions, or up to 3 letters (empty is the first letter of your nickname), with the colours of a new palette of 8 and a flat or outline style. The big preview changes as you choose.
- The card at the top of the account page shows your avatar and your nickname, and takes the colour of your avatar.
- Your first game of each day in Cifras and in Letras is the one that counts, and it is saved: in your account if you are logged in, or only in your browser if you are not. If you play without an account and then log in the same day, that result moves to your account, unless the account already has one.
- When you open a game you already played today, you see that result first. You can play again, but those games are practice: a tag says so, and at the end the result is dimmed and a note reminds you which result counts.
- The privacy page explains which results are saved and where.
- A stats page (`/stats`) with a tab for Cifras and one for Letras: your current streak, with a flame that goes grey when it is 0, your best streak, games played, total points and average, a calendar of each month with the score of every day, and how your games are spread (in Cifras by how close you got to the target, in Letras by the length of the word). Today counts once you play it; until then, the streak that ended yesterday is still yours. On wide screens it uses two columns. Without an account it asks you to log in.
- A link to your stats in the header and on the account page.
- A ranking at the bottom of the stats page: a podium with the top 3 and a list up to the 10th, with each player's avatar, nickname and points. Choose Cifras, Letras or both games added up, and the month or the year, with arrows to go back to earlier ones. Points are the total of the period; on a tie, whoever got there first goes higher. If you are further down, your row appears under the top 10. Anyone can see it, also without an account. While there are 3 players or fewer, a message fills the place of the list.
- A "Ver el ranking" link under the result of a game, and under today's saved result, that goes straight to the ranking.

### Changed
- The summary of the account page links to your stats instead of showing empty boxes.
- The privacy page says that your nickname, your avatar and your total points of each month and year are shown in the ranking.
- The header shows your avatar and your nickname instead of your email, as a link to your account. On very narrow phones only the avatar is shown. It changes as soon as you save your profile, and if your profile cannot be loaded it shows your email as before.

## [0.8.0] - 2026-11-17

### Changed
- Calculetra has a new address: https://calculetra.maticoding.workers.dev. It is now hosted on Cloudflare instead of Vercel. Your account stays the same.

## [0.7.0] - 2026-11-15

### Added
- A logo for Calculetra: a blue letter tile with a C and an orange number coin with an L, leaning on each other. It is the new browser tab icon, the icon when you add Calculetra to your phone's home screen, and the image of the card that WhatsApp, Discord, X and other apps show when you share a link.
- Brand guidelines in `docs/brand/`: a PDF that explains how to use the logo, the colours, the fonts, the tiles and the tone of voice, plus the logo files in SVG and PNG.

### Changed
- The browser tab now says "Calculetra" with a capital C.

## [0.6.1] - 2026-11-15

### Added
- Going back from a game to the home page has its own animation, like opening it backwards: a circle of the game's colour grows out of each key (Letras) or tile (Cifras) until the screen is covered. Then the home page opens with that game in the middle of the carousel (or its card open in the list on phones), its tiles jump into place one by one and the rest of the page fades in. Nothing moves if your system asks for reduced motion, but the game you were playing is still the one in the middle.

### Fixed
- Scrollbars no longer appear while a game card grows to fill the screen, or during the Letras entrance.
- The Letras tiles on the home page now bob like the Cifras ones while their card is in the middle of the carousel (or open in the list on phones), and the arrow of "Jugar el reto" moves on hover on the Letras card too.

## [0.6.0] - 2026-11-13

### Added
- Cifras: after you pick a number and an operator, every other number shows the result it would give. It turns orange when it is 10 or less away from the target, blue when it is the target, and says "no vale" when the operation is not allowed.
- Cifras: a "Cómo has llegado" box with a tree of your operations. Tap a result to undo that branch, and only that branch.
- Cifras: swap a starting number in the tree for a free one, by dragging it onto the tree or by tapping both. Every operation that depends on it is calculated again, and if any stops being valid a message explains why.
- Cifras: when you open the game from the home page, the orange shrinks onto the six tiles and their numbers appear.
- Letras: a "Pista" button puts a letter of the longest word in its place on the board. The position is the same for every player on the same day. You can use up to 3 hints; they cost 1, 2 and 3 points, and a message asks you to confirm each one. Your word has to use the hint letters, and "Quitar pistas" / "Ver pistas" lets you take them away to send a shorter word.
- Cifras: a "Pista" button does the next operation of one of the shortest solutions to the best possible number. You can use up to 3 hints; they cost 1, 2 and 3 points, and a message asks you to confirm each one. If your operations can no longer reach the best number, they are undone first. "Quitar pistas" / "Ver pistas" takes the hints off the board or puts them back without paying again.

### Changed
- Cifras has a new look, like the rest of the app: "Reto nº N · objetivo" above the target, bigger tiles and buttons, and a beige background. On wide screens the board is on the left and the tree on the right, so you do not have to scroll. The tree replaces the old list of steps.
- Letras has a new board: your word fills nine sunken slots, and each letter drops in as a blue tile. A counter under the board shows how many letters you have and the minimum of three. When you send, the tiles hop one by one: white with a blue border and a "+1" each if the word is valid, dark blue with a ring around the board if it uses all nine, and grey if it is not in the dictionary. After the hop, the keys go away and a card shows your points, a countdown to the next letters and a "Volver a jugar" button. Letras only uses blue, white and grey, and has the beige background and the font of the rest of the app.
- Letras: the day's letters appear spinning like slot-machine reels and stop one by one, from left to right. When you open the game from the home page, the blue shrinks onto the nine keys first. Nothing moves if your system asks for reduced motion.

## [0.5.1] - 2026-11-05

### Changed
- Account emails (confirm your account, reset your password and change your email) are now in Spanish, show the Calculetra name and come from calculetra.game@gmail.com, instead of Supabase's default emails in English.
- The contact email in the privacy policy is now calculetra.game@gmail.com.

## [0.5.0] - 2026-11-04

### Added
- A loading screen while your session is restored. When you reload a page that needs an account (like `/account`) or open the reset password link, you see bouncing Cifras tiles with "Cargando…" instead of a blank page. It only appears if loading takes longer than 300 ms, and the tiles stay still if your system asks for reduced motion.

### Changed
- A new account page. A profile card shows your email, how you log in (with its icon) and since when you are a member. The options are now tabs (Resumen, Contraseña, Correo and Eliminar cuenta) instead of three open forms, with the same look as the games. The selected tab is kept in the URL, and you can move between tabs with the arrow keys.

## [0.4.0] - 2026-10-30

### Added
- Letras: a new daily letters challenge at `/letras`. You get nine letters (three to five of them vowels), the same for everyone, and build the longest Spanish word you can. You only get one answer: one point per letter if the word is in the dictionary, 18 if it uses all nine, and 0 if it is not. You can click or type the letters, delete with Backspace and send with Enter.
- The Letras card on the home page now opens the game.

## [0.3.0] - 2026-10-29

### Added
- A home page with the games: Letras, Cifras and a "Más retos" card coming soon. On computers they are a carousel with arrows, dots and floating letter tiles behind; on phones they are a list that opens one game at a time.
- Each daily challenge shows its number ("Reto nº N").

### Changed
- The Cifras game now lives at `/cifras`, with a link back to the games.

## [0.2.1] - 2026-10-26

### Security
- Updated development dependencies (`undici`, `zod`) with security fixes. The published app was not affected.

## [0.2.0] - 2026-10-26

### Added
- An account page, opened from your email in the header. Changing your password, changing your email and deleting your account will live there.
- Password reset: "¿Has olvidado tu contraseña?" in the login form sends an email with a link to choose a new password.
- Change password from the account page. You have to type your current password, and Supabase checks it.
- Change email from the account page. The email only changes after you open the confirmation links sent to your current and your new email.
- Delete your account from the account page. You have to type your email to confirm, and then you are logged out and taken to the home page, where a dialog tells you the account was deleted.
- Log in and sign up with Google or GitHub. Logging in with a provider using an email that already has an account logs into that same account.
- On the account page, players who only log in with Google or GitHub see a note instead of the change password and change email forms.
- A privacy policy page at `/privacy`, linked from the footer: what data Calculetra keeps, who processes it and how to delete it.

### Changed
- Log in and sign up are now one designed page: two stacked cards that shuffle when you switch, with ENTRA / ÚNETE letter tiles, a show/hide password button and Google and GitHub buttons.

## [0.1.3] - 2026-10-21

### Security
- The site now sends a Content Security Policy and other security headers, so scripts from other sites cannot run on it.
- The saved session is checked with the server when the app opens, instead of being trusted as it is.
- Logging out ends the session on every device, and access tokens expire after 15 minutes.

## [0.1.2] - 2026-10-20

### Changed
- Production is now deployed when a release is published, not on every merge into `main`.

## [0.1.1] - 2026-10-19

### Added
- Documentation on how versions and releases work: ADR 0002 and the release steps in the contribution guide.

## [0.1.0] - 2026-10-19

First playable version.

### Added
- Daily Cifras challenge: the same 6 numbers and target for everyone, changing every day.
- Play Cifras by combining numbers with +, −, × and ÷, with undo, reset and a score based on how close you get to the target.
- Switch between Cifras and Letras (Letras is not playable yet).
- Sign up, log in and log out with email and password. You can play without an account.
- 404 page for unknown addresses.
- Documentation website with the game rules, the architecture and the technical decisions.

[Unreleased]: https://github.com/MatiCoding/calculetra/compare/v0.10.0...HEAD
[0.10.0]: https://github.com/MatiCoding/calculetra/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/MatiCoding/calculetra/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/MatiCoding/calculetra/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/MatiCoding/calculetra/compare/v0.6.1...v0.7.0
[0.6.1]: https://github.com/MatiCoding/calculetra/compare/v0.6.0...v0.6.1
[0.6.0]: https://github.com/MatiCoding/calculetra/compare/v0.5.1...v0.6.0
[0.5.1]: https://github.com/MatiCoding/calculetra/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/MatiCoding/calculetra/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/MatiCoding/calculetra/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/MatiCoding/calculetra/compare/v0.2.1...v0.3.0
[0.2.1]: https://github.com/MatiCoding/calculetra/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/MatiCoding/calculetra/compare/v0.1.3...v0.2.0
[0.1.3]: https://github.com/MatiCoding/calculetra/compare/v0.1.2...v0.1.3
[0.1.2]: https://github.com/MatiCoding/calculetra/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/MatiCoding/calculetra/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/MatiCoding/calculetra/releases/tag/v0.1.0