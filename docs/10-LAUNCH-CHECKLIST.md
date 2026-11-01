# Launch checklist

Do these in order. Do not put secret values in this file, in git, or in chat.

## 1. Supabase
- Create a project.
- Run `supabase/migrations/0001_init.sql`.
- Confirm every table has row level security and the storage bucket is private.
- Copy the project URL and the anon key into the host's environment. The service-role key stays server-only.
- Schedule `public.cleanup_temp_files()` daily, or call `/api/cron/cleanup` with the cron secret.

## 2. GitHub App and OAuth
- Create a GitHub App with access only to the repositories the user chooses.
- Set the callback to the deployed `/api/auth/github` path.
- Store the app id, client secret, and private key in the host's environment. Do not commit them.
- In Supabase Auth, enable the GitHub provider with the same OAuth client.

## 3. Vercel
- Import the repository.
- Set the production environment to live. Do not set `PEEDEEIF_MODE=demo` in production. The app refuses to start if both are set.
- Add `CRON_SECRET`, `TOKEN_ENCRYPTION_KEY` (at least 32 characters), and `DATABASE_URL`.
- Confirm `vercel.json` calls `/api/cron/cleanup` daily and the request sends `Authorization: Bearer` plus the cron secret.

## 4. Domain
- Attach the domain.
- Set `NEXT_PUBLIC_SITE_URL` to that `https` origin so the sitemap and metadata match it.
- Add the Supabase origin to `connect-src` in `next.config.ts` before the first live sign-in. The current policy allows this site only.

## 5. Secrets
- Confirm `.env` files other than `.env.example` and `.env.development` are not in git.
- Confirm no token is written to logs.
- Rotate any secret that was pasted into a ticket or a chat.

## 6. First live checks
- Sign in with GitHub and open the dashboard.
- Save a small PDF and download it again.
- Connect one repository, commit a file, and open the commit.
- Pull that file and open an older version.
- Delete the account data and confirm the rows and storage objects are gone.
- Load a tool page and confirm the browser reports no Content-Security-Policy violations.
- Send more than the rate limit to one API route and confirm a 429.

## 7. Rollback
- Keep the previous deployment in the host.
- If sign-in or storage fails, point the domain back at that deployment.
- Do not delete the database during a rollback. Restore from `scripts/backup-db.sh` only when the dump has been tried once.
