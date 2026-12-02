# Advent of Code 2026

TypeScript on Node 26, Biome, Vitest, pnpm. Goal: the fastest correct answer for both parts of each day, as clean code. A clear model of the puzzle is also the quickest route to a correct answer.

## Principles (in priority order)

1. **Correct on the first submit.** A wrong answer locks submissions for a growing penalty. Pass the example, re-read the statement, then run the real input. Never guess.
2. **Simplest thing that solves the puzzle as stated.** Nothing speculative: no unused options, generic frameworks, single-implementation interfaces, helpers "for later", or handling of inputs the puzzle rules out. Do not build for part 2 before you have seen it.
3. **Model the puzzle's real concepts**, and pass puzzle numbers (sizes, step counts) as arguments, so a twist is a small edit.
4. **Flexibility loses every tie.** Add a seam (a function or parameter, or one more union variant) only when the second variant actually appears.

## Code rules

- Each day has `parse` (text to typed model), the solving logic, and `part1`/`part2` that only compose them. Parsing never mixes with solving.
- Pure functions: no module-level mutable state, no mutating parsed input. Parse once per part.
- Descriptive names (`guardPosition`, not `gp`); single letters only for `x`/`y` and tiny loops.
- A `type`/`interface` for each concept (robot, range, hand), not parallel arrays or tuples.
- Named constants for puzzle rules (`const STEPS = 100`); parameters for what changes between parts.
- No duplicated logic between parts: share the function, vary the argument.
- Take the narrowest input (`Point[]`, not the whole state) and take behaviour as a function (`bfs` takes `next`). Prefer plain functions and types over classes; use a class only for a structure with real invariants (a priority queue).
- No dead or commented-out code, no debug `console.log`. Comment only a non-obvious why (puzzle rule, invariant, AoC quirk).
- No `any`, non-null `!`, or `@ts-ignore`. Prefer `map`/`filter`/`reduce`/`for...of` over index juggling unless a measured hot loop needs otherwise.

## Choosing the algorithm

Pick from the input size before coding. A clean brute force is right for small input. For a huge step count or range, use the structural solution straight away. Measure with `pnpm run solve`, which prints time per part, and optimize only what the timing shows is slow.

| Puzzle shape                                    | Use                                                      |
| ----------------------------------------------- | -------------------------------------------------------- |
| Shortest path, unweighted                       | `bfs`                                                    |
| Cheapest path with weights                      | `dijkstra` (`heuristic` for A*)                          |
| Simulate N steps, N huge                        | `iterate` (cycle detection)                              |
| Overlapping subproblems                         | `memoize` or DP                                          |
| Ranges and intervals                            | `mergeRanges`, or sort and sweep                         |
| Cycles that must align                          | `lcm` / `crt` (bigint)                                   |
| Dependencies / ordering                         | `topologicalSort`                                        |
| Grids                                           | `grid`, `neighbors`, `DIRS4`/`DIRS8` from `#lib/grid.ts` |
| Counting                                        | `counter` / `DefaultMap`                                 |
| Merging groups                                  | `UnionFind`                                              |
| Smallest value where a monotone condition holds | `binarySearch`                                           |
| Many rectangle sums                             | `prefixSums` + `rectSum`                                 |
| 3D points                                       | `Point3`, `DIRS6`, `manhattan3`                          |

## `src/lib` (use before writing a helper; do not open the files to find exports)

- `input`: `lines`, `paragraphs`, `ints`, `grid`, `digitGrid`
- `grid`: `Point`, `DIRS4`, `DIRS8`, `pointKey`, `inBounds`, `neighbors`, `manhattan`, `findAll`, `Point3`, `DIRS6`, `manhattan3`, `prefixSums`, `rectSum`
- `arrays`: `chunk`, `windows`, `transpose`, `pairs`, `combinations`, `permutations`
- `math`: `sum`, `product`, `gcd`, `lcm`, `mod`, `range`, `mergeRanges`, `crt`
- `collections`: `PriorityQueue`, `UnionFind`, `DefaultMap`, `counter`, `memoize`
- `search`: `bfs`, `binarySearch`, `dijkstra`, `iterate`, `topologicalSort`
- `types`: `Answer`

A helper joins `src/lib` only once two days have needed it. Write it in the day's own file first and log it in `src/lib/CANDIDATES.md` at wrap-up.

## Workflow per day

The `aoc-day` skill has the full order; this is the outline.

