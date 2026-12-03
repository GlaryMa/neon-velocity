// Synthesised sound effects — no audio files, everything is built with
// WebAudio at run time, so the game stays a handful of static files.
export class Sfx {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.engineOsc = null;
    this.engineGain = null;
  }
  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.2;
      this.master.connect(this.ctx.destination);
      this.engineOsc = this.ctx.createOscillator();
      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.value = 60;
      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0;
      this.engineOsc.connect(this.engineGain);
      this.engineGain.connect(this.master);
      this.engineOsc.start();
    } catch { this.ctx = null; }
  }
  toggleMute() { this.muted = !this.muted; return this.muted; }
  _tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  }
  beep(freq = 660) { this._tone(freq, 0.12, 'square', 0.12); }
  chime() { this._tone(880, 0.15, 'sine', 0.15); this._tone(1318, 0.22, 'sine', 0.12); }
  fanfare() {
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => this._tone(f, 0.25, 'triangle', 0.16), i * 130);
    });
  }
  // Engine hum follows speed; off-track adds a rough edge.
  engine(speed, offTrack) {
    if (!this.ctx || !this.engineOsc || this.muted) {
      if (this.engineGain) this.engineGain.gain.value = 0;
      return;
    }
    const target = Math.abs(speed) < 5 ? 0 : 0.02 + Math.min(0.06, Math.abs(speed) / 430 * 0.06);
    this.engineGain.gain.setTargetAtTime(offTrack ? target * 1.4 : target, this.ctx.currentTime, 0.08);
    const freq = 55 + Math.abs(speed) * 0.35 + (offTrack ? 18 : 0);
    this.engineOsc.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.1);
  }
}
