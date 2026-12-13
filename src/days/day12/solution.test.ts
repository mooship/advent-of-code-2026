import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { part1 } from "./solution.ts";

const example = readFileSync(new URL("./example.txt", import.meta.url), "utf8");

describe("day 12", () => {
	it("part 1 example", () => {
		expect(part1(example)).toBe(19472200);
	});
});
