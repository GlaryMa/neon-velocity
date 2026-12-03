// NEON VELOCITY — all drawing: dusk circuit, neon edges, curbs, start
// gantry, grandstands, floodlights, the car, HUD, speedometer, title and
// results screens. Pure Canvas 2D, no external assets.
import { VIEW, TOTAL_LAPS, TRACK_HALF_WIDTH, CAR, COLORS } from './config.js';
import { PHASE, TRACK } from './game.js';

const TAU = Math.PI * 2;

function fmtTime(s) {
  if (s === null || s === undefined) return '--:--.---';
  const m = Math.floor(s / 60);
  const sec = s - m * 60;
  return `${String(m).padStart(2, '0')}:${sec.toFixed(3).padStart(6, '0')}`;
}

function tracePath(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
}

function drawGround(ctx, game) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, COLORS.groundTop);
  g.addColorStop(0.55, '#1a1030');
  g.addColorStop(1, COLORS.groundBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Dusk glow low on the horizon.
  const glow = ctx.createRadialGradient(640, 820, 60, 640, 820, 720);
  glow.addColorStop(0, 'rgba(255, 126, 61, 0.28)');
  glow.addColorStop(0.5, 'rgba(244, 114, 182, 0.10)');
  glow.addColorStop(1, 'rgba(244, 114, 182, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Infield grass.
  ctx.save();
  tracePath(ctx, TRACK.pts);
  ctx.fillStyle = COLORS.infield;
  ctx.fill();
  ctx.restore();
  // Infield decoration: a neon logo disc + trees.
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = '#152417';
  ctx.beginPath(); ctx.arc(640, 410, 118, 0, TAU); ctx.fill();
  ctx.strokeStyle = COLORS.neonPink; ctx.lineWidth = 3; ctx.globalAlpha = 0.55;
  ctx.beginPath(); ctx.arc(640, 410, 118, 0, TAU); ctx.stroke();
  ctx.globalAlpha = 1;
  // The disc logo only while racing: on the title / results screens the big
  // overlay text sits on top of it and the two wordmarks collide.
  if (game.phase === PHASE.PLAY) {
    ctx.fillStyle = COLORS.neonCyan;
    ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('NEON', 640, 398);
    ctx.fillStyle = COLORS.neonPink;
    ctx.fillText('VELOCITY', 640, 434);
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#a8a3c0';
    ctx.fillText('3 LAPS  •  BEAT THE CLOCK', 640, 464);
  }
  ctx.restore();
  // Trees outside the circuit.
  const trees = [[60, 90], [90, 700], [1220, 90], [1240, 700], [330, 745], [960, 745], [45, 300], [1235, 300]];
  for (const [x, y] of trees) {
    ctx.fillStyle = '#0f2a18';
    ctx.beginPath(); ctx.arc(x, y, 20, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1d4a28';
    ctx.beginPath(); ctx.arc(x - 5, y - 6, 12, 0, TAU); ctx.fill();
  }
}

function drawGrandstands(ctx) {
  // Stands along the top straight and the back straight, crowd dots.
  const stands = [
    { x: 430, y: 18, w: 420, h: 52 },
    { x: 430, y: 730, w: 420, h: 52 },
  ];
  for (const s of stands) {
    ctx.fillStyle = '#1b1533';
    ctx.fillRect(s.x, s.y, s.w, s.h);
    ctx.strokeStyle = 'rgba(244, 114, 182, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(s.x, s.y, s.w, s.h);
    for (let i = 0; i < 90; i++) {
      const px = s.x + 8 + ((i * 37) % (s.w - 16));
      const py = s.y + 8 + ((i * 23) % (s.h - 16));
      ctx.fillStyle = ['#facc15', '#22d3ee', '#f472b6', '#f4f1ea'][(i * 7) % 4];
      ctx.fillRect(px, py, 3, 3);
    }
  }
}

function drawFloodlights(ctx, game) {
  const poles = [[180, 130], [1100, 130], [180, 690], [1100, 690]];
  for (const [x, y] of poles) {
    const pulse = 0.10 + 0.03 * Math.sin(game.t * 0.03 + x);
    const cone = ctx.createRadialGradient(x, y, 4, x, y, 190);
    cone.addColorStop(0, `rgba(255, 240, 180, ${pulse + 0.12})`);
    cone.addColorStop(1, 'rgba(255, 240, 180, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath(); ctx.arc(x, y, 190, 0, TAU); ctx.fill();
    ctx.fillStyle = '#0d0b1e';
    ctx.fillRect(x - 3, y - 3, 6, 6);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fill();
  }
}

function drawTrack(ctx) {
  const pts = TRACK.pts;
  // Neon outer glow, then asphalt, then edge lines.
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  tracePath(ctx, pts);
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
  ctx.lineWidth = TRACK_HALF_WIDTH * 2 + 14;
  ctx.stroke();
  ctx.strokeStyle = COLORS.asphalt;
  ctx.lineWidth = TRACK_HALF_WIDTH * 2;
  ctx.stroke();
  // Centre dashed line.
  ctx.setLineDash([26, 30]);
  ctx.strokeStyle = 'rgba(244, 241, 234, 0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.setLineDash([]);
  // Neon edges.
  tracePath(ctx, pts);
  ctx.strokeStyle = COLORS.neonCyan;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.85;
  ctx.stroke();
  ctx.restore();
  // Red/white curbs on the corners: short dashes just outside the edge.
  ctx.save();
  ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
  for (let i = 0; i < pts.length; i += 2) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    const turn = ((q.heading - p.heading + Math.PI * 3) % TAU) - Math.PI;
    if (Math.abs(turn) < 0.012) continue; // straights get no curbs
    const nx = Math.cos(p.heading + Math.PI / 2);
    const ny = Math.sin(p.heading + Math.PI / 2);
    // Curbs sit on the outside of the corner: a right-hand bend (heading
    // increasing, clockwise on screen) has its outside on the left.
    const side = turn > 0 ? -1 : 1;
    ctx.strokeStyle = (Math.floor(i / 2) % 2 === 0) ? COLORS.curbRed : COLORS.curbWhite;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(p.x + nx * side * (TRACK_HALF_WIDTH + 2), p.y + ny * side * (TRACK_HALF_WIDTH + 2));
    ctx.lineTo(q.x + nx * side * (TRACK_HALF_WIDTH + 2), q.y + ny * side * (TRACK_HALF_WIDTH + 2));
    ctx.stroke();
  }
  ctx.restore();
  drawStartLine(ctx);
}

function drawStartLine(ctx) {
  const p0 = TRACK.pts[0];
  const p1 = TRACK.pts[1];
  const h = Math.atan2(p1.y - p0.y, p1.x - p0.x);
  const nx = Math.cos(h + Math.PI / 2), ny = Math.sin(h + Math.PI / 2);
  const sq = 12;
  ctx.save();
  ctx.translate(p0.x, p0.y);
  ctx.rotate(h);
  for (let r = -4; r < 4; r++) {
    for (let c = 0; c < 2; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#111' : '#f4f1ea';
      ctx.fillRect(c * sq - sq, r * sq, sq, sq);
    }
  }
  ctx.restore();
  // Gantry over the start straight: two posts on the track edges joined by
  // a crossbar (seen top-down the bar runs across the road, i.e. along the
  // normal), plus the meeting name painted on the asphalt past the line.
  ctx.save();
  const ax = p0.x + nx * -58, ay = p0.y + ny * -58;
  const bx = p0.x + nx * 58, by = p0.y + ny * 58;
  ctx.strokeStyle = '#0d0b1e'; ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(ax, ay); ctx.lineTo(bx, by);
  ctx.stroke();
  ctx.strokeStyle = COLORS.neonPink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  ctx.fillStyle = COLORS.neonYellow;
  ctx.beginPath(); ctx.arc(ax, ay, 6, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(bx, by, 6, 0, TAU); ctx.fill();
  ctx.fillStyle = COLORS.neonYellow;
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.save();
  ctx.translate(p0.x + Math.cos(h) * 120, p0.y + Math.sin(h) * 120);
  ctx.rotate(h);
  ctx.fillText('★ NEON VELOCITY ★', 0, 0);
  ctx.restore();
  ctx.restore();
}

function drawCar(ctx, game) {
  const { x, y, heading, speed } = game;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(heading);
  // Headlight beams.
  const beam = ctx.createLinearGradient(18, 0, 150, 0);
  beam.addColorStop(0, 'rgba(255, 240, 180, 0.35)');
  beam.addColorStop(1, 'rgba(255, 240, 180, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(18, -6); ctx.lineTo(150, -34); ctx.lineTo(150, 34); ctx.lineTo(18, 6);
  ctx.closePath(); ctx.fill();
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 3, 22, 11, 0, 0, TAU); ctx.fill();
  // Wheels.
  ctx.fillStyle = '#0a0a0f';
  for (const [wx, wy] of [[12, -11], [12, 11], [-12, -11], [-12, 11]]) {
    ctx.fillRect(wx - 5, wy - 4, 10, 8);
  }
  // Body: neon formula car.
  ctx.fillStyle = COLORS.carBody;
  ctx.beginPath();
  ctx.moveTo(20, 0); ctx.lineTo(10, -7); ctx.lineTo(-14, -8); ctx.lineTo(-18, -4);
  ctx.lineTo(-18, 4); ctx.lineTo(-14, 8); ctx.lineTo(10, 7);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = COLORS.carAccent;
  ctx.fillRect(-16, -9, 6, 18); // rear wing
  ctx.fillRect(14, -8, 5, 16); // front wing
  ctx.fillStyle = '#0d0b1e';
  ctx.beginPath(); ctx.arc(1, 0, 4.5, 0, TAU); ctx.fill(); // cockpit
  ctx.fillStyle = '#f4f1ea';
  ctx.beginPath(); ctx.arc(2, 0, 2, 0, TAU); ctx.fill(); // helmet
  ctx.strokeStyle = COLORS.carAccent; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(10, -7); ctx.lineTo(-14, -8);
  ctx.lineTo(-18, -4); ctx.lineTo(-18, 4); ctx.lineTo(-14, 8); ctx.lineTo(10, 7);
  ctx.closePath(); ctx.stroke();
  ctx.restore();
  // Speed streaks at full throttle.
  if (Math.abs(speed) > 330) {
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const a = heading + Math.PI + (Math.random() - 0.5) * 0.5;
      const d = 30 + Math.random() * 40;
      const sx = x + Math.cos(a) * d, sy = y + Math.sin(a) * d;
      ctx.beginPath(); ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(heading) * -26, sy + Math.sin(heading) * -26); ctx.stroke();
    }
    ctx.restore();
  }
}

function drawFx(ctx, game) {
  // Skid marks.
  ctx.save();
  ctx.strokeStyle = '#0a0a0f';
  ctx.lineCap = 'round';
  for (const k of game.skids) {
    ctx.globalAlpha = k.a;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(k.x1, k.y1); ctx.lineTo(k.x2, k.y2); ctx.stroke();
  }
  ctx.restore();
  // Off-track sparks.
  ctx.save();
  for (const s of game.sparks) {
    ctx.globalAlpha = Math.max(0, s.life * 2);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(s.x - 2, s.y - 2, 4, 4);
  }
  ctx.restore();
  // Floating texts (LAP 2, LAP 3…).
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  for (const f of game.flashes) {
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.restore();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = COLORS.hudPanel;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawHud(ctx, game) {
  ctx.save();
  ctx.textBaseline = 'middle';
  // Lap panel (top-left).
  panel(ctx, 16, 14, 250, 74);
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText('LAP', 30, 30);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillText(`${Math.min(game.lap, TOTAL_LAPS)} / ${TOTAL_LAPS}`, 30, 56);
  // Lap progress bar.
  ctx.fillStyle = 'rgba(244,241,234,0.18)';
  ctx.fillRect(150, 44, 100, 10);
  ctx.fillStyle = COLORS.neonCyan;
  ctx.fillRect(150, 44, 100 * game.lapProgress, 10);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText('TRACK', 150, 30);
  // Time panel (top-centre).
  panel(ctx, 515, 14, 250, 74);
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText('TIME', 640, 30);
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 24px "Trebuchet MS", monospace';
  ctx.fillText(fmtTime(game.raceTime), 640, 56);
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = COLORS.hudDim;
  ctx.fillText(`BEST LAP  ${fmtTime(game.bestLap)}`, 640, 76);
  // Speedometer (bottom-right): arc gauge + digital readout.
  const cx = 1150, cy = 690, r = 62;
  panel(ctx, cx - 92, cy - 84, 184, 158);
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * 2.25);
  ctx.strokeStyle = 'rgba(244,241,234,0.18)';
  ctx.lineWidth = 10;
  ctx.stroke();
  const frac = Math.min(1, game.kmh / 240);
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * frac));
  ctx.strokeStyle = game.offTrack ? COLORS.warn : COLORS.neonCyan;
  ctx.lineWidth = 10;
  ctx.stroke();
  const na = Math.PI * (0.75 + 1.5 * frac);
  ctx.strokeStyle = '#f4f1ea';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(na) * (r - 8), cy + Math.sin(na) * (r - 8));
  ctx.stroke();
  ctx.fillStyle = COLORS.hudText;
  ctx.font = 'bold 30px "Trebuchet MS", monospace';
  ctx.fillText(String(game.kmh), cx, cy + 8);
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText('KM/H', cx, cy + 34);
  // Off-track warning.
  if (game.offTrack && game.phase === PHASE.PLAY && game.go) {
    const blink = Math.sin(game.t * 0.25) > 0;
    ctx.fillStyle = blink ? COLORS.warn : '#ff8a5c';
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ OFF TRACK — BACK ON THE ASPHALT!', 640, 118);
  }
  // Countdown.
  if (game.phase === PHASE.PLAY && !game.go) {
    ctx.fillStyle = game.countdownDigit === 'GO!' ? COLORS.neonYellow : '#f4f1ea';
    ctx.font = 'bold 120px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(244, 114, 182, 0.8)';
    ctx.shadowBlur = 40;
    ctx.fillText(game.countdownDigit, 640, 380);
    ctx.shadowBlur = 0;
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    ctx.fillText('GET READY — 3 LAPS', 640, 470);
  }
  // Pause banner.
  if (game.paused) {
    ctx.fillStyle = 'rgba(6, 10, 30, 0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#f4f1ea';
    ctx.font = 'bold 54px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', 640, 380);
    ctx.fillStyle = COLORS.hudDim;
    ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    ctx.fillText('P to resume', 640, 430);
  }
  ctx.restore();
}

