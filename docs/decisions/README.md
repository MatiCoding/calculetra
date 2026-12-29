# Architecture Decision Records

This folder keeps the important technical decisions of Calculetra as **Architecture Decision Records (ADRs)**.

An ADR is a short document that records one decision: the problem, what was chosen, which alternatives were considered and what follows from it. The code shows *what* was built; ADRs explain *why*, so the reasoning is not lost when someone (or future me) wonders why things are the way they are.

## When to write one

Write an ADR when a decision:

- is hard or expensive to undo (a backend provider, a framework, a data model), or
- affects several parts of the code or how people work on it, or
- had real alternatives that someone could reasonably propose again.

Small, local choices (a variable name, a CSS detail) do not need one.

## Naming and status

- Files are numbered in order and named in kebab-case: `NNNN-short-title.md`, for example `0001-backend-supabase.md`.
- Numbers are never reused.
- Each ADR has a status:
  - **Proposed**: under discussion.
  - **Accepted**: in force.
  - **Superseded by NNNN**: replaced by a newer ADR. The old one is kept, not deleted or rewritten.

To change a decision, write a new ADR and mark the old one as superseded.

## Template

Copy this into a new file:

```md
# N. Title of the decision

- Status: Proposed
- Date: YYYY-MM-DD

## Context

What problem or need forces a decision, and which constraints matter.

## Decision

What we decided, stated clearly, with the key details.

## Alternatives considered

- **Option**: why it was not chosen.

## Consequences

What becomes easier or harder, risks, and follow-up work.
```

## Decisions

| #    | Decision                                             | Status   |
| ---- | ---------------------------------------------------- | -------- |
| 0001 | [Use Supabase as the backend](0001-backend-supabase.md) | Accepted |
| 0002 | [Version the app and release every merge to main](0002-versioning-and-releases.md) | Accepted |
| 0003 | [Deploy to production when a release is published](0003-deploy-on-release.md) | Superseded by 0010 |
| 0004 | [Keep the session in localStorage and reduce the risk](0004-session-storage.md) | Accepted |
| 0005 | [Merge into main without making a release](0005-merge-without-release.md) | Accepted |
| 0006 | [Delete accounts with a database function](0006-delete-account.md) | Accepted |
| 0007 | [One account per email, linked automatically](0007-one-account-per-email.md) | Accepted |
| 0008 | [Letras dictionary: a generated word list, downloaded only on /letras](0008-letras-dictionary.md) | Accepted |
| 0009 | [Send auth emails through Gmail SMTP](0009-auth-email-sender.md) | Accepted |
| 0010 | [Host the app on Cloudflare Workers](0010-hosting-cloudflare.md) | Accepted |
| 0011 | [Keep nicknames and avatars in a profiles table](0011-profiles-table.md) | Accepted |
| 0012 | [Save only the first result of each day](0012-first-daily-result.md) | Accepted |
| 0013 | [Work out the stats in the browser](0013-stats-in-the-browser.md) | Accepted |
| 0014 | [Rank players with a database function, by month and year](0014-ranking.md) | Accepted |
| 0015 | [Translate the app with our own t() function](0015-translations.md) | Accepted |
