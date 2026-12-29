# Mini Cricket — Rules

## Core Rules
1. **2D Only**: Rendered strictly using HTML5 Canvas 2D (`960x600`).
2. **One Phase at Once**: Only one top-level state (`MENU`, `PLAYING`, `PAUSED`, `WIN`, `LOSE`) and one sub-phase (`ready`, `bowling`, `ball_in_play`, `ball_result`, `level_complete`, `game_over`, `victory`) is active at any time.
3. **Delta Time Cap**: Simulation uses delta time capped at `0.033 s`.
4. **Controls**: `Enter` starts/restarts, `P` pauses/resumes.
5. **Title Only**: The `MENU` screen displays only the game title (`MINI CRICKET`).
6. **Keep Old Features**: All existing mechanics and levels must remain intact when adding changes.
7. **5 Levels**: Progressive difficulty across 5 grounds (`Village Green`, `Club Ground`, `County Oval`, `Test Arena`, `World Final`).
8. **No Console Errors**: Plain JavaScript with zero external dependencies and clean execution.

## Gameplay Rules
- Chase the target score before running out of **balls** or **wickets**.
- **Boundary (4)**: Ground shot crossing the oval rope.
- **Six (6)**: Aerial shot crossing the oval rope without bouncing.
- **Out**: Bowled if the ball hits the stumps, or Caught Out if a fielder catches the ball on the full.
