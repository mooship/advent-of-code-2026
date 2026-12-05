import { sum } from "#lib/math.ts";
import type { Answer } from "#lib/types.ts";

const SCREEN_MAX = 9999;
const PART1_PRESSES = 3;

type Button = (value: number) => number;

function parseButton(label: string): Button {
	const body = label.slice(1, -1);
	if (body === "oct") return (value) => Number(value.toString(8));
	if (body === "bksp") return (value) => Number(String(value).slice(0, -1) || 0);
	if (body.includes("->")) {
		const [from, to] = body.split("->");
		return (value) => Number(String(value).replaceAll(from, to));
	}
	if (body.startsWith("*")) return (value) => value * Number(body.slice(1));
	if (body.startsWith("/")) return (value) => Math.floor(value / Number(body.slice(1)));
	return (value) => Number(`${value}${body}`);
}

function parse(input: string): Button[] {
	return input.trim().split(/\s+/).map(parseButton);
}

function reachable(buttons: Button[], maxPresses: number, maxValue: number): Set<number> {
	const seen = new Set([0]);
	let frontier = [0];
	for (let press = 0; press < maxPresses && frontier.length > 0; press++) {
		const discovered: number[] = [];
		for (const value of frontier) {
			for (const button of buttons) {
				const next = button(value);
				// A button that would overflow the screen does nothing.
				if (next <= maxValue && !seen.has(next)) {
					seen.add(next);
					discovered.push(next);
				}
			}
		}
		frontier = discovered;
	}
	return seen;
}

export function part1(input: string): Answer {
	return sum([...reachable(parse(input), PART1_PRESSES, Number.POSITIVE_INFINITY)]);
}

export function part2(input: string): Answer {
	return sum([...reachable(parse(input), Number.POSITIVE_INFINITY, SCREEN_MAX)]);
}
