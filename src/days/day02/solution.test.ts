import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { part1, part2 } from "./solution.ts";

// example*.txt are git-ignored; paste the puzzle examples into them.
const part1Example = readFileSync(new URL("./example.txt", import.meta.url), "utf8");
const part2Example = readFileSync(new URL("./example2.txt", import.meta.url), "utf8");

describe("day 02", () => {
	it("part 1 example", () => {
		expect(part1(part1Example)).toBe(16);
	});

	it("part 2 example", () => {
		expect(part2(part2Example)).toBe(32);
	});
});
