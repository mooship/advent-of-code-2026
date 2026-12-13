import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { part1, part2 } from "./solution.ts";

const example = readFileSync(new URL("./example.txt", import.meta.url), "utf8");

describe("day 10", () => {
	it("part 1 example", () => {
		expect(part1(example)).toBe(48384);
	});

	it("part 2 example", () => {
		expect(part2(example)).toBe(11424);
	});
});
