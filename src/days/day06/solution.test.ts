import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { part1, part2 } from "./solution.ts";

// example.txt is git-ignored; paste the puzzle example into it.
const example = readFileSync(new URL("./example.txt", import.meta.url), "utf8");

describe("day 06", () => {
	it("part 1 example", () => {
		expect(part1(example)).toBe(6);
	});

	it("part 2 example", () => {
		const anchors = [
			{ light: 1, at: { x: 11, y: 20 } },
			{ light: 2, at: { x: 10, y: 22 } },
			{ light: 3, at: { x: 12, y: 20 } },
		];
		expect(part2(example, anchors, 7)).toBe("12,22");
	});
});