function drawTitle(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 30, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(34, 211, 238, 0.9)';
  ctx.shadowBlur = 34;
  ctx.fillStyle = COLORS.neonCyan;
  ctx.font = 'bold 92px "Trebuchet MS", sans-serif';
  ctx.fillText('NEON', 640, 250);
  ctx.shadowColor = 'rgba(244, 114, 182, 0.9)';
  ctx.fillStyle = COLORS.neonPink;
  ctx.fillText('VELOCITY', 640, 340);
  ctx.shadowBlur = 0;
  ctx.fillStyle = COLORS.neonYellow;
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.fillText('★  A 3-LAP DUSK TIME TRIAL  ★', 640, 392);
  ctx.fillStyle = '#f4f1ea';
  ctx.font = '20px "Trebuchet MS", sans-serif';
  ctx.fillText('W / ↑ accelerate      S / ↓ brake & reverse      A D / ← → steer', 640, 452);
  ctx.fillText('Stay on the neon asphalt — grass kills your speed. Cross the', 640, 486);
  ctx.fillText('chequered line after 3 laps to finish. P pause · M mute', 640, 514);
  if (game.sessionBest !== null) {
    ctx.fillStyle = COLORS.gold;
    ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
    ctx.fillText(`SESSION BEST LAP  ${fmtTime(game.sessionBest)}`, 640, 552);
  }
  // Always visible: the staged title shot must show the call to action
  // (a blinking button is randomly absent when the screenshot is taken).
  ctx.fillStyle = '#0d0b1e';
  ctx.beginPath(); ctx.roundRect(360, 580, 560, 54, 12); ctx.fill();
  ctx.strokeStyle = COLORS.neonCyan; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = COLORS.neonCyan;
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('PRESS ENTER OR CLICK TO RACE', 640, 608);
  ctx.restore();
}

