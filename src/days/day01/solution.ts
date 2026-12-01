import { lines } from "#lib/input.ts";
import type { Answer } from "#lib/types.ts";

function parse(input: string) {
	return lines(input);
}

export function part1(input: string): Answer {
	const data = parse(input);
	return data.length;
}

export function part2(input: string): Answer {
	const data = parse(input);
	return data.length;
}
