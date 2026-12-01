import { counter } from "#lib/collections.ts";
import { ints } from "#lib/input.ts";
import { product } from "#lib/math.ts";
import type { Answer } from "#lib/types.ts";

const ID_COUNT = 3;

type Ranking = (occurrencesA: number, occurrencesB: number) => number;

const mostCommonFirst: Ranking = (a, b) => b - a;
const leastCommonFirst: Ranking = (a, b) => a - b;

function parse(input: string): number[] {
	return ints(input);
}

function rankedIds(ids: number[], ranking: Ranking, count: number): number[] {
	return [...counter(ids)]
		.sort(([, occurrencesA], [, occurrencesB]) => ranking(occurrencesA, occurrencesB))
		.slice(0, count)
		.map(([id]) => id);
}

export function part1(input: string): Answer {
	return product(rankedIds(parse(input), mostCommonFirst, ID_COUNT));
}

export function part2(input: string): Answer {
	return product(rankedIds(parse(input), leastCommonFirst, ID_COUNT));
}
