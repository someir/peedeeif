# peedeeif: Product Requirements (v1.1)

**Goal:** Anyone can run twelve PDF tools in their browser. Files stay on the
device unless the person chooses Save or Commit. Signed-in users can keep a
history and store document versions in their own GitHub repository.

**Who uses it:**
- **Visitor:** no account. Uses every PDF tool.
- **Signed-in user:** logs in with GitHub (or continues as the demo user on a local demo). Gets a dashboard, saved documents and GitHub version control.
- **Owner:** runs the site. No admin screens in v1.

## Features

| # | Feature | Who | Done when |
|---|---|---|---|
| 1 | Merge PDF | Visitor, User | Dropping 2+ PDFs, reordering them and downloading gives one PDF whose page count equals the total of the inputs. Combined size over 150 MB is refused in plain language. |
| 2 | Split PDF | Visitor, User | Entering "1-3, 5" gives a download with exactly pages 1, 2, 3 and 5. Ranges, every N pages, and one file per page all work. Several files download as a zip. |
| 3 | Compress PDF | Visitor, User | Keep text and Smaller modes are offered. An image-heavy PDF shrinks on Smaller. If it cannot shrink, the user is told and the original is offered. Before and after size are shown. |
| 4 | Sign PDF | Visitor, User | The user draws, types or uploads a signature, places it on a page and downloads a signed PDF. The screen says this is a visual signature, not a legally certified digital one. |
| 5 | Upload zone | Visitor, User | Drag and drop works, and so does a button. A progress bar shows. Non-PDFs, files over 50 MB, password-protected PDFs and damaged PDFs get a clear message. |
| 6 | Sign in with GitHub | User | The user logs in, lands on the dashboard and can sign out. Demo mode offers "Continue as demo user". |
| 7 | Dashboard | User | Recent activity and Saved documents show, are searchable by file name, and show only that user's own items. |
| 8 | Save to my account | User | A saved result appears under Saved documents. The upload is explained before confirm. A second account cannot open it. |
| 9 | Commit to GitHub | User | The user picks repository, branch and folder, enters a commit message, and the commit appears. Its commit ID is recorded in the app. |
| 10 | Pull from GitHub | User | The user browses a repository's files, picks a PDF and opens it in a tool or in saved documents. |
| 11 | Version history | User | Each saved document shows its commits (ID, date, message, size) with a way to download a version or use it as a new saved document. |
| 12 | Rotate PDF | Visitor, User | The user rotates one page or every page by 90 degrees left, 90 degrees right, or 180, and the thumbnails show the change. |
| 13 | Delete pages | Visitor, User | The user picks pages visually or by range and downloads a PDF without those pages. Deleting every page is refused. |
| 14 | Page numbers | Visitor, User | The user chooses position, format (1, Page 1, or 1 of N), start number, whether to skip the first page, size and margin, and the numbers appear on the pages. |
| 15 | Watermark | Visitor, User | The user adds text or an image watermark, sets size, opacity, colour and rotation, chooses single or tiled, and limits it to all pages or a range. |
| 16 | Remove metadata | Visitor, User | Info, XMP, Producer and Creator are cleared, and the screen lists what was found before and after. |
| 17 | Image to PDF | Visitor, User | JPG and PNG are embedded. WebP, GIF and BMP are accepted. The user picks page size, orientation, margin and order. HEIC and other unsupported types get a plain refusal. Combined size over 150 MB is refused. |
| 18 | PDF to image | Visitor, User | The user picks PNG or JPG, a scale from 1x to 3x, and which pages. Several images download as a zip. The job shows progress and can be cancelled. |
| 19 | PDF to text | Visitor, User | Text is extracted per page, with optional page separators, and can be downloaded as .txt or copied. A PDF with no text says it looks scanned and that OCR is not available. |

**Later:** Protect PDF and Unlock PDF. pdf-lib cannot encrypt, and a WASM engine needs a spike before either is built.

**Not in this version:** OCR, editing existing PDF text, converting to or from Word, HEIC, legally certified digital signatures, mobile app, sharing or teams, payments or paid plans, languages other than English, GitLab or Bitbucket.

## Confirmed assumptions
1. Tools work without login. Files from visitors are never stored.
2. Maximum file size is 50 MB per file. Merge and Image to PDF also refuse a combined size over 150 MB.
3. Saved documents are kept until the user deletes them. Temporary files are deleted after 24 hours.
4. Users choose which repositories the app can access. Nothing else on their GitHub account is touched.
5. The site is free to use in v1.
6. Tool work runs in the browser. Save and Commit say so before any upload.
