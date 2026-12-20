---
name: verify
description: See a change working from a fresh clone, headless, with test data only. Use after changing scripts/, src/lib or a day's solution, before reporting it done.
---

# Verify a change

1. Install and run the fast checks: `bun install --frozen-lockfile && bun run check` (lint, typecheck, lib and script tests).
2. Exercise the changed part:
   - Library or script change: `bun test <the changed test file>`, plus a new test for the new behaviour.
   - Day solution: `bun run solve N --example` must print every answer stated in the puzzle. Do not run `bun run solve N` on real input or call `fetch`, `puzzle` or `submit` just to verify; they hit adventofcode.com.
3. Try something that should fail: a malformed input, a repeated or locked-out submit (covered by the script tests), or a wrong example answer. Confirm the error is the expected one.
4. Show the command output in your report. Use only test data and git-ignored example files; never commit inputs or puzzle text.
