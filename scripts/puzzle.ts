import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { dayDir, loadEnv, parseDay, YEAR } from "./paths.ts";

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

/** Fetches a day's puzzle page with `AOC_SESSION` and returns its text, or an error message. */
export async function fetchPuzzle(
	day: number,
): Promise<{ ok: true; text: string } | { ok: false; message: string }> {
	loadEnv();
	const session = process.env.AOC_SESSION;
	if (!session) {
		return {
			ok: false,
			message: "AOC_SESSION is not set. Copy .env.example to .env and fill it in.",
		};
	}
	const response = await fetch(`https://adventofcode.com/${YEAR}/day/${day}`, {
		headers: {
			cookie: `session=${session}`,
			"user-agent": process.env.AOC_USER_AGENT || DEFAULT_USER_AGENT,
		},
	});
	if (!response.ok) return { ok: false, message: `Fetch failed: HTTP ${response.status}` };
	return { ok: true, text: puzzleText(await response.text()) };
}

if (import.meta.main) {
	const day = parseDay(process.argv[2]);
	const result = await fetchPuzzle(day);
	if (!result.ok) {
		console.error(result.message);
		process.exit(1);
	}
	const dir = dayDir(day);
	mkdirSync(dir, { recursive: true });
	writeFileSync(join(dir, "puzzle.txt"), result.text);
	console.log(result.text);
}
