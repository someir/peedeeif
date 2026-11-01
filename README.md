# peedeeif

Merge, split, and compress PDFs in the browser. Sign a PDF with a visual
signature, and, when you are signed in, keep document versions in your own
GitHub repository.

Stage 1 is the app shell. The tool, login, and dashboard screens are
placeholders.

## Stack

Next.js 15 (App Router), React 19, TypeScript (strict), Tailwind CSS 4,
shadcn/ui, Vitest. Accounts and file storage will use Supabase. Repository
access will use a GitHub App. Nothing in this stage talks to those services.

## Prerequisites

- Node.js 20.9 or newer (this repo is developed on Node 24)
- npm 11
- Git Bash on Windows

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3100.

`.env.local` can stay empty in Stage 1. The dev server and production build do
not read those variables until a later stage calls the env helpers.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Next.js dev server on port 3100 |
| `npm run build` | Production build |
| `npm start` | Production server on port 3100 |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest once |
| `npm run test:watch` | Vitest in watch mode |
| `npm run check` | typecheck, lint, test, and build |

## Structure

```
src/app/                  pages, layout, and the health route
src/components/ui/        shadcn/ui components
src/components/layout/    header and footer
src/components/tools/     tool card
src/lib/                  shared helpers, constants, env parsing
src/types/                shared types
tests/unit/               Vitest tests
docs/                     product and technical documents
```

Product requirements, technical choices, and the working agreement are in
[docs/](docs/).

## License

[MIT](LICENSE)
