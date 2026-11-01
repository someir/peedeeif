# peedeeif: Product Requirements (v1)

**Goal:** Anyone can merge, split, compress and sign PDFs in their browser
without their files being sent to a server. Signed-in users can also keep a
history of their work and save document versions to their own GitHub
repository.

**Who uses it:**
- **Visitor:** no account. Uses the four PDF tools.
- **Signed-in user:** logs in with GitHub. Gets a dashboard, saved documents
  and GitHub version control.
- **Owner:** runs the site. No admin screens in v1.

## Features

| # | Feature | Who | Done when |
|---|---|---|---|
| 1 | Merge PDF | Visitor, User | Dropping 2+ PDFs, reordering them and downloading gives one PDF whose page count equals the total of the inputs. |
| 2 | Split PDF | Visitor, User | Entering "1-3, 5" gives a download with exactly pages 1, 2, 3 and 5. An "every page" option gives one file per page. |
| 3 | Compress PDF | Visitor, User | Choosing Low, Medium or High shrinks an image-heavy test PDF and shows the before and after size. If it can't shrink, the user is told and the original is offered. |
| 4 | Sign PDF | Visitor, User | The user draws, types or uploads a signature, places it on a page and downloads a signed PDF. This is a visual signature, not a legally certified digital one. |
| 5 | Upload zone | Visitor, User | Drag and drop works. A progress bar shows. Non-PDFs, files over the size limit and password-protected PDFs get a clear message. |
| 6 | Sign in with GitHub | User | The user logs in, lands on the dashboard and can sign out. |
| 7 | Dashboard | User | "Recent activity" and "Saved documents" show, are searchable by file name, and show only that user's own items. |
| 8 | Save to my account | User | A saved result appears under Saved documents. A second test account cannot open it. |
| 9 | Commit to GitHub | User | The user picks repository, branch and folder, enters a commit message, and the commit appears on GitHub. Its commit ID is recorded in the app. |
| 10 | Pull from GitHub | User | The user browses a repository's files, picks a PDF and opens it in a tool. |
| 11 | Version history | User | Each saved document shows its commits (ID, date, message) with a link to GitHub. |

**Not in this version:** OCR, editing PDF text, converting to or from Word or
images, legally certified digital signatures, password-protecting or unlocking
PDFs, mobile app, sharing or teams, payments or paid plans, languages other
than English, GitLab or Bitbucket.

## Confirmed assumptions
1. Tools work without login. Files from visitors are never stored.
2. Maximum file size is 50 MB per file (browser memory and Supabase free-plan limit).
3. Saved documents are kept until the user deletes them. Temporary files are deleted after 24 hours.
4. Users choose which repositories the app can access. Nothing else on their GitHub account is touched.
5. The site is free to use in v1.
