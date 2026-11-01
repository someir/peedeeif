# peedeeif

Twelve PDF tools that run in the browser. You can save a result to an account and commit it to a GitHub repository you choose.

Merge, split, rotate, delete pages, add page numbers, sign, watermark, remove metadata, compress, and convert between images, text, and PDF.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3100.

`.env.development` sets demo mode. A banner says your data stays on this computer. Sign in with "Continue as demo user". Files, history, and repositories are stored under `.local-data/`, which is not committed.

## Demo mode

Demo mode is for this computer. It does not call Supabase or GitHub. Production must not set demo mode. The app throws at startup if `PEEDEEIF_MODE=demo` and `NODE_ENV=production`.

Live mode needs the accounts in `docs/10-LAUNCH-CHECKLIST.md`.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Next.js on port 3100 |
| `npm run verify` | typecheck, lint, unit tests, and build |
| `npm test` | Unit tests |
| `npm run build` | Production build |

## License

MIT. See [LICENSE](LICENSE).

## Contributing

Open an issue or a small pull request on the repository. Do not add a dependency that is not already agreed. Do not commit secrets.
