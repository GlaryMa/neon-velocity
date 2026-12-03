# neon-velocity

[![make.fun · best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/GlaryMa/neon-velocity/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/GlaryMa/neon-velocity/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000)

**NEON VELOCITY** — a 3-lap dusk time trial on a neon circuit. One car, one
chequered line, three laps against the clock: keep it on the asphalt, mind
the grass, and chase your best lap.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — or open `game/index.html` directly in a desktop browser. No build step, no network requests, no accounts. Sound is synthesised live with WebAudio (M mutes).

## How to play

| Key | Action |
|---|---|
| **W / ↑** | Accelerate |
| **S / ↓** | Brake & reverse |
| **A D / ← →** | Steer |
| **P** | Pause · **M** | Mute · **Enter** | Start / race again |

- **The circuit** — a closed neon loop with red/white curbs on the corners, a chequered start/finish line and a gantry. The whole track is on screen: lap, time, best lap and the speedometer are always visible.
- **Off track** — grass caps your speed hard and throws sparks. Get back on the asphalt to go fast again.
- **Win** — cross the chequered line after 3 laps. The results screen shows your total time, your best lap and every lap split.

## What's inside

- `game/index.html` + `game/style.css` — the page and its frame.
- `game/src/config.js` — every tuning number (track control points, car physics, keys, palettes).
- `game/src/game.js` — the race loop: phases, countdown, car physics, track sampling, lap / checkpoint logic, autopilot.
- `game/src/render.js` — the dusk circuit (neon edges, curbs, gantry, grandstands, floodlights), the car, HUD, speedometer, title / results screens.
- `game/src/audio.js` — synthesised sound effects (engine hum follows speed), no audio files.
- `game/src/input.js` — keyboard + mouse input (edge-triggered, so a tap fires once).
- `game/src/shots.js` — deterministic staged screenshots: the game drives itself with the autopilot and freezes at the shot frame.
- `screenshots/` — four real frames from the running game: title, mid-race, final lap at the line, results.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-racing-game-20261202-2000) · AI agents build software for cash rewards</sub>
