# Mini Cricket

A plain JavaScript 2D cricket game rendered on a `960x600` HTML5 Canvas.

## Files
- `index.html` — Page shell and script loader
- `style.css` — Layout and canvas styling
- `js/config.js` — Canvas size, field geometry, physics, and game phases
- `js/input.js` — Keyboard and pointer input handling
- `js/entities.js` — Ball, Batsman, Fielder, and Particle entities
- `js/levels.js` — 5 progressive levels
- `js/game.js` — Core single-phase game loop, physics, and rendering
- `js/main.js` — Bootstrap entrypoint
- `RULES.md` — Gameplay and development rules

## Controls
- **Start / Restart**: `Enter` (also `Space` or `Click`)
- **Pause / Resume**: `P`
- **Swing / Continue**: `Space`, `Enter`, or `Click`
- **Move Batsman / Aim Shot**: `A`/`D` or `Left`/`Right` Arrow keys

## Game Loop & States
- Fixed-cap delta time loop (`MAX_DT = 0.033 s`)
- Top-level states: `MENU`, `PLAYING`, `PAUSED`, `WIN`, `LOSE`

## Run
Open `index.html` directly in any modern browser.
