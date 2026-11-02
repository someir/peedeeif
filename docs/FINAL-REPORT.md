# Final report

Local v1 is on branch `build/local-v1`. Nothing was pushed.

## Phases

| Phase | Started | Finished |
|---|---|---|
| P0 Preflight and docs | Sun Nov 1 15:45:16 CST 2026 | Sun Nov 1 15:49:03 CST 2026 |
| P1 Foundation | Sun Nov 1 15:49:03 CST 2026 | Sun Nov 1 15:58:31 CST 2026 |
| P2 Merge and Split | Sun Nov 1 15:58:31 CST 2026 | Sun Nov 1 16:04:50 CST 2026 |
| P3 Page tools | Sun Nov 1 16:04:50 CST 2026 | Sun Nov 1 16:20:53 CST 2026 |
| P4 Conversions | Sun Nov 1 16:20:53 CST 2026 | Sun Nov 1 16:33:05 CST 2026 |
| P5 Compress | Sun Nov 1 16:33:05 CST 2026 | Sun Nov 1 16:41:25 CST 2026 |
| P6 Sign | Sun Nov 1 16:41:25 CST 2026 | Sun Nov 1 16:47:10 CST 2026 |
| P7 Backend and demo mode | Sun Nov 1 16:47:10 CST 2026 | Sun Nov 1 16:55:35 CST 2026 |
| P8 Login and dashboard | Sun Nov 1 16:55:35 CST 2026 | Sun Nov 1 17:05:26 CST 2026 |
| P9 GitHub commit, pull, versions | Sun Nov 1 17:05:26 CST 2026 | Sun Nov 1 17:17:52 CST 2026 |
| P10 Landing and polish | Sun Nov 1 17:17:52 CST 2026 | Sun Nov 1 17:24:17 CST 2026 |
| P11 Hardening | Sun Nov 1 17:24:17 CST 2026 | Sun Nov 1 17:31:05 CST 2026 |
| P12 End-to-end and handover | Sun Nov 1 17:31:05 CST 2026 | Sun Nov 1 18:47:54 CST 2026 |

## Tests

- Unit: 21 files, 104 tests passed (`npm test`).
- Browser: 13 Playwright tests passed on port 3199 in demo mode. One test per tool, plus login, save, dashboard delete, commit, pull, and version list.
- `npm run verify` passed after that.
- `npm audit --omit=dev`: 0 vulnerabilities.
- `package.json` has no `^` or `~` ranges.
- Full `npm audit` is still 19 (2 low, 17 moderate), all in dev tooling. `npm audit fix --force` was not run.

## Decisions

A-001 through A-011 are in `docs/09-RISKS-DECISIONS.md`. They cover skipped early installs, thumbnail images, the pdfjs worker, watermark images, canvas caps, the compression spike, drawing without signature_pad, connecting a repository before commit, the site origin, the content security policy, and `unsafe-eval` in development only.

## Blockers

`docs/BLOCKERS.md` has one entry. The live GitHub gateway is a mock. `@octokit/rest` and `@octokit/auth-app` are not on the allow-list, and no source file imports them.

## What still needs the owner's accounts

- A Supabase project, the migration, the anon key, and the service-role key kept on the server.
- A GitHub App and the Supabase GitHub provider.
- A host (Vercel), the domain, `NEXT_PUBLIC_SITE_URL`, and the Supabase origin added to `connect-src`.
- `CRON_SECRET`, `TOKEN_ENCRYPTION_KEY` (at least 32 characters), and `DATABASE_URL`.
- Production must not set demo mode.

## First live checks

Follow `docs/10-LAUNCH-CHECKLIST.md`. Sign in with GitHub, save a small PDF, commit it, pull it back, open an older version, delete the account data, confirm the content security policy is quiet in the browser, and confirm a rate-limited route returns 429.
