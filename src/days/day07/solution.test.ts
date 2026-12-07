import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { part1 } from "./solution.ts";

// example.txt is git-ignored; paste the puzzle example into it.
const example = readFileSync(new URL("./example.txt", import.meta.url), "utf8");

// The puzzle gives no part 2 example (X is absent from the part 1 one).
describe("day 07", () => {
	it("part 1 example", () => {
		expect(part1(example)).toBe("10185,13797");
	});
});
