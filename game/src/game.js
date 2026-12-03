// NEON VELOCITY — the race loop: phases, car physics, track sampling,
// lap / checkpoint logic, countdown, finish, autopilot (used by the staged
// screenshots and the automated test to drive the real game).
import { VIEW, STEP, TOTAL_LAPS, CONTROL, SAMPLES_PER_SEGMENT, TRACK_HALF_WIDTH, OFFTRACK_LIMIT, DEEP_OFFTRACK, CAR } from './config.js';
import { Sfx } from './audio.js';

export const PHASE = { TITLE: 'title', PLAY: 'play', OVER: 'over' };

// ---- track: closed Catmull-Rom through CONTROL, sampled densely ----
function buildTrack() {
  const pts = [];
  const n = CONTROL.length;
  for (let i = 0; i < n; i++) {
    const p0 = CONTROL[(i - 1 + n) % n];
    const p1 = CONTROL[i];
    const p2 = CONTROL[(i + 1) % n];
    const p3 = CONTROL[(i + 2) % n];
    for (let s = 0; s < SAMPLES_PER_SEGMENT; s++) {
      const t = s / SAMPLES_PER_SEGMENT;
      const t2 = t * t, t3 = t2 * t;
      pts.push({
        x: 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        y: 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      });
    }
  }
  // Tangent + cumulative length per sample.
  let len = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    a.heading = Math.atan2(b.y - a.y, b.x - a.x);
    a.dist = len;
    len += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return { pts, count: pts.length, length: len };
}

export const TRACK = buildTrack();
const SPACING = TRACK.length / TRACK.count; // px between samples

function nearestSample(x, y) {
  let best = -1, bestD = Infinity;
  for (let i = 0; i < TRACK.count; i++) {
    const p = TRACK.pts[i];
    const dx = p.x - x, dy = p.y - y;
    const d = dx * dx + dy * dy;
    if (d < bestD) { bestD = d; best = i; }
  }
  return { index: best, dist: Math.sqrt(bestD) };
}

