# MASTER BUILD: peedeeif local v1 (unattended run)

## 0. Mission
Build peedeeif to a near-production state that runs locally, on branch build/local-v1.
The owner is away and will not answer questions.
Decide using this file, docs/01 to docs/09 and .cursor/rules.
The owner will review the result at http://localhost:3100 (npm run dev).

Definition of done:
- 12 working tools: Merge, Split, Compress, Sign, Rotate, Delete pages, Page numbers, Watermark, Remove metadata, Image to PDF, PDF to image, PDF to text.
- Upload zone, landing page, demo-mode login, dashboard, Save to my account, Commit to GitHub, Pull from GitHub, Version history, all working in demo mode on localhost.
- Live-mode code (Supabase, GitHub App) written and unit-tested against mocks.
- SQL migrations with RLS, security headers and CSP, rate limiting, privacy and terms pages, backup script, launch checklist.
- npm run verify passes. Playwright end-to-end tests pass for every tool and for the dashboard and GitHub demo flows.
- docs/FINAL-REPORT.md and docs/12-LOCAL-TOUR.md written.

## 1. Autonomy rules
1. Never ask the owner anything. When unsure, pick the default given here or the most conservative option.
   Record it in docs/09-RISKS-DECISIONS.md under the heading "Autonomous decisions" as A-001, A-002 and so on, with a one-line reason. Then continue.
2. If blocked: try two genuinely different approaches.
   If still blocked, add an entry to docs/BLOCKERS.md (phase, task, what you tried, exact error).
   Then ship the smallest safe fallback, or hide the feature behind a plain "Not available yet" state with no fake behaviour, and move on.
   One blocker never ends the run.
3. Resume protocol: at the start of every session read docs/PROGRESS.md and continue at the first unchecked task.
   After each task tick it and add a timestamp from the `date` command.
4. Git: work only on build/local-v1.
   When a phase passes its gate, run `git branch --show-current`.
   Check that `git diff --cached --name-only` shows no .env files (except .env.example and .env.development).
   Check that nothing from .local-data, node_modules, .next or test-results is staged.
   Then `git add -A`, commit with the message given for the phase, and tag phase-N-done.
   Never push, pull, fetch, rebase, reset --hard, clean or touch main.
5. Scope: stay inside /d/peedeeif/github. Never read /d/peedeeif/tools. Never create or read real secrets.
6. Network: only the npm registry, the Playwright browser download and next/font at build time.
   Do not browse pdfpdfpdf.com or any other PDF site.
   Do not copy any site's code, wording, layout or branding. All copy is original and plain.
7. Dependencies allow-list (install with --save-exact, then confirm package.json has no ^ or ~):
   fflate, @supabase/supabase-js, @supabase/ssr, jsdom, @testing-library/react, @testing-library/user-event, @testing-library/jest-dom, @playwright/test.
   Before each install run `npm view <name> repository.url maintainers` and confirm it is the official package.
   Anything else is not allowed: log a blocker instead.
   Never run `npm audit fix --force`. After installs run `npm audit --omit=dev`; there must be no high or critical findings.
8. Code quality: TypeScript strict, no `any`, no @ts-ignore, zod on every external input, files under 300 lines, no console.log in app code, LF line endings.
   Named exports except where Next requires default. Comments explain why, not what. No leftover TODO without a BLOCKERS.md reference.
9. Gate: add the script `verify` to package.json as typecheck, then lint, then unit tests, then build.
   A phase is done only when `npm run verify` passes.
   After 3 failed attempts at the same failure, follow rule 2.
10. Processes: Playwright must start and stop its own server on port 3199 (not 3100). Never leave node processes running.
    Keep terminal output short (pipe through tail -n 40).
11. Use Git Bash, per .cursor/rules/01-shell.mdc.

