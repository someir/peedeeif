# peedeeif: Technical Requirements (v1)

| Area | Choice | Why, in plain English |
|---|---|---|
| Web app | Next.js 15 (App Router), TypeScript strict | One codebase for pages and the small server parts. Strict types catch mistakes early. |
| Look and feel | Tailwind CSS, shadcn/ui, lucide-react | Ready-made accessible parts, so screens stay consistent. |
| PDF work | pdf-lib (merge, split, sign), pdfjs-dist (preview, render) | Runs in the visitor's browser. Files stay on their device and we pay for no servers. |
| Compression | In-browser re-encoding of page images with Low/Medium/High presets | Real shrinking needs image re-encoding. Trade-off: pages may become images, so text may not be selectable. To be proven in a spike in Stage 6. |
| Signing | signature_pad + pdf-lib | Draw, type or upload a signature and place it on a page. Visual only. |
| Accounts and data | Supabase (Postgres, Auth, Storage) | One service for logins, the database and file storage, with per-user access rules (RLS). |
| Login | Supabase Auth with GitHub | No passwords. Users already have GitHub accounts. |
| GitHub access | GitHub App, server-side installation tokens (@octokit/auth-app, @octokit/rest) | Users grant access to chosen repositories only. Tokens never reach the browser. |
| Checks | zod (input validation), Vitest (tests, including access-rule tests) | Bad input is rejected at the door. Tests prove one user cannot see another's data. |
| Hosting | Vercel (Hobby plan while non-commercial) | Every push to main goes live automatically. Moving to Pro is needed if the site earns money. |
| Local setup | Windows 10, Git Bash, Node 24, npm 11, port 3100 | Locked by the owner. |
| Backups | Free plan has no managed backups. v1 relies on GitHub for document history and a manual database export script. | Honest limit of the free plan. Paid plan adds daily backups. |

## Data flow rules
1. PDF bytes never go through Next.js API routes or Server Actions. Vercel limits request bodies to about 4.5 MB.
2. Uploads go from the browser straight to Supabase Storage using signed upload URLs. The server only handles storage paths.
3. Commit to GitHub: the server reads the file from Storage, then pushes it with the GitHub Git Data (blob) API.
4. Pull from GitHub: the server downloads the file from GitHub into a temporary Storage folder, then gives the browser a signed download URL. The token is never sent to the browser.

## Limits to design around
- 50 MB per file (Supabase free plan limit and browser memory).
- Vercel Hobby functions time out quickly, so commit and pull must be efficient. Revisit if a 50 MB commit times out.
- Free storage is small (1 GB). Temporary files are removed after 24 hours.

## Connects to
GitHub (login and App), Supabase, Vercel. Nothing else in v1.

## Decisions still needed before building the affected stage
1. Stage 3: one GitHub App for both login and repo access, or an OAuth App for login plus a GitHub App for repos.
2. Stage 3: store tokens encrypted in a database column or use Supabase Vault.
3. Stage 6: compression method after the spike (page re-rendering, or re-encoding embedded images only).
4. Stage 8: custom domain.
5. Before launch: Vercel Pro and Supabase Pro if the site becomes commercial.
