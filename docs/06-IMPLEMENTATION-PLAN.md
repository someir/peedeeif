# peedeeif: Implementation Plan

Local v1 is built on branch `build/local-v1` in phases P0 to P12.
The source of the task list is `docs/prompts/MASTER-BUILD.md`.
Progress is tracked in `docs/PROGRESS.md`.

Each phase is done only when `npm run verify` passes. Cursor then commits
locally on `build/local-v1` and tags `phase-N-done`. Nothing is pushed.

| Phase | What you get | Commit |
|---|---|---|
| P0 | PRD v1.1, this plan, working agreement for the unattended run, decision log | docs: PRD v1.1, plan and agreement for local v1 |
| P1 | Design system, layout, shared tool shell and helpers | feat: design system, layout and shared tool components |
| P2 | Merge and Split | feat: merge and split tools |
| P3 | Rotate, Delete pages, Page numbers, Watermark, Remove metadata | feat: rotate, delete pages, page numbers, watermark, remove metadata |
| P4 | Image to PDF, PDF to image, PDF to text | feat: image to PDF, PDF to image, PDF to text |
| P5 | Compress, after a recorded spike | feat: compress tool |
| P6 | Visual sign | feat: sign tool |
| P7 | Provider layer, demo mode, SQL migrations | feat: provider layer, demo mode, migrations |
| P8 | Login, dashboard, saved documents | feat: login, dashboard and saved documents |
| P9 | GitHub commit, pull and version history | feat: GitHub commit, pull and version history |
| P10 | Landing page, SEO, accessibility pass | feat: landing page, SEO and accessibility pass |
| P11 | Headers, CSP, rate limits, legal pages, backup script, launch checklist | feat: security headers, rate limits, legal pages, ops scripts |
| P12 | Playwright suite, local tour, final report | test: end-to-end suite, final report and local tour |

**Why this order:** shared UI comes before tools. Page tools and conversions
come before compress and sign, which depend on rendering. The provider layer
comes after the tools work in the browser, then login and GitHub sit on that
layer. Hardening and end-to-end tests are last.

**The owner provides accounts only when leaving demo mode:** Supabase, a
GitHub App, and Vercel. Until then the app runs in demo mode on localhost.
