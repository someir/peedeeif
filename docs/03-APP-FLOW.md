# peedeeif: App Flow

## Pages
Home `/` (tool grid) | `/tools/merge` | `/tools/split` | `/tools/compress` |
`/tools/sign` | `/login` | `/dashboard` (signed-in only)

## Visitor journeys (no login)
**Merge:** Home > Merge PDF > drop 2+ files > reorder or remove > Merge > Download.
**Split:** Home > Split PDF > drop one file > choose pages or "every page" > Split > Download (zip for many files).
**Compress:** Home > Compress PDF > drop one file > pick Low/Medium/High > Compress > see before and after size > Download.
**Sign:** Home > Sign PDF > drop one file > pick page > draw, type or upload signature > place and resize > Apply > Download.

## Signed-in journeys
**Log in:** Sign in > GitHub approval screen > Dashboard. Sign out returns to Home.
**Connect GitHub repositories:** Dashboard > Connect GitHub > GitHub install screen (choose repositories) > back to Dashboard showing connected repositories.
**Save:** after any tool finishes, the result screen shows Download and Save to my account > saved item appears under Saved documents.
**Commit:** Saved document or tool result > Commit to GitHub > pick repository, branch, folder > enter commit message > Commit > success with commit ID and link, recorded in version history.
**Pull:** Any tool > Pull from GitHub > browse repositories, folders and files (PDF files only) > pick a file > it opens in the tool.
**Dashboard:** Recent activity and Saved documents lists > search box filters by file name > open an item to see its version history.

## When something goes wrong (every case ends somewhere useful)
| Problem | What the user sees | Where they land |
|---|---|---|
| File is not a PDF | "This is not a PDF." | Stays on upload zone |
| File over 50 MB | "Files must be 50 MB or smaller." | Stays on upload zone |
| Password-protected PDF | "This PDF is locked. Unlock it first, then try again." | Stays on upload zone |
| Damaged PDF | "We couldn't read this file." | Stays on upload zone |
| Browser runs out of memory | "This file is too big for your browser. Try fewer or smaller files." | Back to upload zone, files kept |
| Compression can't shrink | "No savings possible." Offers the original. | Result screen |
| Not signed in | Prompt to sign in, then returns to where they were | Same tool |
| Login cancelled or failed | "Sign in didn't finish." Try again button | /login |
| GitHub not connected | "Connect GitHub to continue." | Connect flow, then back |
| Repository access removed | "We can't reach this repository." Reconnect button | Dashboard |
| Commit rejected (branch protection, conflict) | GitHub's reason in plain words, with Choose another branch | Commit dialog, file kept |
| Pull file missing | "That file no longer exists." | File browser |
| Too many requests | "Slow down a little and try again shortly." | Same screen |
| Save fails | "Couldn't save. Your download is still available." Retry button | Result screen |
