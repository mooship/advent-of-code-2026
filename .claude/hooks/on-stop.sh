#!/usr/bin/env bash
# Stop hook: run the fast checks when the tree has changes, so Claude fixes failures before finishing.
# Exit 2 makes Claude see stderr and continue; give up after 3 consecutive failures.
cd "$CLAUDE_PROJECT_DIR" || exit 2
[ -z "$(git status --porcelain)" ] && exit 0

key=$(printf '%s' "$CLAUDE_PROJECT_DIR" | cksum | cut -d' ' -f1)
counter="${TMPDIR:-/tmp}/claude-stop-failures-$key"

if bun run check >&2; then
	rm -f "$counter"
	exit 0
fi

failures=$(($(cat "$counter" 2>/dev/null || echo 0) + 1))
echo "$failures" >"$counter"
if [ "$failures" -ge 3 ]; then
	rm -f "$counter"
	echo "Checks failed 3 times in a row; giving up so the session can end." >&2
	exit 0
fi
echo "Checks failed" >&2
exit 2
