---
name: delete-first
description: "Challenge whether a change to this repository needs everything it adds, before and after it is written: whether the code, option, abstraction, helper or file needs to exist, what src/lib or the platform already does, what can be deleted instead, and the simplest thing that solves the puzzle as stated. Use before building a day, a helper or a script, when a diff looks large for what it claims, and when asked to simplify or cut. The independent read is the lean-reviewer agent."
---

# Delete first

`AGENTS.md` says the simplest thing that solves the puzzle as stated wins, and flexibility loses every tie. This skill is the procedure for asking that on one day, helper or diff.

## 1. Before building

Answer each in a sentence, with a path for anything you say exists. "Do not know" means look, not guess.

1. **Does it need to exist?** Which answer, or which part of a day, fails without it?
2. **What already does this?** Check the `src/lib` exports list in `AGENTS.md`, the "Choosing the algorithm" table, then the language and Bun. A helper joins `src/lib` only once two days have needed it.
3. **What can be deleted instead?** A change that removes code, an option or a document and meets the goal beats one that adds.
4. **What is the smallest change that meets the goal?** Describe it and compare it with what is planned. Nothing for part 2 until part 2 is seen.
5. **Does each addition earn its place?** For every new file, export, parameter and type, name its first user. An interface needs two implementations; an option needs a caller that passes a different value.

Stop at the first answer that removes work, and say what the change becomes.

## 2. At review

Read the diff for these, each with `path:line` and the deletion you propose: an addition no answer needs; duplication of a `src/lib` helper; a speculative option, interface or generic; dead code, an unused export, a parameter always passed the same value; a copy of part 1 where a shared function with an argument would do; a test that repeats another's assertions with no different outcome. Report net lines (added minus removed).

## 3. What you never propose

Dropping the check that every example passes before a real submit; the `bun run check` gate; the rules in "Boundaries" (secrets, puzzle text, the submit guard). A slow check is a reason to make it faster, not to drop it. When unsure whether something is a fixed point, report the question, not a cut.

## 4. Report

Order by risk, safest removal first: `path:line - what could go. Saves: N lines. Fix: delete, merge or simplify, and what stays`. Add a short "kept" list of what you questioned and found necessary. If you propose nothing, say what you searched. The author decides.
