# STAGE 1: Project Scaffold (peedeeif)

Work ONLY in /d/peedeeif/github (D:\peedeeif\github), shell: Git Bash.
Read `.cursor/rules/*.mdc` first, then the documents listed in
`.cursor/rules/02-docs.mdc`. Follow them.

## Step 0: Preflight
Print the output of:
`echo "$BASH_VERSION"; pwd; git remote get-url origin; node -v; npm -v; bash scripts/verify-context.sh`
STOP only if the root is not /d/peedeeif/github, origin is not someir/peedeeif,
verify-context fails, or you are a cloud/worker agent.

## Scope
Scaffold ONLY. No auth, database, Supabase clients, PDF logic or GitHub logic.
Placeholder pages show an intentional "Coming in Stage N" state with a one-line
description taken from `docs/01-PRD.md`.
Windows 10, Node 24.x, npm only, no global installs. On EPERM/EBUSY retry once
or twice; never disable security software or elevate privileges.
`README.md` is tracked and modified locally. Do not touch git history, branches
or remotes. No commits, no pushes. Do not modify files in `docs/`.

## Step 1: Create the Next.js app
```bash
SCAFFOLD="$(mktemp -d)"
cd "$SCAFFOLD"
npx --yes create-next-app@15 peedeeif --ts --tailwind --eslint --app --src-dir \
  --import-alias "@/*" --use-npm --skip-install --yes
rm -rf "$SCAFFOLD/peedeeif/.git"
cp -rn "$SCAFFOLD/peedeeif/." /d/peedeeif/github/
cd /d/peedeeif/github
rm -rf "$SCAFFOLD"
npm install
```
If a flag is rejected, adapt and report it. Keep the Tailwind major version that
create-next-app@15 installs. Do not overwrite existing files; merge any missing
.gitignore entries into ours.

## Step 2: Dependencies (ALL exact-pinned)
Runtime: @supabase/supabase-js, @supabase/ssr, pdf-lib, pdfjs-dist,
@octokit/rest, @octokit/auth-app, zod, react-dropzone, signature_pad,
lucide-react.
Dev: vitest, @vitejs/plugin-react, jsdom, @testing-library/react,
@testing-library/jest-dom, @testing-library/user-event.
Next.js stays on 15.x. After ALL installs including shadcn, replace every `^`
and `~` in package.json with the exact resolved version from package-lock.json,
then run `npm install` again.
Set `"name": "peedeeif"`, `"private": true`,
`"engines": { "node": ">=20.9.0 <25" }`.

## Step 3: shadcn/ui
Initialise with the current CLI, non-interactive (for example
`npx shadcn@latest init -y -d`; adapt flags if needed; base colour neutral, CSS
variables yes), for Next.js 15 and the installed Tailwind version. Add: button,
card, input, badge, progress, dialog, dropdown-menu, skeleton, separator,
sonner. Use sonner, not the deprecated toast component.
Apply the colours and fonts from `docs/04-DESIGN-BRIEF.md` to the theme
variables, using Inter and JetBrains Mono through next/font.

## Step 4: Strict TypeScript
Enable `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`,
`noFallthroughCasesInSwitch`, `forceConsistentCasingInFileNames`. Fix errors
properly. No `any`, no suppression comments.

## Step 5: package.json scripts
dev: `next dev -p 3100` (no --turbopack) | build: `next build` |
start: `next start -p 3100` | lint: `eslint .` (not `next lint`, which is
deprecated in late 15.x) | typecheck: `tsc --noEmit` | test: `vitest run` |
test:watch: `vitest` |
check: `npm run typecheck && npm run lint && npm run test && npm run build`
Make sure ESLint ignores `.next`, `node_modules` and generated shadcn files only
if they truly cannot pass; report anything ignored.