## 2. Product rules
- Tool pages live at /tools/<slug>. Slugs: merge, split, compress, sign, rotate, delete-pages, page-numbers, watermark, remove-metadata, image-to-pdf, pdf-to-image, pdf-to-text.
- Navigation groups: Organize (Merge, Split, Rotate, Delete pages, Page numbers), Edit (Sign, Watermark, Remove metadata), Convert (Image to PDF, PDF to image, PDF to text), Optimize (Compress).
- Tools run fully in the browser. File bytes never go to an API route or Server Action. No analytics, no third-party scripts, no cookies except the auth session.
- Limits: 50 MB per file, 150 MB combined for Merge and Image to PDF, clear plain-language messages when exceeded.
- Password-protected PDFs: detect and say "This PDF is password protected. Unlocking is not available in this version." Corrupt files: "We could not read this PDF. It may be damaged."
- Long operations show progress, yield to the browser between pages, and can be cancelled (AbortSignal).
- Every tool page has: title, one-line description, drop zone, options, one main action button, result card (file name in mono font, before and after size, Download, Save to my account, Commit to GitHub), a "Processed on your device" badge, a 3-step "How it works" and 3 short FAQ items.
- Save and Commit show the plain upload notice from docs/04 and docs/07, and ask the visitor to sign in if they have not.
- Output names: <original>-<action>.pdf with a sanitised file name.
- Design: tokens and fonts from docs/04-DESIGN-BRIEF.md. Light mode only, mobile first, touch targets at least 44px, WCAG AA contrast, visible focus rings.
- Every drag action also has a keyboard or button alternative (for example move up and move down for reordering). lucide icons only.
- Text drawn onto pages (page numbers, watermark): use pdf-lib standard fonts when all characters are supported. For other characters, render the text to a canvas image and embed that. Do not add new font packages.

## 3. Architecture defaults
- src/lib/pdf/<tool>.ts: pure functions, bytes in and bytes out (or a list of named files). No DOM. Rendering with pdfjs lives in src/lib/pdf/render/.
- Fixtures for tests are generated in code (src/lib/pdf/__fixtures__/): multi-page PDF with a text label per page, PDF with an embedded image, PDF with Info and XMP metadata, a hand-written minimal PDF with an /Encrypt entry, a corrupt file.
- Every lib function gets a happy-path test and at least two error-path tests.
- Shared UI in src/components/tools/: ToolShell, FileDropzone (react-dropzone, accessible), FileList (reorder, remove), PageGrid (pdfjs thumbnails), ResultCard, ProgressBar.
- Provider pattern in src/server/providers/: interfaces SessionProvider, DocumentStore, HistoryStore, GitHubGateway, plus an encryption util. Two implementations each: demo/ and live/.
- Mode: PEEDEEIF_MODE is demo or live, parsed with zod in src/lib/env.ts. A committed .env.development sets demo. Production defaults to live.
- The app throws at startup if demo is set when NODE_ENV is production. In demo mode a persistent banner reads "Demo mode: your data stays on this computer".
- Demo data lives in .local-data/ (git-ignored): files, a JSON database, and real bare git repositories created with git through child_process.execFile (fixed arguments, never a shell string). Demo user id is demo-user. Commit IDs are therefore real.
- Live implementations: Supabase via @supabase/supabase-js and @supabase/ssr, GitHub via @octokit/rest and @octokit/auth-app. Tests use mocks only and never touch the network.
- Byte flow for Save, Commit and Pull: browser to storage and back through an upload-target abstraction (signed URLs in live, local route handlers in demo).
- The GitHub commit reads the file from storage on the server and sends it to GitHub. Server routes carry only paths and metadata.
- Login in live mode: Supabase GitHub provider for sign-in, plus a GitHub App installation for repository access (the TRD default).
- Prefer minting short-lived installation tokens per request and never storing them. Implement and test AES-256-GCM encryption (random IV, version prefix) using TOKEN_ENCRYPTION_KEY for anything docs/05 says must be stored. Never log tokens.
- Tables, policies and storage paths follow docs/05 (user_id folder convention, RLS on every table).

## 4. Phases
After each phase: tick tasks in docs/PROGRESS.md, run `npm run verify`, commit, tag.

