import { lines } from "#lib/input.ts";
import type { Answer } from "#lib/types.ts";

type Direction = "up" | "down" | "left" | "right";
type Shape = "|" | "-" | "F" | "7" | "L" | "J";

const SHAPE_EXITS: Record<Shape, readonly Direction[]> = {
	"|": ["up", "down"],
	"-": ["left", "right"],
	F: ["down", "right"],
	"7": ["down", "left"],
	L: ["up", "right"],
	J: ["up", "left"],
};
const PRINT_MICROSECONDS: Record<Shape, number> = {
	"|": 2,
	"-": 3,
	F: 5,
	"7": 7,
	L: 11,
	J: 13,
};
const SHAPES = Object.keys(SHAPE_EXITS) as Shape[];
const STEP: Record<Direction, { dx: number; dy: number }> = {
	up: { dx: 0, dy: -1 },
	down: { dx: 0, dy: 1 },
	left: { dx: -1, dy: 0 },
	right: { dx: 1, dy: 0 },
};
const OPPOSITE: Record<Direction, Direction> = {
	up: "down",
	down: "up",
	left: "right",
	right: "left",
};
const ALL_DIRECTIONS = Object.keys(STEP) as Direction[];
const OBSTRUCTION = "#";
const COLUMN_FACTOR = 1000;

/** Shapes a cell could still be; null for an obstruction. */
type Cell = readonly Shape[] | null;
type Board = Cell[][];

function parse(input: string): Board {
	return lines(input).map((row) =>
		[...row].map((tile) => {
			if (tile === OBSTRUCTION) return null;
			return tile in SHAPE_EXITS ? [tile as Shape] : SHAPES;
		}),
	);
}

/** Can a trace in `from` face `direction` towards the neighbouring cell? */
function connects(from: Shape, direction: Direction, neighbour: Cell | undefined): boolean {
	const exits = SHAPE_EXITS[from].includes(direction);
	if (!neighbour) return !exits;
	const back = OPPOSITE[direction];
	return neighbour.some((shape) => SHAPE_EXITS[shape].includes(back) === exits);
}

type Position = { x: number; y: number };

const neighbourPositions = ({ x, y }: Position): Position[] =>
	ALL_DIRECTIONS.map((direction) => ({ x: x + STEP[direction].dx, y: y + STEP[direction].dy }));

/**
 * Drop shapes that contradict a neighbour, re-checking only the neighbours of cells that changed.
 * Mutates the board it is given; false if a cell runs out of shapes.
 */
function narrow(board: Board, queue: Position[]): boolean {
	while (queue.length > 0) {
		const position = queue.pop();
		const cell = position && board[position.y]?.[position.x];
		if (!position || !cell) continue;
		const kept = cell.filter((shape) =>
			ALL_DIRECTIONS.every((direction) => {
				const { dx, dy } = STEP[direction];
				return connects(shape, direction, board[position.y + dy]?.[position.x + dx]);
			}),
		);
		if (kept.length === 0) return false;
		if (kept.length !== cell.length) {
			(board[position.y] as Cell[])[position.x] = kept;
			queue.push(...neighbourPositions(position));
		}
	}
	return true;
}

const allPositions = (board: Board): Position[] =>
	board.flatMap((row, y) => row.map((_, x) => ({ x, y })));

function printTime(board: Board): number {
	let total = 0;
	for (const [y, row] of board.entries()) {
		for (const [x, cell] of row.entries()) {
			const [only] = cell ?? [];
			if (cell?.length === 1 && only) {
				total += PRINT_MICROSECONDS[only] * (1 + y + COLUMN_FACTOR * x);
			}
		}
	}
	return total;
}

/** Length of the closed loop starting at `start` if every cell along it is fixed; undefined otherwise. */
function fixedLoopLength(board: Board, start: Position, seen: Set<number>): number | undefined {
	let { x, y } = start;
	let length = 0;
	let cameFrom: Direction | undefined;
	do {
		const cell = board[y]?.[x];
		const shape = cell?.length === 1 ? cell[0] : undefined;
		const direction = shape && SHAPE_EXITS[shape].find((exit) => exit !== cameFrom);
		const key = y * COLUMN_FACTOR + x;
		if (!direction || (seen.has(key) && length > 0)) return undefined;
		seen.add(key);
		x += STEP[direction].dx;
		y += STEP[direction].dy;
		cameFrom = OPPOSITE[direction];
		length++;
	} while (x !== start.x || y !== start.y);
	return length;
}

/** Fix every open cell so the traces form one closed loop; undefined if impossible. Expects a narrowed board. */
function completeLoop(board: Board, openCells: number): Board | undefined {
	const seen = new Set<number>();
	let undecided: Position | undefined;
	for (const position of allPositions(board)) {
		const cell = board[position.y]?.[position.x];
		if (!cell) continue;
		if (cell.length > 1) {
			undecided ??= position;
		} else if (!seen.has(position.y * COLUMN_FACTOR + position.x)) {
			const loop = fixedLoopLength(board, position, seen);
			if (loop !== undefined) return loop === openCells ? board : undefined;
		}
	}
	if (!undecided) return undefined;
	const options = board[undecided.y]?.[undecided.x] ?? [];
	for (const shape of options) {
		const attempt = board.map((row) => [...row]);
		(attempt[undecided.y] as Cell[])[undecided.x] = [shape];
		if (narrow(attempt, [undecided, ...neighbourPositions(undecided)])) {
			const solved = completeLoop(attempt, openCells);
			if (solved) return solved;
		}
	}
	return undefined;
}

export function part1(input: string): Answer {
	const board = parse(input);
	return narrow(board, allPositions(board)) ? printTime(board) : 0;
}

export function part2(input: string): Answer {
	const board = parse(input);
	const openCells = board.flat().filter((cell) => cell !== null).length;
	if (!narrow(board, allPositions(board))) return 0;
	const repaired = completeLoop(board, openCells);
	return repaired ? printTime(repaired) : 0;
}
