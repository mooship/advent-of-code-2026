import { PriorityQueue } from "#lib/collections.ts";
import { paragraphs } from "#lib/input.ts";
import { bfs } from "#lib/search.ts";
import type { Answer } from "#lib/types.ts";

type Side = "up" | "down" | "left" | "right";
type Point = { x: number; y: number };

/** A doorway on one side of a block, counted along that side from the top or left. */
type Door = { side: Side; offset: number };

/** The shortest walk between two doorways of a block that stays inside it. */
type Link = { from: Door; to: Door; distance: number };

type Room = { layout: string[]; shape: string[] };

const TOP_ROOM = "T";
const EXPANSIONS = 8;
const FLOOR = ".";
const SIDES: readonly Side[] = ["up", "down", "left", "right"];
const NEXT_ROOM: Record<Side, { dRow: number; dCol: number; entersThrough: Side }> = {
	up: { dRow: -1, dCol: 0, entersThrough: "down" },
	down: { dRow: 1, dCol: 0, entersThrough: "up" },
	left: { dRow: 0, dCol: -1, entersThrough: "right" },
	right: { dRow: 0, dCol: 1, entersThrough: "left" },
};
const STEPS: readonly Point[] = [
	{ x: 0, y: 1 },
	{ x: 0, y: -1 },
	{ x: 1, y: 0 },
	{ x: -1, y: 0 },
];

function parse(input: string): Map<string, Room> {
	const blocks = paragraphs(input);
	const rooms = new Map<string, Room>();
	for (let i = 0; i + 2 < blocks.length; i += 3) {
		const name = blocks[i]?.match(/Room "(.)"/)?.[1];
		if (name === undefined) throw new Error(`Missing room name in: ${blocks[i]}`);
		rooms.set(name, {
			layout: (blocks[i + 1] ?? "").split("\n"),
			shape: (blocks[i + 2] ?? "").split("\n"),
		});
	}
	return rooms;
}

const doorKey = ({ side, offset }: Door) => `${side}:${offset}`;

/** The single floor tile on a side of a mundane room. */
function doorway(shape: string[], side: Side): Point {
	const last = shape.length - 1;
	const tiles: Point[] = [];
	for (let i = 0; i <= last; i++) {
		const tile: Point =
			side === "up"
				? { x: i, y: 0 }
				: side === "down"
					? { x: i, y: last }
					: side === "left"
						? { x: 0, y: i }
						: { x: last, y: i };
		if (shape[tile.y]?.[tile.x] === FLOOR) tiles.push(tile);
	}
	const [only] = tiles;
	if (!only || tiles.length !== 1)
		throw new Error(`A room needs exactly one doorway on its ${side} side`);
	return only;
}

/** Walks between the doorways of one mundane room. */
function roomLinks(shape: string[]): Link[] {
	const doorways = SIDES.map((side) => ({ side, point: doorway(shape, side) }));
	const links: Link[] = [];
	for (const from of doorways) {
		for (const to of doorways) {
			if (from.side === to.side) continue;
			const distance = bfs(
				from.point,
				({ x, y }) =>
					STEPS.map((step) => ({ x: x + step.x, y: y + step.y })).filter(
						(p) => shape[p.y]?.[p.x] === FLOOR,
					),
				({ x, y }) => x === to.point.x && y === to.point.y,
				({ x, y }) => `${x},${y}`,
			);
			if (distance >= 0)
				links.push({
					from: { side: from.side, offset: 0 },
					to: { side: to.side, offset: 0 },
					distance,
				});
		}
	}
	return links;
}

type Cell = { row: number; col: number; door: Door };
const cellKey = ({ row, col, door }: Cell) => `${row},${col},${doorKey(door)}`;

/**
 * Links between the outer doorways of a block of `size` x `size` rooms laid out as `layout`,
 * given the links of the smaller blocks it is made of.
 */