function drawResults(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 10, 30, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(250, 204, 21, 0.9)';
  ctx.shadowBlur = 30;
  ctx.fillStyle = COLORS.neonYellow;
  ctx.font = 'bold 64px "Trebuchet MS", sans-serif';
  ctx.fillText('🏁  RACE COMPLETE', 640, 210);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#f4f1ea';
  ctx.font = 'bold 30px "Trebuchet MS", monospace';
  ctx.fillText(`TOTAL TIME   ${fmtTime(game.raceTime)}`, 640, 290);
  ctx.fillStyle = game.newBest ? COLORS.gold : COLORS.hudDim;
  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  ctx.fillText(`BEST LAP   ${fmtTime(game.bestLap)}${game.newBest ? '   ★ NEW BEST!' : ''}`, 640, 336);
  ctx.fillStyle = '#f4f1ea';
  ctx.font = '20px "Trebuchet MS", monospace';
  game.lapTimes.forEach((lt, i) => {
    ctx.fillText(`LAP ${i + 1}    ${fmtTime(lt)}`, 640, 388 + i * 34);
  });
  // Always visible (see title button above).
  ctx.fillStyle = '#0d0b1e';
  ctx.beginPath(); ctx.roundRect(360, 560, 560, 54, 12); ctx.fill();
  ctx.strokeStyle = COLORS.neonCyan; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = COLORS.neonCyan;
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('PRESS ENTER TO RACE AGAIN', 640, 588);
  ctx.restore();
}

export function drawScene(game) {
  const { ctx } = game;
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawGround(ctx, game);
  drawTrack(ctx);
  drawGrandstands(ctx);
  drawFloodlights(ctx, game);
  drawFx(ctx, game);
  if (game.phase !== PHASE.TITLE) drawCar(ctx, game);
  drawHud(ctx, game);
  if (game.phase === PHASE.TITLE) drawTitle(ctx, game);
  if (game.phase === PHASE.OVER) drawResults(ctx, game);
}
