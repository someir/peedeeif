# peedeeif: Security and Privacy Notes

## Principles
1. Files stay in the browser unless the user chooses Save or Commit.
2. Least access: users grant only chosen repositories. The app asks GitHub for the smallest permissions that work.
3. Secrets live only in environment variables. Never in code, logs, chat or the browser.

## Secrets
| Secret | Where it lives | Never |
|---|---|---|
| Supabase service-role key | Vercel and local env, server code only | In the browser, in `NEXT_PUBLIC_` variables |
| GitHub App private key and client secret | Vercel and local env | In the repo or in chat |
| User GitHub tokens | Encrypted in the database | Plaintext, logs, browser |
| Token encryption key | Env var, minimum 32 characters | In the repo |
`.env*` files (except `.env.example`) are git-ignored and hidden from Cursor.
If a secret is ever pasted anywhere public, rotate it immediately.

## Access control
Row-level security on every table. Storage paths start with the user's ID.
Auth is checked on the server with `getUser()`, never trusted from the client.

## Input handling
All server input is validated with zod. Uploads are checked on type (file
signature, not just extension), size (50 MB) and encryption status.

## Web hardening (Stage 8 unless noted)
Baseline headers from Stage 1. CSP, rate limiting on API routes, and dependency
audit in Stage 8.

## Privacy
- Visitors: no data stored.
- Users: only what the data document lists. Account deletion removes everything.
- Add a plain privacy page before launch.

## Known risks
- The project owner has database access and could technically read stored files. State this in the privacy page.
- A PDF can contain malicious content. We never execute it. Rendering uses pdfjs-dist in the browser.

## Launch checklist (Stage 8)
- [ ] Access tests pass
- [ ] No secrets in repo history (scan)
- [ ] CSP active with no console violations
- [ ] Rate limits on API routes
- [ ] Temporary file cleanup job running
- [ ] Privacy page published
- [ ] Backup and restore tried once
- [ ] Vercel and Supabase plan suits commercial use if charging
