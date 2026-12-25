---
name: minify-html
description: Compress the Slop-Games pages. Builds the minified name.html from the readable source name_.html with the repository's pre-commit hook, checks the result and reports the sizes. Use when the user asks to minify, compress or shrink a game, when a new game is added, when the hook has to be switched on in a new clone, or when the hook stops a commit.
---

# Minify the games

`name_.html` is the readable source, the only file to edit. `name.html` is the minified page that visitors get. `.githooks/pre-commit` builds it before every commit; that script is the only place where the build is defined.

## Build

1. Make sure the hook is on: `git config core.hooksPath` must print `.githooks`. If not, run `git config core.hooksPath .githooks`. It needs Node.js (`npx`).
2. Stage the changed sources, or a new game as `name.html`, then run `.githooks/pre-commit`. It renames new pages, builds what changed and stages the result. It does not commit.
3. Test, then report the sizes. Commit and push only when the user asks, and follow the version rule for the diorama in `CLAUDE.md`.

## When the hook stops a commit

- "is built from ...": someone edited the minified page. Move that change to `name_.html`, then restore the page with `git restore --staged --worktree name.html`. Look at the change before restoring it.
- A syntax error or "minifying failed": fix the source.
- Never get around the hook with `--no-verify`.

## Test

- Follow the testing rules in `CLAUDE.md`: headless and always muted.
- Compare source and minified page: no script errors, same behaviour. The minified page has no readable top-level names, so drive it with real keys and touches.
- Compare `gzip -9c file | wc -c` as well: GitHub Pages sends pages compressed, so that is what visitors download.

## Changing the build

- When the hook itself is staged, it builds all pages again.
- Top-level names are shortened only on pages with exactly one inline script and no `onclick`-style attributes.
- Already tried, not worth it: squeezing the GLSL shaders saves about 1% at best and can break them (`a - -b` becomes `a--b`). A self-extracting page gains nothing, because the server already compresses.
