// NEON VELOCITY — entry point. Fixed-step loop, input mapping, phase
// transitions and the debug handle the automated tests drive.
import { Game, PHASE } from './game.js';
import { Input, GAME_KEYS } from './input.js';
import { KEYS, STEP } from './config.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const game = new Game(canvas);
const input = new Input();

// Exposed for the automated play test (CDP): live state, nothing secret.
window.NEON = { game, version: '1.0.0' };
window.__gameReady = true;

function mapInput() {
  return {
    left: input.held(KEYS.left) || input.held(KEYS.leftAlt),
    right: input.held(KEYS.right) || input.held(KEYS.rightAlt),
    up: input.held(KEYS.up) || input.held(KEYS.upAlt),
    down: input.held(KEYS.down) || input.held(KEYS.downAlt),
  };
}

function inButton(mx, my, cx, cy, w, h) {
  return mx >= cx - w / 2 && mx <= cx + w / 2 && my >= cy - h / 2 && my <= cy + h / 2;
}

function handleMetaKeys() {
  if (input.hit('KeyM')) game.sfx.toggleMute();
  if (input.hit('KeyP') && game.phase === PHASE.PLAY) game.paused = !game.paused;
  if (input.hit('Escape')) { game.toTitle(); }
  const startPressed = input.hit('Enter') ||
    (input.mouse.clicked && game.phase === PHASE.TITLE && inButton(input.mouse.x, input.mouse.y, 640, 607, 560, 54)) ||
    (input.mouse.clicked && game.phase === PHASE.OVER && inButton(input.mouse.x, input.mouse.y, 640, 587, 560, 54));
  if (startPressed && (game.phase === PHASE.TITLE || game.phase === PHASE.OVER)) {
    game.sfx.ensure();
    game.sfx.beep(880);
    game.startRun();
  }
}

// Staged screenshot mode: ?shot=start|race|finish|results
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot && shot !== 'start') {
  stageShot(game, shot);
} else {
  game.toTitle(); // title screen, ambient animation only
  if (shot === 'start') game.frozen = true;
}

let acc = 0;
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  handleMetaKeys();
  if (game.frozen) {
    game.t++;
    game.draw();
    input.endFrame();
    return;
  }
  if (!game.paused) {
    acc += dt;
    let n = 0;
    while (acc >= STEP && n < 5) {
      game.step(mapInput());
      acc -= STEP;
      n++;
    }
    if (n === 5) acc = 0;
  }
  game.draw();
  input.endFrame();
}
requestAnimationFrame(frame);

window.addEventListener('resize', () => { /* CSS handles scaling */ });
void GAME_KEYS;
