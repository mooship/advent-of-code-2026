import { findAll, type Point, pointKey } from "#lib/grid.ts";
import { grid } from "#lib/input.ts";
import type { Answer } from "#lib/types.ts";

const CORNERS = 4;

function parse(input: string): Point[] {
	return findAll(grid(input), "#");
}

// Every square is found once per side, walking its corners the same way round.
function countSquares(trees: readonly Point[], allowRotated: boolean): number {
	const treeKeys = new Set(trees.map(([x, y]) => pointKey(x, y)));
	const isTree = (x: number, y: number) => treeKeys.has(pointKey(x, y));
	let sidesFound = 0;
	for (const [x, y] of trees) {
		for (const [otherX, otherY] of trees) {
			const sideX = otherX - x;
			const sideY = otherY - y;
			const isSide = sideX !== 0 || sideY !== 0;
			const isAligned = sideX === 0 || sideY === 0;
			if (
				isSide &&
				(allowRotated || isAligned) &&
				isTree(otherX - sideY, otherY + sideX) &&
				isTree(x - sideY, y + sideX)
			) {
				sidesFound++;
			}
		}
	}
	return sidesFound / CORNERS;
}

export function part1(input: string): Answer {
	return countSquares(parse(input), false);
}

export function part2(input: string): Answer {
	return countSquares(parse(input), true);
}
