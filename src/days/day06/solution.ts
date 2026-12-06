import { lines } from "#lib/input.ts";
import type { Answer } from "#lib/types.ts";

type Wiring = Map<number, number[]>;

function parse(input: string): Wiring {
	const wiring: Wiring = new Map();
	const connect = (from: number, to: number) => {
		const neighbours = wiring.get(from) ?? [];
		neighbours.push(to);
		wiring.set(from, neighbours);
	};
	for (const line of lines(input)) {
		const [lightText, targetsText] = line.split("-");
		const light = Number(lightText);
		for (const target of targetsText.split(",").map(Number)) {
			connect(light, target);
			connect(target, light);
		}
	}
	return wiring;
}

type Point = { x: number; y: number };

/** Fewest wires from `start` to every light it can reach. */
function distancesFrom(wiring: Wiring, start: number): Map<number, number> {
	const distances = new Map([[start, 0]]);
	let frontier = [start];
	for (let steps = 1; frontier.length > 0; steps++) {
		const following: number[] = [];
		for (const light of frontier) {
			for (const neighbour of wiring.get(light) ?? []) {
				if (!distances.has(neighbour)) {
					distances.set(neighbour, steps);
					following.push(neighbour);
				}
			}
		}
		frontier = following;
	}
	return distances;
}

/** In a square grid the middle light is the one with the smallest furthest distance. */
function centre(wiring: Wiring): number {
	let best = -1;
	let bestEccentricity = Number.POSITIVE_INFINITY;
	for (const light of wiring.keys()) {
		const furthest = Math.max(...distancesFrom(wiring, light).values());
		if (furthest < bestEccentricity) {
			best = light;
			bestEccentricity = furthest;
		}
	}
	return best;
}

/**
 * Grid coordinates of every light, up to rotation and flipping: two adjacent corners
 * (lights with two wires) give each light's distance along both axes.
 */
function unfold(wiring: Wiring): Map<number, Point> {
	const side = Math.sqrt(wiring.size) - 1;
	const corners = [...wiring.keys()].filter((light) => wiring.get(light)?.length === 2);
	const origin = corners[0];
	const fromOrigin = distancesFrom(wiring, origin);
	const adjacentCorner = corners.find((corner) => fromOrigin.get(corner) === side);
	if (adjacentCorner === undefined) throw new Error("no adjacent corner");
	const fromAdjacent = distancesFrom(wiring, adjacentCorner);
	const positions = new Map<number, Point>();
	for (const [light, distance] of fromOrigin) {
		const other = fromAdjacent.get(light);
		if (other === undefined) throw new Error(`light ${light} is not connected`);
		positions.set(light, {
			x: (distance - other + side) / 2,
			y: (distance + other - side) / 2,
		});
	}
	return positions;
}

type Anchor = { light: number; at: Point };

const ORIENTATIONS: ((point: Point) => Point)[] = [
	({ x, y }) => ({ x, y }),
	({ x, y }) => ({ x: -x, y }),
	({ x, y }) => ({ x, y: -y }),
	({ x, y }) => ({ x: -x, y: -y }),
	({ x, y }) => ({ x: y, y: x }),
	({ x, y }) => ({ x: -y, y: x }),
	({ x, y }) => ({ x: y, y: -x }),
	({ x, y }) => ({ x: -y, y: -x }),
];

/** Coordinates of `target` once the grid is flipped, rotated and shifted so every anchor lands on its place. */
function locate(wiring: Wiring, anchors: Anchor[], target: number): Point {
	const positions = unfold(wiring);
	const positionOf = (light: number): Point => {
		const position = positions.get(light);
		if (position === undefined) throw new Error(`light ${light} is not in the grid`);
		return position;
	};
	const [first, ...rest] = anchors;
	for (const orient of ORIENTATIONS) {
		const place = (light: number): Point => orient(positionOf(light));
		const shift = {
			x: first.at.x - place(first.light).x,
			y: first.at.y - place(first.light).y,
		};
		const fits = rest.every(({ light, at }) => {
			const placed = place(light);
			return placed.x + shift.x === at.x && placed.y + shift.y === at.y;
		});
		if (fits) {
			const found = place(target);
			return { x: found.x + shift.x, y: found.y + shift.y };
		}
	}
	throw new Error("no orientation fits the anchors");
}

export function part1(input: string): Answer {
	return centre(parse(input));
}

const ANCHORS: Anchor[] = [
	{ light: 1, at: { x: 47, y: 30 } },
	{ light: 2, at: { x: 29, y: 59 } },
	{ light: 3, at: { x: 56, y: 35 } },
];
const TARGET_LIGHT = 2026;

export function part2(input: string, anchors = ANCHORS, target = TARGET_LIGHT): Answer {
	const { x, y } = locate(parse(input), anchors, target);
	return `${x},${y}`;
}
