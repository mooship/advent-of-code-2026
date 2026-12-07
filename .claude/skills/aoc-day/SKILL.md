---
name: aoc-day
description: Solve an Advent of Code 2026 day in this repo, then test, review and PR it. Use whenever the user gives a day number, pastes puzzle text, says solve, next day, part 2 or wrong answer, or asks for the tests, a review or the PR of a day. Answer first, polish after.
---

# AoC day

The order is the point: **first get the right answer in front of the user, and only then tests, review and PR.** An accepted answer earns the points; a merged PR earns none. Nothing in phase 3 may delay phases 1 and 2. `AGENTS.md` holds the code standards, and they apply from the first line you write.

The day number is the skill argument, or ask once if it is missing.

## Phase 0: prep (before the puzzle unlocks if possible)

- `bun run start N` does it all: `main` up to date, the `day-NN` branch (switched to if it exists), the scaffold if missing, and the input fetched the moment the puzzle unlocks (it waits). Never touch `.env`. If it fails, report the message; if `input.txt` is still missing when you need it, say so and wait. When `start` runs in the background waiting for the unlock, its exit wakes you: do not also schedule polling wake-ups for it, and stop any that are pending once it returns.

## Phase 1: part 1, race mode

1. Get the puzzle text with `bun run puzzle N --wait` (or use what the user pasted) and read all of it, including every example and the edge cases hidden in the prose. Check the input's size and shape (`wc`, `head`) and pick the algorithm from that before writing code.
2. Put the puzzle's example in `example.txt` exactly as given. If the puzzle gives several examples, check them all (the part 1 and part 2 examples may differ: part 2's goes in `example2.txt`).
3. Implement in `solution.ts`: `parse`, the solving logic, `part1` composing them. Clean and simple, nothing speculative.
4. `bun run solve N --example` and compare with the answer stated in the puzzle. If it differs, fix it before touching the real input.
5. `bun run solve N --part 1`, submit it with `bun run submit N 1 <answer>` (pre-approved, no prompt), then tell the user `Part 1: <answer>`, a one-line method and the verdict. On Correct, go straight to part 2.

Do not write tests, run lint or `check`, commit, or open anything during this phase.

## Phase 2: part 2, race mode

Same loop once part 1 is accepted: run `bun run puzzle N` again to read part 2 (or use what the user pastes). Reuse part 1 and add a seam for the changed rule only now (see Principles in `AGENTS.md`). Re-run the example for part 1 as a regression check, submit with `bun run submit N 2 <answer>`, then give `Part 2: <answer>` and the one-line method.

### If an answer is rejected

Stop and follow the `aoc-wrong-answer` skill. Do not submit variations.

## Phase 3: wrap-up, only after both answers are accepted (the submit reports correct, or the user says so or says to wrap up)

Do these in order. The accepted answers must stay unchanged throughout.

1. **Tests.** Turn the `it.todo` stubs in `solution.test.ts` into real tests using the example answers from the puzzle text, plus any edge case that caught you out. `bun run test dayNN` must pass.
2. **Wrap-up log.** If a helper was written inline that another day might need, append a line to `src/lib/CANDIDATES.md`. If one already listed is needed again, move it into `src/lib` with a test and delete its line.
3. `bun run fix`, then `bun run check`. It must be green.
4. **Commit** `feat: solve day N` with only `solution.ts` and `solution.test.ts` (plus `src/lib` or `CANDIDATES.md` if touched). Check `git status` first: no `input.txt`, `puzzle.txt`, `example*.txt` or `.env` may be staged.
5. **PR and review in parallel.** Start the `aoc-reviewer` agent on `git diff main...HEAD` **in the background**, then without waiting `git push -u origin day-NN` and `gh pr create` titled `feat: solve day N` (a two-to-three line body on the approach and both timings, with no "Generated with" or other assistant attribution). Do not enable auto-merge yet: it would land the PR on a green `Check` before the reviewer reports. Run `gh pr merge --auto --squash` once the reviewer has reported and its important findings are applied.
6. Own the PR to merge and clean up as `AGENTS.md` steps 7 and 8 say, then reply with the PR URL. When the reviewer reports (before enabling auto-merge), apply only the important findings (anything marked `CHANGES ANSWER?` needs particular care), re-run both real answers (`bun run solve N`) and confirm they are identical to the accepted ones, run `bun run fix` and `bun run check`, then push to the same branch. If CI goes red, fix it on the branch.

## Reviewing a day on request

When the user asks for a review of a day or PR, run the `aoc-reviewer` agent on `git diff main...day-NN` and relay its findings, most important first. Don't rewrite an accepted, working solution unless asked.

## Never

Read or print `.env`, submit answers by any route other than `bun run submit`, reach adventofcode.com by any route other than `bun run fetch`, `puzzle` and `submit`, commit puzzle inputs or text, push to `main`, or force-push.
