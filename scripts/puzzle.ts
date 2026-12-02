import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { dayDir, loadEnv, parseDay, unlockTime, YEAR } from "./paths.ts";

const WAIT_ATTEMPTS = 5;
const RETRY_DELAY_MS = 1000;
const MS_PER_SECOND = 1000;
const DEFAULT_USER_AGENT = "aoc-input-fetcher";
const ARTICLE = /<article class="day-desc">([\s\S]*?)<\/article>/g;

const ENTITIES: Record<string, string> = {
	"&lt;": "<",
	"&gt;": ">",
	"&quot;": '"',
	"&#39;": "'",
	"&amp;": "&",
};

/** Turns the puzzle page's article HTML into plain text; the text is printed, never saved. */
export function puzzleText(html: string): string {
	return [...html.matchAll(ARTICLE)]
		.map(([, article]) =>
			(article ?? "")
				.replace(/<li>/g, "- ")
				.replace(/<\/(?:p|pre|ul|h2)>/g, "\n\n")
				.replace(/<[^>]+>/g, "")
				.replace(/&(?:lt|gt|quot|amp|#39);/g, (entity) => ENTITIES[entity] ?? entity)
				.trim(),
		)
		.join("\n\n");
}

/** Fetches a day's puzzle page with `AOC_SESSION` and returns its text, or an error message. `wait` sleeps until unlock and retries a 404. */
export async function fetchPuzzle(
	day: number,
	wait: boolean,
): Promise<{ ok: true; text: string } | { ok: false; message: string }> {
	loadEnv();
	const session = process.env.AOC_SESSION;
	if (!session) {
		return {
			ok: false,
			message: "AOC_SESSION is not set. Copy .env.example to .env and fill it in.",
		};
	}
	const remaining = unlockTime(day) - Date.now();
	if (remaining > 0) {
		if (!wait) {
			return {
				ok: false,
				message: "This puzzle has not unlocked yet. Use --wait to fetch the moment it does.",
			};
		}
		console.log(`Waiting ${Math.ceil(remaining / MS_PER_SECOND)}s for the puzzle to unlock...`);
		await sleep(remaining);
	}

	const attempts = wait ? WAIT_ATTEMPTS : 1;
	let status = 0;
	for (let attempt = 1; attempt <= attempts; attempt++) {
		const response = await fetch(`https://adventofcode.com/${YEAR}/day/${day}`, {
			headers: {
				cookie: `session=${session}`,
				"user-agent": process.env.AOC_USER_AGENT || DEFAULT_USER_AGENT,
			},
		});
		status = response.status;
		if (response.ok) return { ok: true, text: puzzleText(await response.text()) };
		if (status !== 404) break;
		if (attempt < attempts) await sleep(RETRY_DELAY_MS);
	}
	return { ok: false, message: `Fetch failed: HTTP ${status}` };
}

if (import.meta.main) {
	const day = parseDay(process.argv[2]);
	const result = await fetchPuzzle(day, process.argv.includes("--wait"));
	if (!result.ok) {
		console.error(result.message);
		process.exit(1);
	}
	const dir = dayDir(day);
	mkdirSync(dir, { recursive: true });
	writeFileSync(join(dir, "puzzle.txt"), result.text);
	console.log(result.text);
}
