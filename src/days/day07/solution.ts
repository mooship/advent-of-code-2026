import { lines } from "#lib/input.ts";
import type { Answer } from "#lib/types.ts";

interface Position {
	x: number;
	y: number;
}

type Instruction = { name: string } & (
	| { kind: "at"; position: Position }
	| { kind: "offset"; from: string; offset: Position }
	| { kind: "between"; first: string; second: string }
);

const SHOVEL = "SHOVEL";
const BARREL = "X";

function parse(input: string): Instruction[] {
	return lines(input).map((line): Instruction => {
		const at = line.match(/^(\w+) is at (-?\d+),(-?\d+)$/);
		const offset = line.match(/^(\w+) is ([+-]\d+),([+-]\d+) from (\w+)$/);
		const between = line.match(/^(\w+) is between (\w+) and (\w+)$/);
		if (at) {
			return {
				name: at[1],
				kind: "at",
				position: { x: Number(at[2]), y: Number(at[3]) },
			};
		}
		if (offset) {
			return {
				name: offset[1],
				kind: "offset",
				from: offset[4],
				offset: { x: Number(offset[2]), y: Number(offset[3]) },
			};
		}
		if (between) {
			return {
				name: between[1],
				kind: "between",
				first: between[2],
				second: between[3],
			};
		}
		throw new Error(`Unrecognised instruction: ${line}`);
	});
}

const EPSILON = 1e-9;

/**
 * Every instruction is a linear equation over location coordinates, so solve
 * them all together: a location can be pinned down even when no single
 * instruction names it with known neighbours (two midpoints of the same
 * location against the same endpoint make their other endpoints equal).
 * Row layout: one coefficient per location, then the x and y constants.
 */
function equations(instructions: Instruction[], names: string[]): number[][] {
	const column = new Map(names.map((name, index) => [name, index]));
	const width = names.length + 2;
	return instructions.map((instruction) => {
		const row = Array<number>(width).fill(0);
		const add = (name: string, coefficient: number) => {
			row[column.get(name) as number] += coefficient;
		};
		add(instruction.name, instruction.kind === "between" ? 2 : 1);
		if (instruction.kind === "at") {
			row[width - 2] = instruction.position.x;
			row[width - 1] = instruction.position.y;
		} else if (instruction.kind === "offset") {
			add(instruction.from, -1);
			row[width - 2] = instruction.offset.x;
			row[width - 1] = instruction.offset.y;
		} else {
			add(instruction.first, -1);
			add(instruction.second, -1);
		}
		return row;
	});
}

function locate(instructions: Instruction[], target: string): string {
	const names = [
		...new Set(
			instructions.flatMap((instruction) => [
				instruction.name,
				...(instruction.kind === "offset" ? [instruction.from] : []),
				...(instruction.kind === "between" ? [instruction.first, instruction.second] : []),
			]),
		),
	];
	const rows = equations(instructions, names);
	const targetColumn = names.indexOf(target);
	const width = names.length + 2;
	let pivotRow = 0;
	for (let col = 0; col < names.length && pivotRow < rows.length; col++) {
		let best = pivotRow;
		for (let r = pivotRow + 1; r < rows.length; r++) {
			if (Math.abs(rows[r][col]) > Math.abs(rows[best][col])) best = r;
		}
		if (Math.abs(rows[best][col]) < EPSILON) continue;
		[rows[pivotRow], rows[best]] = [rows[best], rows[pivotRow]];
		const pivot = rows[pivotRow];
		const scale = pivot[col];
		for (let c = col; c < width; c++) pivot[c] /= scale;
		for (const row of rows) {
			const factor = row[col];
			if (row === pivot || Math.abs(factor) < EPSILON) continue;
			for (let c = col; c < width; c++) row[c] -= factor * pivot[c];
		}
		pivotRow++;
	}
	const solved = rows.find(
		(row) =>
			Math.abs(row[targetColumn] - 1) < EPSILON &&
			row
				.slice(0, names.length)
				.every((value, col) => col === targetColumn || Math.abs(value) < EPSILON),
	);
	if (!solved) throw new Error(`Cannot locate ${target}`);
	return `${solved[width - 2]},${solved[width - 1]}`;
}

export function part1(input: string): Answer {
	return locate(parse(input), SHOVEL);
}

export function part2(input: string): Answer {
	return locate(parse(input), BARREL);
}
