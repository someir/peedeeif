# Local tour

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3100.

Demo mode is already set in `.env.development`. The banner says your data stays on this computer.

## Click through

1. Home. Read the short sections, then open a tool from the grid.
2. Sign in. Use "Continue as demo user". You land on the dashboard.
3. Merge. Add two PDFs, change the order with the buttons, and merge. Download the result.
4. Split. Add one PDF. Try a range such as `1`, then every N pages, then each page. Several files download as a zip.
5. Rotate. Turn one page, then turn all pages.
6. Delete pages. Leave at least one page. Deleting every page is refused.
7. Page numbers. Change the place, the format, and the start number.
8. Watermark. The text starts as DRAFT. Change the size and the opacity.
9. Remove metadata. The result lists what was found and what remains.
10. Image to PDF. Add a JPG or PNG. WebP, GIF and BMP also work. HEIC is refused.
11. PDF to image. Choose PNG or JPG and a scale from 1x to 3x.
12. PDF to text. If the file has no text, the page says it looks scanned and that text recognition is not available.
13. Compress. Keep text leaves the text selectable. Smaller rebuilds the pages as pictures and says so.
14. Sign. Type a name, place it, and read the line that this is not a certified signature.
15. On any result, choose Save to my account. Open the dashboard, rename or delete the file, and confirm the prompt.
16. Account. Connect a repository name. Go back to a result, choose Commit to GitHub, and enter that repository. The commit id is shown in full.
17. Account again. Choose the repository, open the file, download a version, or choose Use this version. That saves a new copy on the dashboard.
18. Privacy, Terms, and Open source are linked from the footer.

## Known limits

- 50 MB per file. Merge and Image to PDF also refuse a combined total over 150 MB.
- Password-protected PDFs are detected and not unlocked.
- A signature is visual only.
- Demo mode keeps files, history, and git repositories under `.local-data/` on this computer.
- Live sign-in, Supabase storage, and the GitHub App are written and tested with mocks. They need the accounts in `docs/10-LAUNCH-CHECKLIST.md`.
- The in-memory rate limit is not shared across hosts.
