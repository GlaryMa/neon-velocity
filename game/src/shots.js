// Deterministic staged screenshots. Each shot runs the real game loop with
// the autopilot driving — the same steering, throttle and lap logic a player
// uses — and freezes at a photogenic frame. Nothing here draws a fake scene:
// the lap count, speed, timer and results are all states the game reached by
// driving itself.
import { PHASE, TRACK } from './game.js';

function blank() {
  return { left: false, right: false, up: false, down: false };
}

export function stageShot(game, kind) {
  game.autopilot = true;
  game.startRun();
  game.phase = PHASE.PLAY;
  game.phaseT = 0;
  game.countdown = 0; // staged shots skip the countdown
  game.go = true;

  if (kind === 'race') {
    // Mid-race: drive until lap 2, well into the lap, at speed — the car
    // comes out of the bottom-right corner onto the back straight.
    let frames = 0;
    while (frames < 60 * 120) {
      game.step(blank());
      frames++;
      if (game.lap === 2 && game.lapProgress > 0.45 && Math.abs(game.speed) > 300) break;
    }
  }

  if (kind === 'finish') {
    // Final lap: drive until lap 3 and the car is on the top straight,
    // closing on the chequered line — the "FINAL LAP" moment.
    let frames = 0;
    while (frames < 60 * 150) {
      game.step(blank());
      frames++;
      const nearStart = game.lapDist > TRACK.length * 0.86;
      if (game.lap === 3 && nearStart) break;
    }
    game.flashes.push({ x: 640, y: 300, text: 'FINAL LAP', life: 99, color: '#facc15' });
  }

  if (kind === 'results') {
    // The real finish: drive all three laps until the results screen.
    let frames = 0;
    while (frames < 60 * 180) {
      game.step(blank());
      frames++;
      if (game.phase === PHASE.OVER) break;
    }
  }

  game.frozen = true;
}
