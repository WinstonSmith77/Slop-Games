# SlopGames

Small browser games. Each game is one self-contained HTML file: no dependencies, no external assets.

Every game has two files. **Edit only `name_.html`**, the readable source. `name.html` is the minified page that visitors get, and the pre-commit hook builds it. The table lists the public names.

| File | Game |
|---|---|
| `launcher.html` | The start page in German with links to all games. Add every new game here |
| `index.html` | Only sends visitors of the site's root address on to `launcher.html` |
| `lampwick.html` | Lampwick, an arcade shooter |
| `branch-line.html` | Branch Line, a train game for 1 or 2 players |
| `domspurt.html` | Domspurt, a top-down sled race through Köln |
| `domspurt-3d.html` | Domspurt 3D, the same idea in WebGL 2 |
| `hafenspurt-3d.html` | Hafenspurt 3D, a Hamburg version cloned from Domspurt 3D |
| `rheinspurt-3d.html` | Rheinspurt 3D, a Bonn version cloned from Hafenspurt 3D, with a broken bridge to jump |
| `rolandspurt-3d.html` | Rolandspurt 3D, a Stendal version cloned from Hafenspurt 3D, with magic gates to two more roads: `PARK` through the Tierpark and `DUNGEON` past a dragon |
| `jingle-kick-3d.html` | Jingle Kick 3D, a Christmas taekwondo tournament in WebGL 2 for 1 or 2 players |
| `vier-gewinnt-3d.html` | Vier Gewinnt 3D, four in a row with slices of Baumkuchen on the market square of Stendal, for 1 or 2 players. Renderer, buildings, music and voices come from Rolandspurt 3D |
| `neunauge.html` | Neunauge, a darts game cloned from Vier Gewinnt 3D: 301 or 501 points against the computer (three levels) or for 2 players, the last dart on any field or on a double. Holding makes the aiming circle smaller, letting go throws. `RING` holds the sizes for the picture and the scoring, `WAYS` the easiest ways to finish, used by the computer and the help (H, saved per player) |
| `skat-3d.html` | Skat 3D, the card game with official bidding and scoring, against Roland and Nikolaus on the market square of Stendal. An assistant (H) advises on bids, the Skat and every trick. Renderer, buildings and music come from Rolandspurt 3D |
| `doppelkopf-3d.html` | Doppelkopf 3D, cloned from Skat 3D for four players, with Re and Kontra, weddings, solos and announcements, 48 or 40 cards. The assistant (H) advises on the game, announcements and every trick |
| `blackjack-3d.html` | Blackjack 3D, cloned from Doppelkopf 3D: against Nikolaus as the bank, with Roland and Ruprecht as optional guests, play money only. A tutorial (A) teaches the rules with prepared rounds (`TUT`). The assistant (H) works out exact odds for every move |
| `schach-3d.html` | Schach 3D, cloned from Blackjack 3D: chess against Nikolaus (three levels) or for 2 players. The function `chess()` holds the rules and the search; a copy of it runs in a worker, so it must not use anything from outside. A tutorial (A) teaches the moves with small positions (`TUT`), the assistant (H) is saved per player |
| `koenig-von-stendal.html` | König von Stendal, built on Schach 3D: an original trading board game on the Christmas market of Stendal for 1 to 4 players, people or computers. Buy streets, build stalls, swap. Keep its own name, board and card texts: well-known games of this kind are trademarks. Its `localStorage` keys still start with the old name `budenzauber3d.`, so that saved games stay. A tutorial (A, `TUT`) and an assistant (H, saved per player) |
| `grandhotel-stendal.html` | Grandhotel Stendal, cloned from König von Stendal: an original hotel board game for 1 to 4 players, people or computers. Buy land beside the road, ask for building permits, place entrances; guests roll for their nights. `WAY` and `KIND` hold the road and what its spaces do, `PLOTS` the hotels and prices, `choose` the decisions of the computer and the assistant. After changing numbers, let the computers play whole games with `S.demo = 1`. Keep its own name, board and texts: well-known games of this kind are trademarks. A tutorial (A, `TUT`) and an assistant (H, saved per player) |
| `schlaue-lichter.html` | Schlaue Lichter, built on König von Stendal: an original quiz game for 1 to 4 players, people or computers. Right answers light the candles of six topics, then a star question decides. `ASK` holds the questions, one per line: question, right answer, three wrong ones; six topics, each with an easy and a hard part. Only write our own questions, with facts that do not change. Keep its own name, board and texts: well-known games of this kind are trademarks. A tutorial (A, `TUT`) and an assistant (H, saved per player) |
| `santa-diorama.html` | Santa Selfie Diorama, a small Christmas scene in WebGL 2 to look at, turn and tap. Not a game: no score, no players. The faces of the Santas and the fish are blurred on purpose (`hideFaces`) |
| `dampfhopser.html` | Dampfhopser, an original 2D jump-and-run: the teapot Tilda hovers on steam, which also drives pests away, through a kitchen, a garden and an attic. Isometric by default, V shows it from the side: only the drawing differs, the movement is the same. Levels are short texts in `LEVELS`; after a change, check that the goal and all golden spoons can still be reached. Keep its own hero, enemies and look: well-known games of this kind are protected |
| `brasswreck.html` | Brasswreck, a 2D dungeon crawler with random rooms: a brass diver with a rivet gun in a sunken ship |

