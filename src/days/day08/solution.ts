import { ints } from "#lib/input.ts";
import type { Answer } from "#lib/types.ts";

interface Challenge {
	seed: string;
	start: number;
	length: number;
}

function parse(input: string): Challenge {
	const seed = input.match(/Seed: (\w+)/)?.[1];
	const [start, length] = ints(input);
	if (seed === undefined || start === undefined || length === undefined) {
		throw new Error("Malformed input");
	}
	return { seed, start, length };
}

const PART2_START_OFFSET = 100_000_000_000_000;

// Step N copies the N letters starting at the Nth letter (1-indexed), reversed, to the end,
// so the string after step N is seedLength + N(N+1)/2 letters long.
const lengthAfter = (seedLength: number, step: number) => seedLength + (step * (step + 1)) / 2;

// Each appended letter is a copy of an earlier one at a much smaller index (about the
// square root), so a lookup recurses only a few levels instead of building the string.
function letterAt(seed: string, index: number): string {
	if (index < seed.length) return seed[index] as string;
	let step = Math.max(1, Math.floor(Math.sqrt(2 * (index - seed.length))) - 1);
	while (lengthAfter(seed.length, step) <= index) step++;
	while (step > 1 && lengthAfter(seed.length, step - 1) > index) step--;
	const offset = index - lengthAfter(seed.length, step - 1);
	return letterAt(seed, 2 * step - 2 - offset);
}

function password({ seed, start, length }: Challenge): string {
	return Array.from({ length }, (_, i) => letterAt(seed, start - 1 + i)).join("");
}

export function part1(input: string): Answer {
	return password(parse(input));
}

export function part2(input: string): Answer {
	const challenge = parse(input);
	return password({ ...challenge, start: challenge.start + PART2_START_OFFSET });
}
