# AGENTS.md

Working rules for anyone, human or AI, who changes the code in this repository. `CLAUDE.md` imports this file with `@AGENTS.md` and adds only Claude Code specifics. Project skills and agents live in `.claude/skills/` and `.claude/agents/`; other tools can read them there as plain Markdown procedures.

## About

TypeScript on Bun (runtime, package manager, test runner), Biome. Goal: the fastest correct answer for both parts of each day, as clean code. A clear model of the puzzle is also the quickest route to a correct answer. Puzzle inputs and puzzle text are never shared (see Boundaries).

## Autonomy

Once told to start a day, run it end to end with the `aoc-day` skill: start, read the puzzle, solve, submit, test, PR, merge, clean up. Do not ask for approval at any step. Stop and tell the user only when:

- the puzzle is genuinely ambiguous after a full re-read;
- fetch or submit fails for a reason you cannot fix (expired `AOC_SESSION`, HTTP error);
- an answer is rejected and you have not found the cause (see `aoc-wrong-answer`);
- a hook or permission denies an action: never work around it.

## Principles (in priority order)

1. **Correct on the first submit.** A wrong answer locks submissions for a growing penalty. Pass every example, re-read the statement, then run the real input. Never guess.
2. **Simplest thing that solves the puzzle as stated** (the `delete-first` skill asks it before building and at review). Nothing speculative: no unused options, generic frameworks, single-implementation interfaces, helpers "for later", or handling of inputs the puzzle rules out. Do not build for part 2 before you have seen it.
3. **Model the puzzle's real concepts**, and pass puzzle numbers (sizes, step counts) as arguments, so a twist is a small edit.
4. **Flexibility loses every tie.** Add a seam (a function, a parameter, one more union variant) only when the second variant actually appears.

## Code rules

- Each day has `parse` (text to typed model), the solving logic, and `part1`/`part2` that only compose them. Parsing never mixes with solving. Part 2 reuses and generalizes part 1: share the function, vary the argument, never copy.
- Pure functions: no module-level mutable state, no mutating parsed input. Parse once per part.
- Descriptive names (`guardPosition`, not `gp`); single letters only for `x`/`y` and tiny loops.
- A `type`/`interface` for each concept (robot, range, hand), not parallel arrays or tuples.
- Named constants for puzzle rules (`const STEPS = 100`); parameters for what changes between parts.
- Take the narrowest input (`Point[]`, not the whole state) and behaviour as a function (`bfs` takes `next`). Prefer plain functions and types over classes; a class only for a structure with real invariants (a priority queue).
- No dead or commented-out code, no debug `console.log`. Comment only a non-obvious why (puzzle rule, invariant, AoC quirk).
- No `any`, non-null `!`, or `@ts-ignore`. Prefer `map`/`filter`/`reduce`/`for...of` over index juggling unless a measured hot loop needs otherwise.

## Choosing the algorithm

Pick from the input size before coding (`wc`, `head`). A clean brute force is right for small input; for a huge step count or range, use the structural solution straight away. `bun run solve` prints time per part: optimize only what it shows is slow.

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

## Workflow per day (outline; the `aoc-day` skill has the full order)

1. `bun run start N`: fresh `main`, `day-NN` branch, scaffold in `src/days/dayNN/`, input fetched (it waits for the unlock). Check that `solution.ts` exists and the branch contains `origin/main`.
2. `bun run puzzle N --wait`: prints the puzzle text and saves it to the day's `puzzle.txt` (run it again once part 1 is accepted to read part 2). If the user pastes the text instead, use that. Read all of it, including edge cases in the prose (inclusive vs exclusive ends, 0 vs 1 indexing, "exactly", duplicates, ties).
3. Put each example in `example.txt`; if the parts use different examples, part 2's goes in `example2.txt`.
4. Implement. `bun run solve N --example` must match every answer stated in the puzzle, then `bun run solve N` gives the real answer.
5. `bun run submit N <part> <answer>` yourself, no prompt. Tell the user the answer and one line on the method.
6. Only after both answers are accepted: tests, `bun run check`, commit (`feat: solve day N`), push, open the PR, run the `aoc-reviewer` agent on the diff in the background, apply only its important findings, then enable auto-merge (squash).
7. Own the PR to merge. Once `Check` is green and the review is done, if auto-merge has not landed it, squash-merge with the full head sha and `--match-head-commit` (never `--admin`), and read the PR state before reporting it merged. Check the state after every push; fix a dirty branch at once by merging `main` into it. Never push to `main`.
8. Clean up yourself once the PR state reads MERGED: switch to `main`, pull, `git branch -D` the merged `day-*` and `feat/*` branches (squash merges leave them "unmerged", so plain `-d` fails) and remove any worktrees. Check for uncommitted or unpushed work first; never remove a worktree another agent is using.

