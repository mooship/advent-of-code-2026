import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { part1, part2 } from "./solution.ts";

// example*.txt are git-ignored; paste the puzzle examples into them.
const example = readFileSync(new URL("./example.txt", import.meta.url), "utf8");
const splitBarcode = readFileSync(new URL("./example2.txt", import.meta.url), "utf8");

describe("day 04", () => {
	it("part 1 example", () => {
		expect(part1(example)).toBe(16);
	});

	it("part 2 example joins the lines into one barcode", () => {
		expect(part2(splitBarcode)).toBe(16);
	});
});