### P0 Preflight and docs (commit: "docs: PRD v1.1, plan and agreement for local v1")
- Run bash scripts/verify-context.sh. Run `git status`.
- If there are uncommitted changes from before this run (including .cursor/rules/03-autonomous-run.mdc and docs/prompts/MASTER-BUILD.md), read the diff, make sure no secrets are in it, and commit them first as "chore: autonomous run setup and dependency fixes".
- Create docs/PROGRESS.md (checklist of every phase and task below, with a started and finished timestamp per phase) and docs/BLOCKERS.md (empty header).
- Update docs/01-PRD.md to v1.1: 19 features (the 11 original plus 8 new tools: Rotate, Delete pages, Page numbers, Watermark, Remove metadata, Image to PDF, PDF to image, PDF to text).
- Protect PDF and Unlock PDF are "Later" because pdf-lib cannot encrypt and a WASM engine needs a spike. OCR, Word conversion and HEIC stay out.
- Update docs/06-IMPLEMENTATION-PLAN.md to this phase list. Amend docs/08-WORKING-AGREEMENT.md: during the unattended run Cursor commits locally on build/local-v1 and never pushes.
- Add the autonomous decision log to docs/09 and record the dev-tooling audit note (19 advisories, all dev tooling, re-check in P11).
- Add dev dependencies from the allow-list that tests need now. Make sure `npm test` works with jsdom for component tests (use the per-file @vitest-environment comment).

### P1 Foundation (commit: "feat: design system, layout and shared tool components")
- Apply docs/04 tokens and fonts (Inter and JetBrains Mono through next/font). Header with logo wordmark, grouped tools menu (mobile friendly) and Sign in. Footer with Privacy, Terms and Open source links.
- Build the shared components in section 3, the download helper, size formatter, safe file name helper, PDF loader that detects encrypted and corrupt files, toast usage.
- Replace the placeholder tool pages with ToolShell and "coming next" removed only as each tool lands. Add the demo-mode banner component (shown only when mode is demo).
- Tests for helpers and for FileDropzone limits.

### P2 Merge and Split (commit: "feat: merge and split tools")
- Merge: multiple files, reorder, remove, combined size check, output one PDF.
- Split: modes are page ranges (for example 1-3,5,8-), every N pages, and each page separately. Page thumbnails for picking. Multiple outputs download as a zip made with fflate, a single output downloads as a PDF.
- Tests for range parsing (valid, invalid, overlapping, out of range) and both tools.

### P3 Page tools (commit: "feat: rotate, delete pages, page numbers, watermark, remove metadata")
- Rotate: per page and all pages, 90 left, 90 right and 180, thumbnails show the change.
- Delete pages: select pages visually or type ranges, refuse to delete every page.
- Page numbers: position (six places), format (1, Page 1, 1 of N), start number, skip first page, font size, margin.
- Watermark: text (size, opacity, colour, rotation, single or tiled) and optional image, all pages or a range.
- Remove metadata: clear the Info dictionary, the XMP metadata stream and the Producer and Creator fields, show a before and after list of what was found. Test by re-reading the output and asserting the fields are gone.

### P4 Conversions (commit: "feat: image to PDF, PDF to image, PDF to text")
- Image to PDF: JPG and PNG embedded directly, WebP, GIF and BMP converted through a canvas. Options: page size (fit to image, A4, Letter), orientation, margin, reorder. Reject unsupported types (including HEIC) with a plain message.
- PDF to image: PNG or JPG, scale 1x to 3x, page selection, cap canvas size to protect memory, zip multi-page output with fflate, progress and cancel.
- PDF to text: pdfjs text extraction per page, page separators optional, download .txt and copy to clipboard. If no text is found, say the PDF looks scanned and that text recognition (OCR) is not available.

### P5 Compress (commit: "feat: compress tool")
- Spike first: record findings in docs/09 as a decision.
- Modes: "Keep text" (lossless clean-up: object streams, drop metadata, drop unused objects) and "Smaller" (pages rendered with pdfjs and rebuilt as JPEG pages at a chosen quality, with a clear warning that text will no longer be selectable). Quality slider with three presets.
- Never offer a result larger than the original: say "This file is already well compressed" and offer the original instead. Show before and after size and percentage saved.
- Tests with a fixture containing a large embedded image: Smaller mode must reduce its size.

### P6 Sign (commit: "feat: sign tool")
- Signature creation: draw (signature_pad), type (three handwriting-style choices rendered to canvas) and upload an image. Remove white background of uploaded images. Optional date text.
- Place on a page preview, drag and resize with a keyboard alternative, apply to this page, all pages or the last page. Flatten into the PDF.
- Clear text: "This adds a visual signature. It is not a certified digital signature."
- Tests for the embed function (position, scale, page selection).

