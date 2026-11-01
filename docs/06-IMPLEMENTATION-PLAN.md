# peedeeif: Implementation Plan

Each stage ends with a sign-off by the owner. The next stage does not start
until it is signed off.

| Stage | What you get | You sign off when |
|---|---|---|
| 1. Scaffold and deploy | App skeleton: home page with four tool cards, placeholder pages, health check, tests, strict types. Live on Vercel. | `npm run check` passes locally, the Vercel build is green, and the live home page loads. |
| 2. Database and storage rules | Tables, indexes, access rules, storage buckets, and automated access tests. | A second test user cannot read the first user's rows or files, shown by the tests. |
| 3. Login and GitHub link (riskiest, so early) | GitHub login, connect GitHub App, encrypted token storage, one test commit to a throwaway repository. | You sign in, connect a scratch repo, a test commit lands, and browser dev tools show no token anywhere. |
| 4. Dashboard | Recent activity and Saved documents, with search. | Seeded items appear, search filters them, and a second account sees none of them. |
| 5. Merge, split, upload zone | Working merge and split with drag and drop, progress, validation. | Real PDFs: merged page count is correct, "1-3, 5" gives the right pages, bad files show clear messages. |
| 6. Compress and sign | Compression presets with before and after size, visual signing. | An image-heavy PDF shrinks, a signature is placed on the right page, and results open in common PDF viewers. |
| 7. GitHub commit, pull, versions | Commit to GitHub, pull from GitHub, version history. | A commit appears on GitHub with its ID shown in the app, a pulled PDF opens in a tool. |
| 8. Hardening and launch | Security headers incl. CSP, rate limits, final tests, README, backup script, launch checklist. | The launch checklist in the security notes is fully ticked. |

**Why this order:** the riskiest parts are GitHub token handling (Stage 3) and
the commit flow (Stage 7). Stage 3 proves the token approach early with a
throwaway repository. Stage 2 comes first because every later stage depends on
the access rules.

**For each stage the owner provides:** accounts or keys at the right moment
(Vercel before Stage 1 finishes, Supabase before Stage 2, GitHub App before
Stage 3), plus test PDFs from Stage 5.
