import { describe, expect, it } from "bun:test";
import { puzzleText } from "./puzzle.ts";

describe("puzzleText", () => {
	it("keeps the prose, code blocks and list items of every article", () => {
		const html = `<main><article class="day-desc"><h2>--- Day 2: Farm ---</h2><p>Go <em>far</em> &amp; wide.</p><pre><code>a &lt; b
</code></pre><ul><li>one</li></ul></article><p>noise</p><article class="day-desc"><h2>--- Part Two ---</h2><p>More.</p></article></main>`;
		const text = puzzleText(html);
		expect(text).toContain("--- Day 2: Farm ---");
		expect(text).toContain("Go far & wide.");
		expect(text).toContain("a < b");
		expect(text).toContain("- one");
		expect(text).toContain("--- Part Two ---");
		expect(text).not.toContain("noise");
	});

	it("returns nothing when the page has no puzzle", () => {
		expect(puzzleText("<html></html>")).toBe("");
	});
});
