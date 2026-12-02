import { mod, sum } from "#lib/math.ts";
import type { Answer } from "#lib/types.ts";

const WAYPOINT_COLORS = "roygbv";

function parse(input: string): number[] {
	return [...input.trim()].map((color) => WAYPOINT_COLORS.indexOf(color));
}

// The robot always moves to the *next* matching waypoint, so staying on the same color costs a full cycle.
function travelDistance(from: number, to: number): number {
	return mod(to - from - 1, WAYPOINT_COLORS.length) + 1;
}

function totalDistance(program: number[]): number {
	let position = 0;
	return sum(
		program.map((target) => {
			const distance = travelDistance(position, target);
			position = target;
			return distance;
		}),
	);
}

// Greedy is optimal here: each color from a given position has a distinct distance, so the furthest available color is unambiguous.
function rearrangeFurthestFirst(program: number[]): number[] {
	const remaining = WAYPOINT_COLORS.split("").map(
		(_, color) => program.filter((target) => target === color).length,
	);
	const rearranged: number[] = [];
	let position = 0;
	for (let step = 0; step < program.length; step++) {
		const available = remaining.flatMap((count, color) => (count > 0 ? [color] : []));
		const furthest = available.reduce((best, color) =>
			travelDistance(position, color) > travelDistance(position, best) ? color : best,
		);
		remaining[furthest]--;
		rearranged.push(furthest);
		position = furthest;
	}
	return rearranged;
}

export function part1(input: string): Answer {
	return totalDistance(parse(input));
}

export function part2(input: string): Answer {
	return totalDistance(rearrangeFurthestFirst(parse(input)));
}
