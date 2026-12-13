import { lines } from "#lib/input.ts";
import type { Answer } from "#lib/types.ts";

const ITEM_NUMBER = 2026n;

type Instruction = {
	operation: "add" | "subtractFrom";
	operand: bigint;
	condition?: { comparison: "<" | ">"; threshold: bigint };
};

const INSTRUCTION = /^acc = (?:acc \+ (-?\d+)|(-?\d+) - acc)(?: if acc ([<>]) (-?\d+))?$/;

function parse(input: string): Instruction[] {
	return lines(input).map((line) => {
		const match = INSTRUCTION.exec(line);
		if (!match) throw new Error(`Unrecognised instruction: ${line}`);
		const [, added, subtractedFrom, comparison, threshold] = match;
		return {
			operation: added === undefined ? "subtractFrom" : "add",
			operand: BigInt(added ?? subtractedFrom ?? 0),
			condition:
				comparison === undefined
					? undefined
					: { comparison: comparison as "<" | ">", threshold: BigInt(threshold ?? 0) },
		};
	});
}

function run(program: readonly Instruction[], start: bigint): bigint {
	return program.reduce((acc, { operation, operand, condition }) => {
		if (condition) {
			const { comparison, threshold } = condition;
			if (comparison === "<" ? acc >= threshold : acc <= threshold) return acc;
		}
		return operation === "add" ? acc + operand : operand - acc;
	}, start);
}

/** Inclusive integer interval. */
type Interval = readonly [start: bigint, end: bigint];

const byStart = (a: Interval, b: Interval) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);

function mergeIntervals(intervals: readonly Interval[]): Interval[] {
	const merged: [bigint, bigint][] = [];
	for (const [start, end] of [...intervals].sort(byStart)) {
		const last = merged.at(-1);
		if (last && start <= last[1] + 1n) last[1] = end > last[1] ? end : last[1];
		else merged.push([start, end]);
	}
	return merged;
}

const clip = ([start, end]: Interval, [low, high]: Interval): Interval[] => {
	const clippedStart = start > low ? start : low;
	const clippedEnd = end < high ? end : high;
	return clippedStart <= clippedEnd ? [[clippedStart, clippedEnd]] : [];
};

const UNBOUNDED = 10n ** 60n;

/** Every accumulator value that `instruction` can turn into a value in `outputs`. */
function inputsFor(
	{ operation, operand, condition }: Instruction,
	outputs: readonly Interval[],
): Interval[] {
	// Where the instruction runs, and where it leaves the accumulator alone.
	const runs: Interval = !condition
		? [-UNBOUNDED, UNBOUNDED]
		: condition.comparison === "<"
			? [-UNBOUNDED, condition.threshold - 1n]
			: [condition.threshold + 1n, UNBOUNDED];
	const skips: Interval[] = !condition
		? []
		: condition.comparison === "<"
			? [[condition.threshold, UNBOUNDED]]
			: [[-UNBOUNDED, condition.threshold]];
	const undone = outputs.map(
		([start, end]): Interval =>
			operation === "add" ? [start - operand, end - operand] : [operand - end, operand - start],
	);
	return mergeIntervals([
		...undone.flatMap((interval) => clip(interval, runs)),
		...outputs.flatMap((interval) => skips.flatMap((skip) => clip(interval, skip))),
	]);
}

function countStarts(program: readonly Instruction[], result: bigint): bigint {
	const starts = program.reduceRight<Interval[]>(
		(outputs, instruction) => inputsFor(instruction, outputs),
		[[result, result]],
	);
	return starts.reduce((total, [start, end]) => total + end - start + 1n, 0n);
}

export function part1(input: string): Answer {
	return run(parse(input), ITEM_NUMBER);
}

export function part2(input: string): Answer {
	return countStarts(parse(input), ITEM_NUMBER);
}