1. `pnpm run start N`: fresh `main`, `day-NN` branch, scaffold in `src/days/dayNN/`, input fetched. Afterwards check that `solution.ts` exists and the branch contains `origin/main`. `pnpm run new N` and `pnpm run fetch N` do the halves alone.
2. Run `pnpm run puzzle N --wait` (it sleeps until unlock) to print the puzzle text and save it to the git-ignored `puzzle.txt` in the day's folder (run it again after part 1 is accepted to read part 2). If the user pastes it instead, use that. Read all of it, including edge cases in the prose (inclusive vs exclusive ends, 0 vs 1 indexing, "exactly", duplicates, ties).
3. Put the example in `example.txt`.
4. Implement. Check with `pnpm run solve N --example` against the puzzle text, then `pnpm run solve N` for the real answer.
5. Once the example matches the puzzle text and the real answer is computed, run `pnpm run submit N <part> <answer>` yourself: it needs no prompt. Tell the user the answer and one line on the method. Part 2: reuse and generalize, never copy.
6. After both answers are accepted (not before): write the tests, run `pnpm run check`, commit (`feat: solve day N`), push, open the PR, enable auto-merge (squash), and run the `aoc-reviewer` agent on the diff in the background. Apply only its important findings.
7. Own the PR to merge. Once `Check` is green and the review is done, if auto-merge has not landed it, squash-merge it with the full head sha and `--match-head-commit` (never `--admin`), and read the PR state before reporting it merged. Check the state after every push and fix a dirty branch at once by merging `main` into it (no force-push). Never push to `main` directly.
8. When the work is merged, clean up yourself, without asking (squash merges leave the local branch "unmerged", so use `git branch -D`, allowed only for `day-*` and `feat/*`, and only after you have read the PR state as MERGED): switch to `main`, pull, and delete merged local branches and any worktrees. Check for uncommitted or unpushed work first, and never remove a worktree another agent is using.

Other commands: `pnpm run watch N`, `pnpm run times`, `pnpm test`, `pnpm run test:watch`, `pnpm run check` (lint, build, lib and script tests; CI's single `Check` job runs exactly this), `pnpm run fix` (Biome autofix). A lefthook pre-commit hook runs `biome check --write` then `tsc --noEmit`.

## TypeScript and Node gotchas

- Node runs `.ts` directly, so only erasable syntax: no `enum`, `namespace` or constructor parameter properties. Use `as const` objects and unions. Imports need the `.ts` extension; use `#lib/...` for helpers.
- Numbers lose precision above 2^53. Use `bigint` for big values and never mix it with `number`.
- `%` can be negative: use `mod`. `sort()` is lexicographic: always pass a comparator.
- Objects and arrays as `Map`/`Set` keys compare by reference: use a string or numeric key (`pointKey`, `y * width + x`).
- Recursion is limited to about 10,000 frames: use an explicit stack or queue for deep traversals.
- `ints()` reads `-` as a minus sign, so split ranges like `3-5` on the dash first. `lines` handles a trailing newline and CRLF.

## Boundaries

- Never commit puzzle inputs or text. `input.txt`, `puzzle.txt` and `example*.txt` are git-ignored, so examples go there, not inline in tests.
- Never read or print `.env` or `AOC_SESSION`, and never ask for it in chat.
- Only `pnpm run fetch`, `pnpm run puzzle` and `pnpm run submit` talk to adventofcode.com, throttled and never in a loop. Submit only an answer that passed the example check, and only through `pnpm run submit`; the user has pre-approved it, so there is no prompt. It logs attempts in `.submissions.json` and refuses repeats and lockouts. After a wrong answer, follow the `aoc-wrong-answer` skill: tell the user the verdict and cause, then resubmit a corrected answer once the lockout ends (your judgement, no approval needed), and never resubmit variations.
- `input.txt` and `example*.txt` stay on disk in each `src/days/dayNN/`, git-ignored; never copy them elsewhere or back them up.
- A `PreToolUse` hook (`scripts/guard.ts`) and the deny list in `.claude/settings.json` block `.env`, `AOC_SESSION`, `adventofcode.com`, `curl` and `wget` elsewhere. Do not work around them.
- Commit as the repo-local noreply identity, with Conventional Commits. Pushing a `day-NN` branch and opening its PR is pre-approved. Never force-push or rewrite history.

## Replies during a race

Terse. Code first, then the answer and a one-line method. Ask only if the puzzle is genuinely ambiguous. No preamble.
