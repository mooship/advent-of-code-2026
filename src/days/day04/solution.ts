import { lines } from "#lib/input.ts";
import { sum } from "#lib/math.ts";
import type { Answer } from "#lib/types.ts";

const UNKNOWN = "?";

function parse(input: string): string[] {
	return lines(input);
}

/** True when every repeat of the first `length` instructions can agree with the known colors. */
function repeatsConsistently(barcode: string, length: number): boolean {
	const colorAt: (string | undefined)[] = new Array(length);
	for (let index = 0; index < barcode.length; index++) {
		const color = barcode[index];
		if (color === UNKNOWN) continue;
		const slot = index % length;
		if (colorAt[slot] !== undefined && colorAt[slot] !== color) return false;
		colorAt[slot] = color;
	}
	return true;
}

function fewestInstructions(barcode: string): number {
	for (let length = 1; length < barcode.length; length++) {
		if (repeatsConsistently(barcode, length)) return length;
	}
	return Math.max(barcode.length, 1);
}

export function part1(input: string): Answer {
	return sum(parse(input).map(fewestInstructions));
}

export function part2(input: string): Answer {
	return fewestInstructions(parse(input).join(""));
}
