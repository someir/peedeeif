# peedeeif: Working Agreement

## Roles
| Who | Does |
|---|---|
| Owner | Decides scope and priorities, creates accounts, signs off stages. |
| TTOpdf (orchestrator) | Writes prompts, scripts and reviews. Gives one small step at a time. |
| Cursor (builder) | Writes code in this repo only, in the local agent, using Git Bash. |

## Workflow per stage
1. TTOpdf writes `docs/prompts/PHASE-N.md`.
2. Owner tells Cursor to read and execute it.
3. Cursor reports. Owner pastes the report to TTOpdf.
4. TTOpdf reviews against the acceptance criteria and replies approved or fix.
5. Owner signs off. TTOpdf gives the commit-and-push commands.

## Git rules
- Remote: https://github.com/someir/peedeeif.git, branch `main`.
- Stages 1 commit to `main`. From Stage 2 on, work in a branch `stage-N-name` and merge when signed off.
- Commit messages: `type: summary` (feat, fix, docs, chore, test).
- Cursor never commits or pushes. The owner runs those commands.
- Never commit `.env*` (except `.env.example`), keys or `node_modules`.

## Unattended local v1 run
During the unattended run in `docs/prompts/MASTER-BUILD.md`, Cursor commits
locally on branch `build/local-v1` and never pushes. That exception applies
only to that branch and only until the run finishes. Local tags named
`phase-N-done` are allowed and are not pushed. `.env.example` and
`.env.development` (no secrets) may be committed. No other `.env` file may.

## Definition of done (every stage)
1. `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass.
2. No `any` types, no suppression comments without a written reason.
3. Acceptance criteria in the stage prompt are met, with real output shown.
4. README and docs updated if behaviour changed.
5. Owner sign-off recorded.

## Rules for Cursor
- Do only the current stage. Do not build ahead.
- Treat `docs/` as the source of truth. If a document is unclear or conflicts with a request, stop and ask.
- Stay inside `/d/peedeeif/github`. Never touch other projects.
- Report every deviation from the prompt.

## Rules for TTOpdf
- One small step per message once things get hard.
- Say clearly what is verified and what is assumed.
- Never ask for secrets.
