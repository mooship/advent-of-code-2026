import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { part1, part2 } from "./solution.ts";

// example*.txt are git-ignored; paste the puzzle examples into them.
const example = readFileSync(new URL("./example.txt", import.meta.url), "utf8");
const fullMap = readFileSync(new URL("./example2.txt", import.meta.url), "utf8");

describe("day 03", () => {
	it("part 1 example", () => {
		expect(part1(example)).toBe(1);
	});

	it("part 2 example", () => {
		expect(part2(example)).toBe(5);
	});

	it("part 2 counts every rotation in a full map", () => {
		expect(part2(fullMap)).toBe(196);
	});
});