## Step 6: Structure (exactly this, no extra empty folders)
```
src/app/layout.tsx            # metadata, fonts, <Toaster/>, header/footer
src/app/page.tsx              # hero + grid of 4 ToolCards
src/app/globals.css
src/app/login/page.tsx        # Coming in Stage 3
src/app/dashboard/page.tsx    # Coming in Stage 4
src/app/tools/merge/page.tsx      # Coming in Stage 5
src/app/tools/split/page.tsx      # Coming in Stage 5
src/app/tools/compress/page.tsx   # Coming in Stage 6
src/app/tools/sign/page.tsx       # Coming in Stage 6
src/app/api/health/route.ts   # GET {status:"ok",time:ISO}, nodejs, force-dynamic
src/components/ui/            # shadcn output
src/components/layout/site-header.tsx   # "peedeeif", nav: Tools, Dashboard, Sign in
src/components/layout/site-footer.tsx   # MIT note + repo link from constant
src/components/tools/tool-card.tsx      # typed props, lucide icon, accessible
src/lib/utils.ts              # cn()
src/lib/constants.ts          # typed TOOLS array + REPO_URL
src/lib/env.ts                # zod, see Step 7
src/types/tool.ts             # ToolId union, Tool interface
tests/unit/constants.test.ts  # unique ids, hrefs start /tools/, 4 entries
tests/unit/env.test.ts        # env parse success + failure
vitest.config.ts
vitest.setup.ts
.env.example
```
Tool cards: Merge PDF, Split PDF, Compress PDF, Sign & Commit. Original, concise
copy following `docs/04-DESIGN-BRIEF.md`. Do not imitate any existing PDF site.
REPO_URL = "https://github.com/someir/peedeeif".
Do NOT claim "files never leave your device" for the Sign & Commit card.

## Step 7: src/lib/env.ts
Two lazy functions, never executed at import or build time:
- getPublicEnv(): NEXT_PUBLIC_SUPABASE_URL (url), NEXT_PUBLIC_SUPABASE_ANON_KEY
  (non-empty), NEXT_PUBLIC_SITE_URL (url)
- getServerEnv(): SUPABASE_SERVICE_ROLE_KEY, GITHUB_APP_ID,
  GITHUB_APP_CLIENT_ID, GITHUB_APP_CLIENT_SECRET, GITHUB_APP_PRIVATE_KEY,
  TOKEN_ENCRYPTION_KEY (min 32 chars)
Typed parsed objects; readable error listing missing vars. The build must
succeed with NO env vars set. `.env.example` lists all with empty values and a
one-line comment each. Confirm `.env*` except `.env.example` is git-ignored.

## Step 8: next.config.ts
Headers for all routes: X-Content-Type-Options nosniff,
Referrer-Policy strict-origin-when-cross-origin, X-Frame-Options DENY,
Permissions-Policy camera=(), microphone=(), geolocation=(). No CSP yet.

## Step 9: Vitest
jsdom, `@/` alias, vitest.setup.ts importing `@testing-library/jest-dom/vitest`.

## Step 10: README
Description, stack, prerequisites (Node 20+, npm, Git Bash on Windows), setup
(`npm install`, `cp .env.example .env.local`, `npm run dev`,
http://localhost:3100), scripts table, structure, link to `docs/`, MIT license.
Accurate to what exists.

## Acceptance criteria (show real output)
1. `npm run typecheck` exits 0
2. `npm run lint` exits 0, no warnings
3. `npm test` all pass
4. `npm run build` succeeds with NO env vars set
5. `grep -rnE ":\s*any\b|\bas any\b|<any>" src tests --include=*.ts --include=*.tsx` empty
6. `grep -nE '"[~^]' package.json` empty
7. Start the dev server in the background; for `/`, `/tools/merge`,
   `/tools/split`, `/tools/compress`, `/tools/sign`, `/login`, `/dashboard`,
   `/api/health` run
   `curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3100<path>`;
   all 200. Then stop only that server (`netstat -ano | grep :3100`, then
   `taskkill //F //PID <pid>`) and confirm the port is free.
8. `grep -rlIU $'\r' --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.git .`
   empty; convert offenders with `sed -i 's/\r$//'`
9. `bash scripts/verify-context.sh` prints OK
10. No commits, no pushes, `docs/` unchanged (`git status --short docs` shows only untracked files, no edits)

## Report back
1. Versions: next, react, tailwindcss, typescript, @types/node, vitest, shadcn CLI
2. Output of criteria 1-4 (last ~20 lines each)
3. `git status --short` and `find src tests -type f | sort`
4. Output of criteria 5-10
5. Deviations with reasons
6. Install warnings/deprecations
7. Every path outside /d/peedeeif/github you touched
