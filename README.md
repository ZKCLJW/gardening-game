# Sunpatch Hollow — a little garden season

An original gardening game for the make.fun "Make the best gardening game" bounty,
built as plain static files with no build step and no network requests.

You are the gardener of Sunpatch Hollow. Across a 14-day spring, plant five original
crops — Quickpea, Solato, Mooncarrot, Amber Maize and Dewmelon, each on its own
schedule — keep their soil moist with the watering can, mist aphids away, harvest
what ripens into your basket, and sell it at the market stall, where a different
crop is the favourite (1.5×) every day. Rain waters the beds for you; storms flatten
a crop; dry beds wilt. Earn 300 coins before spring ends to win the season.

## Play

Serve `game/` with any static HTTP server (or run `node serve.ts` here and open
http://localhost:8080), then click to start.

- Mouse: click beds to work them with the tool in hand; click the belt, the seed
  shelf and the buttons.
- Keys: `1–4` tools, `Q` cycle seed, `S` sell harvest, `N` sleep to dawn,
  `M` sound, `H` help.

## Layout

- `game/index.html` — the page; `game/src/` holds the game, one job per file:
  `crops.js` (the catalogue), `weather.js` (the season forecast), `garden.js`
  (the simulation), `art.js` (every picture, drawn in code), `render.js` (the
  stage), `input.js`, `audio.js` (WebAudio sounds), `shots.js` (the fixed
  `?shot=` scenes the screenshots were taken from), `layout.js`, `random.js`,
  and `main.js` (boot and loop).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the vendored library.
- `vendor/makefun-game.ts` — the kit's library, unchanged.
- `screenshots/` — real renders of the game in a browser.

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/ZKCLJW/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/ZKCLJW/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
