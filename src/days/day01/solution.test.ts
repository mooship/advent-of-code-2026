import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { part1, part2 } from "./solution.ts";

// example.txt is git-ignored; paste the puzzle example into it.
const example = readFileSync(new URL("./example.txt", import.meta.url), "utf8");

// Drop the .todo and fill in the expected answer from the puzzle text.
describe("day 01", () => {
	it.todo("part 1 example", () => {
		expect(part1(example)).toBe(0);
	});

	it.todo("part 2 example", () => {
		expect(part2(example)).toBe(0);
	});
});