function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
}

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sfx = new Sfx();
    this.t = 0;
    this.phase = PHASE.TITLE;
    this.phaseT = 0;
    this.frozen = false; // title screen: ambient animation only
    this.paused = false;
    this.autopilot = false; // test/stage driver: the game drives itself
    this.skids = []; // fading tyre marks {x1,y1,x2,y2,a}
    this.sparks = []; // off-track sparks {x,y,vx,vy,life}
    this.flashes = []; // floating texts {x,y,text,life,color}
    this.sessionBest = null; // best lap this session (seconds)
    this.startRun();
  }

  startRun() {
    const s0 = TRACK.pts[0];
    this.x = s0.x;
    this.y = s0.y;
    this.heading = s0.heading;
    this.speed = 0;
    this.lap = 1;
    this.lapDist = 0;
    this.lapStart = 0;
    this.raceTime = 0;
    this.lapTimes = [];
    this.bestLap = null;
    this.lastIdx = 0;
    this.checkpoints = [false, false, false]; // 1/4, 1/2, 3/4 of a lap
    this.countdown = 3.2; // 3, 2, 1, GO
    this.go = false;
    this.offTrack = false;
    this.deepOff = false;
    this.won = false;
    this.newBest = false;
    this.skids = [];
    this.sparks = [];
    this.flashes = [];
    this.phase = PHASE.PLAY;
    this.phaseT = 0;
    this.paused = false;
    this.frozen = false;
  }

  toTitle() {
    this.startRun();
    this.phase = PHASE.TITLE;
    this.phaseT = 0;
    this.frozen = true;
  }

  // Pure-pursuit driver: aim at a point a little way up the track.
  autopilotInput() {
    const inp = { left: false, right: false, up: false, down: false };
    const near = nearestSample(this.x, this.y);
    const look = TRACK.pts[(near.index + 14) % TRACK.count];
    const want = Math.atan2(look.y - this.y, look.x - this.x);
    const diff = angleDiff(want, this.heading);
    if (diff > 0.08) inp.right = true;
    else if (diff < -0.08) inp.left = true;
    // Ease off for hairpins so the car stays on the asphalt.
    const ahead = TRACK.pts[(near.index + 26) % TRACK.count];
    const turnAhead = Math.abs(angleDiff(ahead.heading, near.heading));
    const target = turnAhead > 0.55 ? 240 : CAR.maxSpeed;
    if (this.speed < target) inp.up = true;
    else if (this.speed > target + 40) inp.down = true;
    return inp;
  }

  step(input) {
    this.t++;
    this.phaseT++;
    if (this.phase !== PHASE.PLAY) return;
    if (this.paused) return;

    // Countdown: car locked until GO.
    if (this.countdown > 0) {
      const prev = Math.ceil(this.countdown);
      this.countdown -= STEP;
      const now = Math.ceil(this.countdown);
      if (now !== prev && now > 0) this.sfx.beep(660);
      if (this.countdown <= 0) { this.go = true; this.sfx.beep(990); }
      this.updateFx(STEP);
      return;
    }

    const inp = this.autopilot ? this.autopilotInput() : input;
    const steer = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);

    // --- physics ---
    const near = nearestSample(this.x, this.y);
    this.offTrack = near.dist > OFFTRACK_LIMIT;
    this.deepOff = near.dist > DEEP_OFFTRACK;
    const maxSpeed = this.offTrack ? CAR.offMaxSpeed : CAR.maxSpeed;
    if (inp.up) this.speed += CAR.accel * STEP;
    if (inp.down) {
      if (this.speed > 5) this.speed -= CAR.brake * STEP;
      else this.speed -= CAR.reverseAccel * STEP;
    }
    this.speed -= this.speed * CAR.drag * STEP;
    if (this.offTrack) this.speed -= this.speed * CAR.offDrag * STEP;
    if (this.speed > maxSpeed) this.speed = Math.max(maxSpeed, this.speed - 900 * STEP);
    if (this.speed < -CAR.maxReverse) this.speed = -CAR.maxReverse;
    if (!inp.up && !inp.down && Math.abs(this.speed) < 4) this.speed = 0;

    const grip = Math.min(1, Math.abs(this.speed) / Math.max(1, CAR.turnSpeedFloor + 90));
    this.heading += steer * CAR.turnRate * grip * STEP * (this.speed >= 0 ? 1 : -1);
    const nx = this.x + Math.cos(this.heading) * this.speed * STEP;
    const ny = this.y + Math.sin(this.heading) * this.speed * STEP;
    // Skid marks on hard cornering at speed.
    if (Math.abs(steer) > 0 && Math.abs(this.speed) > 250 && !this.offTrack) {
      this.skids.push({ x1: this.x, y1: this.y, x2: nx, y2: ny, a: 0.5 });
      if (this.skids.length > 220) this.skids.shift();
    }
    this.x = nx;
    this.y = ny;
    // Keep the car inside the canvas.
    this.x = Math.max(24, Math.min(VIEW.width - 24, this.x));
    this.y = Math.max(24, Math.min(VIEW.height - 24, this.y));

    // --- lap / checkpoint tracking ---
    let delta = near.index - this.lastIdx;
    if (delta > TRACK.count / 2) delta -= TRACK.count;
    if (delta < -TRACK.count / 2) delta += TRACK.count;
    if (Math.abs(delta) <= 6) { // ignore jumps (e.g. teleporting off-track)
      this.lapDist += delta * SPACING;
      this.lastIdx = near.index;
    }
    const lapLen = TRACK.length;
    const cpAt = [0.25, 0.5, 0.75];
    for (let c = 0; c < 3; c++) {
      if (!this.checkpoints[c] && this.lapDist >= cpAt[c] * lapLen) {
        this.checkpoints[c] = true;
      }
    }
    this.raceTime += STEP;
    if (this.lapDist >= lapLen && this.checkpoints.every(Boolean)) {
      const lapTime = this.raceTime - this.lapStart;
      this.lapTimes.push(lapTime);
      if (this.bestLap === null || lapTime < this.bestLap) {
        this.bestLap = lapTime;
        this.newBest = true;
        if (this.sessionBest === null || lapTime < this.sessionBest) this.sessionBest = lapTime;
      }
      this.lapStart = this.raceTime;
      this.lapDist -= lapLen;
      this.checkpoints = [false, false, false];
      if (this.lap >= TOTAL_LAPS) {
        this.finish();
      } else {
        this.lap++;
        this.sfx.chime();
        this.flashes.push({ x: this.x, y: this.y - 46, text: `LAP ${this.lap}`, life: 1.4, color: '#22d3ee' });
      }
    }

    // Off-track sparks.
    if (this.offTrack && Math.abs(this.speed) > 60 && this.t % 3 === 0) {
      this.sparks.push({
        x: this.x - Math.cos(this.heading) * 16, y: this.y - Math.sin(this.heading) * 16,
        vx: (Math.random() - 0.5) * 120, vy: (Math.random() - 0.5) * 120 - 40, life: 0.5,
      });
    }
    this.sfx.engine(this.speed, this.offTrack);
    this.updateFx(STEP);
  }

  finish() {
    this.won = true;
    this.speed = 0; // parked on the line: the speedometer reads 0 on the results screen
    this.phase = PHASE.OVER;
    this.phaseT = 0;
    this.sfx.fanfare();
  }

  updateFx(dt) {
    for (const s of this.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; }
    this.sparks = this.sparks.filter((s) => s.life > 0);
    for (const f of this.flashes) { f.y -= 26 * dt; f.life -= dt; }
    this.flashes = this.flashes.filter((f) => f.life > 0);
    for (const k of this.skids) k.a -= dt * 0.06;
    this.skids = this.skids.filter((k) => k.a > 0.05);
  }

  get kmh() { return Math.round(Math.abs(this.speed) * CAR.kmhFactor); }
  get lapProgress() { return Math.min(1, Math.max(0, this.lapDist / TRACK.length)); }
  get countdownDigit() {
    if (this.countdown <= 0) return 'GO!';
    return String(Math.ceil(this.countdown));
  }

  draw() {
    const { ctx } = this;
    drawScene(this);
    void ctx;
  }
}

// render.js owns the actual drawing; game.js only re-exports it to keep the
// import graph flat for main.js.
import { drawScene } from './render.js';
