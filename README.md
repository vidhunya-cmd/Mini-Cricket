# Mini Cricket

A plain JavaScript 2D cricket game rendered on a `960x600` HTML5 Canvas with zero external dependencies.

## Files
- `index.html` — Page shell and script loader
- `style.css` — Layout and canvas styling
- `js/config.js` — Canvas size, `MAX_DT = 0.033`, `STATES`, `PHASES`, field geometry, and 5 aim zones (`1, 2, 4, 6, 2`)
- `js/input.js` — Keyboard and pointer input handling (scroll prevention, clears keys on `blur`)
- `js/entities.js` — `Ball`, `Batsman`, `Fielder`, and `Particle` entities
- `js/levels.js` — 5 progressive level definitions
- `js/game.js` — Single animation loop, state machine, physics, Web Audio beeps, HUD, overlays, and `localStorage` progress
- `js/main.js` — Bootstrap entrypoint
- `RULES.md` — Core rules and constraints

## Controls
- **Start / Next Level**: `Enter`
- **Aim Zone**: `Left` / `Right` Arrow keys or `A` / `D`
- **Swing Bat**: `Space` or `Click` (one swing per ball; `≤ 40 ms` = PERFECT, `≤ 100 ms` = GOOD half runs rounded up, else MISS)
- **Pause / Resume**: `P`
- **Restart Level**: `R`
- **Mute / Unmute Audio**: `M`
- **How to Play Overlay**: `H` (`Esc` to close)
- **Level Select**: Number keys `1`–`5` (for unlocked levels)

## Levels
1. **Village Green** — Slow straight balls, 1 guarded zone, 12 balls, 3 wickets, target 12, hints enabled.
2. **Club Ground** — Faster bowling, 2 guarded zones (shifting every 3 balls), 12 balls, 60 s countdown, 3 wickets, target 24.
3. **County Oval** — Mixed slow & fast balls, 2 guarded zones (shifting every 2 balls), 18 balls, 3 wickets, target 30.
4. **Test Arena** — Swinging & late-bouncing balls, 3 guarded zones, moving fielders, 20 balls, 3 wickets, target 45.
5. **World Final** — Random pace & swing, 3 guarded zones (shifting every ball with 0.8 s warning), 24 balls, 90 s countdown, 3 wickets, target 45.

## How to Run
Open `index.html` directly in any modern browser.