The repo is public, and GitHub Pages serves `main`, so a push goes live within a few minutes:
https://winstonsmith77.github.io/Slop-Games/

## Working on the games

- Keep every game in its single source file, `name_.html`. Draw graphics in code and make sounds with Web Audio.
- Every game has the link `<a id="home" href="launcher.html">`, shown in the menu and in the pause (`homeLink` in `draw`). A new game needs it too.
- Only use music that is original or in the public domain.
- The four 3D sled games share most of their code but are separate files. When you fix a shared bug in one, check the others too.
- In the 3D games, world x and z are the map's x and y, and y is up. `CTRL` defines the track. New scenery must keep clear of the road; check it with `clearOf(x, z, distance)`.
- If a track changes, change its best lap key in `localStorage` too, because old times no longer compare.
- Music starts off in every game, also in new ones. N toggles the music and M mutes everything.
- `node tools/js-check.mjs [name ...]` gives the script of each `name_.html` to the JavaScript language server and lists unused code, unused entries of objects such as `sfx`, code that is never reached and unknown names, with line numbers of the HTML file. It changes nothing. It needs `npm install -g typescript-language-server typescript@6`. The minifier already drops most unused code, so cleaning up mainly makes the source shorter. Run it after cloning a game.

## Testing

**Tests must be silent.** Never let sound effects or music reach the speakers:

- Always start the test browser with `--mute-audio`. The Web Audio graph still runs, so gain values and an `AnalyserNode` can still be checked.
- Do not open a game in the user's normal browser to test it. Only open it there when the user asks to play.
- Do not change a game's own sound defaults to keep a test quiet.

There is no test suite. Check changes in headless Chrome:

- Flags: `--headless=new --mute-audio --use-angle=swiftshader --enable-unsafe-swiftshader --no-first-run --remote-debugging-port=<port> --remote-allow-origins=* --user-data-dir=<temp folder>`
- `--dump-dom` and `--screenshot` give no output on this machine. Drive the page over the DevTools protocol instead, with a WebSocket from Node.js (built in, no package needed) or PowerShell 7.
- Top-level names such as `startRace`, `update`, `draw`, `sleds` and `track` can be used from `Runtime.evaluate`, but only in the source `name_.html`: the minified page has shorter names. Test the minified page with real keys and touches. Step a race with `update(1 / 60)` rather than waiting for it in real time.
- After a change, run a full race, check for script errors, and look at screenshots of whatever changed. Software rendering is slow, so its frame rate says nothing about real speed.
- Close the test browser with `Browser.close`, and keep test files out of the repo.

## Git

- Commit only when asked, and push every commit straight away.
- `.githooks/pre-commit` runs before every commit. It renames a new `name.html` to `name_.html`, builds the minified `name.html` from the staged source and stages it. It needs Node.js (`npx`) and must be switched on once per clone: `git config core.hooksPath .githooks`. It refuses hand-edited minified pages and scripts with syntax errors. Never skip it with `--no-verify`. The `minify-html` skill in `.claude/skills` explains building and testing.
- `santa-diorama_.html`, `rolandspurt-3d_.html`, `vier-gewinnt-3d_.html`, `neunauge_.html`, `skat-3d_.html`, `doppelkopf-3d_.html`, `blackjack-3d_.html`, `schach-3d_.html`, `koenig-von-stendal_.html`, `grandhotel-stendal_.html` and `schlaue-lichter_.html` each show their own version in the bottom right corner (`<small>v1.1</small>`). Raise it by 0.1 in every push that changes that file, once per push: v1.1, v1.2, ... v1.9, v1.10. Compare with `git show origin/main:<file>` to see which number is live.