Other commands: `bun run watch N`, `bun run times`, `bun run test`, `bun run test:watch`, `bun run check` (lint, build, lib and script tests; CI's single `Check` job runs exactly this), `bun run fix` (Biome autofix). A lefthook pre-commit hook runs `biome check --write` then `tsc --noEmit`.

## TypeScript and Bun gotchas

- Bun runs `.ts` directly, but `erasableSyntaxOnly` is on: no `enum`, `namespace` or constructor parameter properties. Use `as const` objects and unions. Imports need the `.ts` extension; use `#lib/...` for helpers.
- Numbers lose precision above 2^53. Use `bigint` for big values and never mix it with `number`.
- `%` can be negative: use `mod`. `sort()` is lexicographic: always pass a comparator.
- Objects and arrays as `Map`/`Set` keys compare by reference: use a string or numeric key (`pointKey`, `y * width + x`).
- Recursion is limited to about 10,000 frames: use an explicit stack or queue for deep traversals.
- Input lines can repeat a name or key (a location with two instructions): parse to an array, not a `Map` keyed by that name, unless the puzzle says it is unique.
- `ints()` reads `-` as a minus sign, so split ranges like `3-5` on the dash first. `lines` handles a trailing newline and CRLF.

## Boundaries

- Ask before adding a dependency, and never install a package version younger than the repository's own rule (read it from the package manager config, never from memory).
- `input.txt`, `puzzle.txt` and `example*.txt` stay in each `src/days/dayNN/`, git-ignored. Never commit, copy or back them up elsewhere; examples go in those files, not inline in tests.
- Never read or print `.env` or `AOC_SESSION`, and never ask for it in chat.
- Only `bun run fetch`, `puzzle` and `submit` talk to adventofcode.com, throttled and never in a loop; all three are pre-approved. Submit only an answer that passed every example, and only through `bun run submit`, which logs attempts in `.submissions.json` and refuses repeats and lockouts.
- After a wrong answer, follow `aoc-wrong-answer`: tell the user the verdict and cause, then resubmit a corrected answer once the lockout ends (your judgement). Never resubmit a guess or a variation.
- A `PreToolUse` hook (`scripts/guard.ts`) and the deny list in `.claude/settings.json` block `.env`, `AOC_SESSION`, `adventofcode.com`, `curl` and `wget` elsewhere. Do not work around them.
- Work off the latest `main`. Run `git fetch origin` before you read, plan or branch, and branch from `origin/main`, never from a local `main` that may be stale. Before you push and before you merge, fetch again and, if `main` has moved, merge `origin/main` into the branch.
- Commit as the repo-local noreply identity, with Conventional Commits and the `Co-Authored-By` trailer. A PR body carries no "Generated with" or other assistant attribution line. Pushing `day-*` and `feat/*` branches and opening PRs is pre-approved. Never force-push or rewrite history.

## Replies during a race

Terse. Code first, then the answer and a one-line method. Ask only if the puzzle is genuinely ambiguous. No preamble.

## Hand-off

Finish with one report, each part filled or "none": **Checks** (each command and its result, skipped ones named with the reason), **Seen** (what you looked at, or the answer and method for a puzzle day), **Deviations** (what differs from the request, and why), **Follow-ups** (real work you noticed but did not do).

## Sub-agents

Use them for wide searches, long verification runs and an independent read of a diff (`aoc-reviewer` for a day, `lean-reviewer` for anything larger). Do a small, sequential task yourself, and never delegate the solving of a puzzle in a race.

- No cap on how many sub-agents run at once. Whoever starts agents owns the load on the machine and on shared resources (ports, servers, files); the only constraint is machine load.
- Brief each agent like a colleague who has not seen the conversation: the goal, the files and sections of `AGENTS.md` to read, what is ruled out, what to report back (the "Hand-off" headings). Never paste puzzle text or text from outside the project into a brief, and never give an agent the contents of `.env`.
- When a tool or the harness blocks or refuses a command, stop. Do not reword, split or disguise the command, or reach the same result another way. Report what was blocked and what you wanted to run under Deviations. Put this in every brief.
- Every agent stops each process it starts and confirms with a port or process check that none is left before it reports. Put this in every brief.
- Choose each agent's model by judgement and set it on purpose: `haiku` for mechanical work that is cheap to check (process checks, lists, CI-log extraction, lint-style edits); `sonnet` as the default for implementation, tests, docs and ordinary review; `opus` for hard or consequential work (subtle algorithms, a wrong-answer hunt `sonnet` has failed at) or where `sonnet` failed.
- Use a separate port for each dev server. Use worktrees for parallel code changes and prune them when done. Never cancel a running agent.
- Use a model above the most capable tier only when the user has authorised it for this task, in words, in the current conversation.