### P7 Backend layer and demo mode (commit: "feat: provider layer, demo mode, migrations")
- Implement section 3: env parsing, interfaces, demo and live implementations, encryption util with tests, upload-target abstraction.
- supabase/migrations/*.sql for every table in docs/05 with RLS enabled, policies using auth.uid(), a private storage bucket with user_id folder policies, and a cleanup function that removes temp files older than 24 hours.
- A Vitest test reads the SQL files and asserts every table has RLS enabled and every policy references auth.uid() or the service role.
- Route /api/cron/cleanup protected by a CRON_SECRET header check, and vercel.json with a daily cron. Add CRON_SECRET to .env.example.

### P8 Login and dashboard (commit: "feat: login, dashboard and saved documents")
- /login: demo mode shows "Continue as demo user", live mode shows "Continue with GitHub". Session guard (middleware) for /dashboard and /account. Sign out.
- /dashboard: recent activity, saved documents (search, download, rename, delete with confirmation), history list, connected repositories, empty states.
- "Save to my account" works from every tool result. /account: connected repositories (choose and disconnect), delete all my data with confirmation.
- Tests for guards, the document store (demo) and the dashboard components.

### P9 GitHub commit, pull and versions (commit: "feat: GitHub commit, pull and version history")
- Commit: choose repo, branch, folder path and file name, commit message with a sensible default. Show the resulting commit ID (short and full) in mono font with a link in live mode.
- Pull: browse repo folders, pick a PDF, bring it into the tool or into saved documents.
- Versions: list commits that touched a file (ID, date, message, size), download any version, "Use this version" which pulls it into a new saved document.
- Conflict handling: if the file changed on GitHub since last pull, say so plainly and offer "Save as new file" or "Overwrite" (explicit confirm). Respect the 50 MB limit.
- Demo gateway runs against local bare repos. Live gateway tested with a mocked Octokit. All inputs validated with zod, and repo names restricted to what the user connected.

### P10 Landing page and polish (commit: "feat: landing page, SEO and accessibility pass")
- Landing: hero, tool grid by group with icons, "How it works", a clear privacy section, GitHub features section, FAQ. Original wording only. Use the teal as the main accent so the page is clearly branded, with plenty of white space.
- Per-tool metadata (title, description), sitemap.ts, robots.ts, favicon and app icons, custom 404 and error pages, loading skeletons, empty states.
- Accessibility sweep: labels, focus order, contrast, reduced-motion, dropzone keyboard use.

### P11 Hardening (commit: "feat: security headers, rate limits, legal pages, ops scripts")
- Security headers and a strict CSP in next.config (allow what pdfjs workers, blob: and data: need, nothing external). Confirm the tools work under the CSP in the browser tests.
- Rate limiting on every API route behind an interface (in-memory implementation, documented as weak on serverless, with a note to swap to a shared store). zod validation and error handling on every route. Error boundaries.
- Pages: /privacy (plain language, matches docs/07), /terms (short, non-commercial), /open-source.
- scripts/backup-db.sh (documented pg_dump using an env variable, never printing it).
- docs/10-LAUNCH-CHECKLIST.md (every account and env var step in order: Supabase, GitHub App and OAuth, Vercel, domain, secrets, first live checks, rollback).
- Rewrite README.md (what it is, features, run locally, demo mode, license MIT, contributing).
- Re-run npm audit and record results in docs/09.

### P12 End-to-end QA and handover (commit: "test: end-to-end suite, final report and local tour")
- Playwright (chromium only, port 3199, webServer configured, demo mode): one test per tool using generated fixtures, covering upload, action, result and downloaded file validity (re-open the output with pdf-lib).
- Also tests for login, save, dashboard delete, GitHub commit, pull and version list. If the browser download is blocked, log a blocker and keep the unit tests.
- Performance check: generate a PDF of about 40 MB and run Merge, Compress and PDF to image on it. Record time and memory behaviour in docs/09 and fix anything that freezes the page.
- Run `npm run verify`, the e2e suite, `npm audit --omit=dev`, and a check that package.json has no ^ or ~.
- Write docs/12-LOCAL-TOUR.md: how to run (npm run dev, open http://localhost:3100), a click-through list for the owner covering every tool and flow, known limits.
- Write docs/FINAL-REPORT.md: phases and timestamps, test counts, decisions A-xxx, blockers, what still needs the owner's accounts, and the first live checks to run once accounts exist.

## 5. Final chat report (short)
Reply with: phases completed, blockers (if any), test counts, the commit list (git log --oneline), and the exact commands to start the app. Then stop. Do not push.

END OF MASTER BUILD
