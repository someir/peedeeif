# peedeeif: Decisions and Risks

## Locked decisions
1. GitHub repo access through a GitHub App. Login through Supabase GitHub auth (exact setup decided in Stage 3).
2. Compression is done in the browser with quality presets (method proven in Stage 6).
3. Signing is visual only in v1.
4. Next.js 15 App Router with `middleware.ts`, exact-pinned versions.
5. Package manager: npm. `package-lock.json` is committed.
6. PDF bytes never pass through API routes or Server Actions.
7. Tools work without login. Dashboard and GitHub features need login.
8. Tests: Vitest from Stage 1. Access tests from Stage 2.
9. Original name, copy and visuals. No copying other PDF sites.
10. Environment: Windows 10, Git Bash, Node 24, npm 11. Repo root `D:\peedeeif\github`. Dev port 3100.
11. All text files use LF line endings.
12. Cursor runs in an isolated profile, local agent only, no cloud agents on this project.
13. License: MIT. Product name: peedeeif.

## Open decisions
See the end of `02-TRD.md`.

## Autonomous decisions
- A-001: P0 installs no new packages. jsdom and Testing Library are already exact-pinned, and fflate and Playwright are not needed until a later phase.
- A-002: Page thumbnails are image URLs passed into PageGrid. pdfjs draws those URLs when the page tools land, so the grid stays testable without a browser canvas.
- A-003: Page previews use pdfjs on the main thread (`disableWorkerRendering`) and a worker script resolved from the pdfjs package. If preview drawing fails, the page grid still lists page numbers and the tool still runs.
- A-004: A watermark image must be PNG or JPG, because those embed directly. Other image types get a plain refusal. Text that Helvetica cannot draw is rendered to a canvas PNG in the browser and embedded.
- A-005: PDF to image refuses a canvas edge over 4096 pixels or over 16 million pixels. JPG and PNG stay direct embeds; WebP, GIF and BMP are drawn to PNG in the browser. Node tests load the legacy pdfjs build because the browser build does not run there. Standard fonts are served from /standard_fonts/ so text extraction can read Helvetica.
- A-006: Compression spike. Keep text copies the pages into a new PDF with object streams and drops the info dictionary. That preserves selectable text. Smaller redraws each page as a JPEG with an in-repo encoder, because no image package is on the allow-list and jsdom has no canvas. The unit test feeds the fixture pixels in directly. A result that is not smaller is replaced with the original and the message "This file is already well compressed."
- A-007: signature_pad is not on the dependency allow-list, so drawing uses a canvas and pointer events. Move and resize also have buttons. The mark is drawn into the page, not stored as a signature field.
- A-008: A repository must be connected on the account page before a commit is accepted, so names stay limited to repos the user connected. The live GitHub client stays a mock because Octokit is not on the allow-list.
- A-009: Sitemap and metadata use NEXT_PUBLIC_SITE_URL when it is an http(s) address, and http://localhost:3100 otherwise. No new package was added for icons; they are drawn with next/og.
- A-010: The content security policy allows 'unsafe-inline' for scripts and styles because this Next app does not emit nonces. It allows blob: and data: for pdfjs workers and canvas images, and no external host. connect-src stays 'self' until the owner adds the Supabase origin at launch. API rate limits use an in-memory map, which is not shared across serverless instances.
- A-011: Development also allows 'unsafe-eval' because the Next dev server will not boot without it. Production does not. Browser tests use the dev server so demo mode can run. Demo mode is refused when NODE_ENV is production.

## Dev-tooling audit
Recorded at the start of the unattended run: 19 advisories, all dev tooling. Re-check in P11.

P11 re-check: `npm audit --omit=dev` reports 0 vulnerabilities. `npm audit` reports 19 (2 low, 17 moderate), all in dev tooling (eslint, minimatch, shadcn). `npm audit fix --force` was not run.

## Large file check
A one-page PDF with a 3600 by 3600 uncompressed image was 37.1 MB. Building it took 252 ms. Merging it with a one-page PDF took 297 ms and the result stayed 37.1 MB. Copying it again with object streams (the keep-text compress path) took 251 ms. The process RSS was 308.9 MB because those image bytes stay in memory, and the steps returned. The page is under the PDF-to-image caps (4096 px on an edge, 16 million pixels), so that tool will draw it instead of refusing. The browser suite already draws a normal page to PNG. No freeze showed up in these steps.

## Risks
| Risk | Likelihood | Impact | Response |
|---|---|---|---|
| GitHub token handling done wrong | Medium | High | Early spike in Stage 3, encrypted storage, tests, owner checks dev tools |
| Compression yields poor results or unselectable text | High | Medium | Spike in Stage 6, clear user messaging, offer original |
| Large files exceed browser memory or serverless time | Medium | Medium | 50 MB limit, clear errors, test with large PDFs in Stage 5 and 7 |
| Cursor cloud agent writes to the repo or mixes projects | Medium | Medium | Local agent only, rules, isolated profile, review diffs before committing |
| Free plan limits (storage, backups, Vercel non-commercial) | Medium | Medium | Documented in TRD, upgrade before charging |
| Secret leaked in chat or repo | Low | High | Never paste secrets, `.cursorignore`, secret scan before launch |
| Node 24 vs hosting support | Low | Low | Confirm Vercel Node setting at first deploy, engines allows 20 to 24 |