function blockLinks(
	layout: string[],
	childLinks: (letter: string) => Map<string, Link[]>,
	childSize: number,
): Link[] {
	const size = layout.length;
	const outerOffset = (cell: Cell): Door | undefined => {
		const { row, col, door } = cell;
		if (door.side === "up" && row === 0)
			return { side: "up", offset: col * childSize + door.offset };
		if (door.side === "down" && row === size - 1)
			return { side: "down", offset: col * childSize + door.offset };
		if (door.side === "left" && col === 0)
			return { side: "left", offset: row * childSize + door.offset };
		if (door.side === "right" && col === size - 1)
			return { side: "right", offset: row * childSize + door.offset };
		return undefined;
	};
	const roomsOf = (cell: Cell) => childLinks(layout[cell.row]?.[cell.col] ?? "");
	const onward = (cell: Cell): { cell: Cell; distance: number }[] => {
		const inside = (roomsOf(cell).get(doorKey(cell.door)) ?? []).map(({ to, distance }) => ({
			cell: { ...cell, door: to },
			distance,
		}));
		const { dRow, dCol, entersThrough } = NEXT_ROOM[cell.door.side];
		const row = cell.row + dRow;
		const col = cell.col + dCol;
		const crossing =
			row >= 0 && row < size && col >= 0 && col < size
				? [
						{
							cell: { row, col, door: { side: entersThrough, offset: cell.door.offset } },
							distance: 1,
						},
					]
				: [];
		return [...inside, ...crossing];
	};

	const links: Link[] = [];
	for (let row = 0; row < size; row++) {
		for (let col = 0; col < size; col++) {
			for (const key of childLinks(layout[row]?.[col] ?? "").keys()) {
				const [side, offset] = key.split(":");
				const start: Cell = { row, col, door: { side: side as Side, offset: Number(offset) } };
				const from = outerOffset(start);
				if (!from) continue;
				const best = new Map<string, number>([[cellKey(start), 0]]);
				const queue = new PriorityQueue<{ cell: Cell; distance: number }>(
					(a, b) => a.distance - b.distance,
				);
				queue.push({ cell: start, distance: 0 });
				for (let item = queue.pop(); item; item = queue.pop()) {
					if (item.distance > (best.get(cellKey(item.cell)) ?? Number.POSITIVE_INFINITY)) continue;
					const to = outerOffset(item.cell);
					if (to && doorKey(to) !== doorKey(from))
						links.push({ from, to, distance: item.distance });
					for (const step of onward(item.cell)) {
						const total = item.distance + step.distance;
						const key2 = cellKey(step.cell);
						if (total < (best.get(key2) ?? Number.POSITIVE_INFINITY)) {
							best.set(key2, total);
							queue.push({ cell: step.cell, distance: total });
						}
					}
				}
			}
		}
	}
	return links;
}

const groupByStart = (links: Link[]): Map<string, Link[]> => {
	const grouped = new Map<string, Link[]>();
	for (const link of links) {
		const key = doorKey(link.from);
		const group = grouped.get(key) ?? [];
		group.push(link);
		grouped.set(key, group);
	}
	return grouped;
};

/** Links of the block rooted at `letter` after `level` rounds of recursion (level 0 is one mundane room). */
function linksOf(
	rooms: Map<string, Room>,
	letter: string,
	level: number,
	cache = new Map<string, Link[]>(),
): Link[] {
	const key = `${letter}${level}`;
	const known = cache.get(key);
	if (known) return known;
	const room = rooms.get(letter);
	if (!room) throw new Error(`Unknown room ${letter}`);
	const links =
		level === 0
			? roomLinks(room.shape)
			: blockLinks(
					room.layout,
					(child) => groupByStart(linksOf(rooms, child, level - 1, cache)),
					room.layout.length ** (level - 1),
				);
	cache.set(key, links);
	return links;
}

export function part1(input: string): Answer {
	const rooms = parse(input);
	// The top room's own layout is the first level, then each expansion adds one.
	const crossings = linksOf(rooms, TOP_ROOM, EXPANSIONS + 1)
		.filter(({ from, to }) => from.side === "left" && to.side === "right")
		.map(({ distance }) => distance);
	return Math.min(...crossings);
}

// Part 2 of the last day has no question: the star comes with the other 23.
export function part2(input: string): Answer {
	return part1(input);
}
