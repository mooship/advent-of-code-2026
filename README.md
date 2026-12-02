# Advent of Code 2026

My [Advent of Code 2026](https://adventofcode.com/2026) solutions, in TypeScript on Bun, linted with Biome and tested with `bun test`.

**AI disclosure:** this repo is built with [Claude Code](https://claude.com/claude-code). Claude helps write and debug the solutions and the tooling, and commits it makes carry a `Co-Authored-By` trailer.

## Usage

Needs [Bun](https://bun.sh) 1.4 or later (`brew install bun`).

```sh
bun install
bun run start 1         # fresh main, day-01 branch, scaffold, then fetch the input (waits for unlock)
bun run new 1           # scaffold src/days/day01 only
bun run fetch 1         # download input only (needs AOC_SESSION in .env, see .env.example)
bun run submit 1 1 42   # submit an answer for day 1 part 1 (asks for permission)
bun run solve 1         # run both parts on input.txt; add --example for example.txt
bun run watch 1         # same, re-running on save
bun run times              # time every day that has an input.txt, per part
bun run check              # lint, build (tsc) and library and script tests, the one CI job (Check)
```

Puzzle inputs and example text are git-ignored, as Advent of Code asks.

## License

[MIT](LICENSE)
