import { DIRS4, findAll, neighbors, type Point, pointKey } from "#lib/grid.ts";
import { grid, paragraphs } from "#lib/input.ts";
import { product } from "#lib/math.ts";
import { bfs, dijkstra } from "#lib/search.ts";
import type { Answer } from "#lib/types.ts";

const CRYSTAL = "#";
const ROBOT = "@";
const SHELTER = "S";

type Region = { tiles: string[][]; robots: Point[]; shelters: Point[] };

function parse(input: string): Region[] {
	return paragraphs(input).map((block) => {
		const tiles = grid(block);
		return { tiles, robots: findAll(tiles, ROBOT), shelters: findAll(tiles, SHELTER) };
	});
}

/** Fewest moves between two tiles, or Infinity when walled off. */
function walkingDistance(tiles: string[][], from: Point, to: Point): number {
	const steps = bfs(
		from,
		([x, y]) => [...neighbors(tiles, x, y)].filter(([nx, ny]) => tiles[ny]?.[nx] !== CRYSTAL),
		([x, y]) => x === to[0] && y === to[1],
		([x, y]) => pointKey(x, y),
	);
	return steps < 0 ? Number.POSITIVE_INFINITY : steps;
}

/** Cheapest way to give every robot its own shelter: DP over the set of shelters already taken. */
function fewestInstructions({ tiles, robots, shelters }: Region): number {
	const distances = robots.map((robot) =>
		shelters.map((shelter) => walkingDistance(tiles, robot, shelter)),
	);
	let cheapest = new Map<number, number>([[0, 0]]);
	for (const robotDistances of distances) {
		const following = new Map<number, number>();
		for (const [taken, cost] of cheapest) {
			for (const [shelter, distance] of robotDistances.entries()) {
				const bit = 1 << shelter;
				if (taken & bit) continue;
				const total = cost + distance;
				if (total < (following.get(taken | bit) ?? Number.POSITIVE_INFINITY))
					following.set(taken | bit, total);
			}
		}
		cheapest = following;
	}
	return Math.min(...cheapest.values());
}

/**
 * Fewest instructions that leave every robot on a shelter when each instruction moves all robots.
 * Robots are interchangeable, so a state is the sorted set of their tiles.
 */
function fewestBroadcasts({ tiles, robots, shelters }: Region): number {
	const width = tiles[0]?.length ?? 0;
	const encode = ([x, y]: Point) => y * width + x;
	const shelterTiles = new Set(shelters.map(encode));
	const open = (x: number, y: number) => tiles[y]?.[x] !== undefined && tiles[y]?.[x] !== CRYSTAL;

	const broadcast = (state: number[], [dx, dy]: Point): number[] => {
		// Robots in front move first, so a robot can step into the tile one ahead of it just left.
		const frontFirst = [...state].sort(
			(a, b) =>
				((b % width) - (a % width)) * dx + (Math.floor(b / width) - Math.floor(a / width)) * dy,
		);
		const occupied = new Set(state);
		const moved: number[] = [];
		for (const tile of frontFirst) {
			const x = (tile % width) + dx;
			const y = Math.floor(tile / width) + dy;
			const target = y * width + x;
			if (open(x, y) && !occupied.has(target)) {
				occupied.delete(tile);
				occupied.add(target);
				moved.push(target);
			} else moved.push(tile);
		}
		return moved.sort((a, b) => a - b);
	};

	// No robot can reach a shelter faster than walking, and one instruction moves each by at most one tile.
	const nearestShelter = new Map<number, number>();
	const distanceToShelter = (tile: number): number => {
		let distance = nearestShelter.get(tile);
		if (distance === undefined) {
			const from: Point = [tile % width, Math.floor(tile / width)];
			distance = Math.min(...shelters.map((shelter) => walkingDistance(tiles, from, shelter)));
			nearestShelter.set(tile, distance);
		}
		return distance;
	};

	const start = robots.map(encode).sort((a, b) => a - b);
	return dijkstra(
		start,
		(state) => DIRS4.map((direction) => [broadcast(state, direction), 1] as const),
		(state) => state.every((tile) => shelterTiles.has(tile)),
		(state) => state.join(","),
		(state) => Math.max(...state.map(distanceToShelter)),
	);
}

export function part1(input: string): Answer {
	return product(parse(input).map(fewestInstructions));
}

export function part2(input: string): Answer {
	return product(parse(input).map(fewestBroadcasts));
}
