import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { part1, part2 } from "./solution.ts";

// example.txt is git-ignored; paste the puzzle example into it.
const example = readFileSync(new URL("./example.txt", import.meta.url), "utf8");

describe("day 08", () => {
	it("part 1 example", () => {
		expect(part1(example)).toBe("dceacbed");
	});

	it("part 2 example", () => {
		expect(part2(example)).toBe("edebcaac");
	});
});
