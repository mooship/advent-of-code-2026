# Review instructions

- A leak of `.env`, `AOC_SESSION`, puzzle inputs, puzzle text or examples (committed, logged or sent anywhere) is always Important, as is a change that weakens `scripts/guard.ts` or the deny list.
- A path that could submit a wrong or repeated answer (bypassing `bun run submit`, `.submissions.json` checks or the lockout) is always Important.
- A solution that fails the stated examples, or mixes parsing with solving, is Important.
- Behaviour claims need file:line evidence.
- Note when a bug is part of a pattern seen elsewhere in the diff.
- Skip lockfiles and anything CI already checks (`bun run check`: Biome, tsc, tests).
- Style and naming are Nits, at most five.
