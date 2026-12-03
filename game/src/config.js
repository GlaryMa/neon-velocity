// NEON VELOCITY — tuning, keys, track and palettes. One place for every
// number the racing game runs on, so the dossier's outline reads like a
// spec sheet.
export const VIEW = { width: 1280, height: 800 };
export const STEP = 1 / 60;
export const TOTAL_LAPS = 3;

// The circuit: a closed Catmull-Rom loop through these control points.
// Top straight (start/finish) runs east along y ~ 112; the loop is convex,
// so opposite straights stay ~580 px apart — no self-overlap.
export const CONTROL = [
  [640, 118], [905, 108], [1105, 200], [1152, 400],
  [1085, 592], [905, 692], [640, 702], [378, 692],
  [178, 598], [118, 400], [172, 205], [382, 112],
];
export const SAMPLES_PER_SEGMENT = 24;
export const TRACK_HALF_WIDTH = 48; // asphalt half-width in px
export const OFFTRACK_LIMIT = 48; // beyond this the car is off the asphalt
export const DEEP_OFFTRACK = 105; // beyond this the car is deep in the grass

export const CAR = {
  length: 36,
  width: 18,
  accel: 300, // px/s^2 on track
  brake: 560,
  reverseAccel: 200,
  maxSpeed: 430, // px/s on track (~235 km/h on the dial)
  maxReverse: 130,
  offMaxSpeed: 150, // grass caps you hard
  offDrag: 2.6, // extra drag per second off track
  drag: 0.35, // rolling drag per second
  turnRate: 2.35, // rad/s at full lock, scaled by speed
  turnSpeedFloor: 60, // below this speed the wheel barely bites
  kmhFactor: 0.55, // px/s -> dashboard km/h
};

// WASD or arrows to drive, Enter start/rematch, P pause, M mute.
export const KEYS = {
  left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS',
  leftAlt: 'ArrowLeft', rightAlt: 'ArrowRight',
  upAlt: 'ArrowUp', downAlt: 'ArrowDown',
};

export const COLORS = {
  groundTop: '#241239', groundBottom: '#120a24',
  infield: '#1c2b1e', infieldLine: '#2a4230',
  asphalt: '#26262f', asphaltEdge: '#3a3a48',
  neonCyan: '#22d3ee', neonPink: '#f472b6', neonYellow: '#facc15',
  curbRed: '#e63946', curbWhite: '#f4f1ea',
  carBody: '#22d3ee', carAccent: '#f472b6', carDark: '#0e7490',
  hudPanel: 'rgba(10, 8, 28, 0.72)', hudText: '#f4f1ea', hudDim: '#a8a3c0',
  warn: '#ff5a3c', gold: '#ffd166',
  skyGlow: 'rgba(244, 114, 182, 0.20)',
};
