/* ============================================================
 *  AUDIO — tiny Web Audio synth: SFX + looping forest chiptunes
 * ============================================================ */
const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);

const CALM_ARPS = [
  [57, 64, 69, 72, 76, 72, 69, 64],
  [53, 60, 65, 69, 72, 69, 65, 60],
  [60, 67, 72, 76, 79, 76, 72, 67],
  [55, 62, 67, 71, 74, 71, 67, 62]
];
const CALM_ROOTS = [45, 41, 48, 43];
const NIGHT_MUSIC = {
  night1: {
    bpm: 106, roots: [45, 41, 48, 43], bass: [0, 0, 7, 0, 12, 7, 0, 7],
    melody: [
      [69, -1, 72, 76, -1, 72, 69, -1, 67, 69, 72, -1, 76, 72, 69, -1],
      [65, -1, 69, 72, -1, 69, 65, -1, 64, 65, 69, -1, 72, 69, 65, -1],
      [67, -1, 72, 76, -1, 72, 67, -1, 64, 67, 72, -1, 76, 74, 72, -1],
      [67, -1, 71, 74, -1, 71, 67, -1, 69, 71, 74, -1, 76, 74, 71, 67]
    ],
    kick: [0, 8, 10], snare: [4, 12], hats: [0, 2, 4, 6, 8, 10, 12, 14], energy: 0.82
  },
  night2: {
    bpm: 116, roots: [45, 40, 41, 43], bass: [0, 0, 7, 0, 12, 7, 0, 10],
    melody: [
      [76, -1, 74, 72, -1, 69, 72, -1, 74, 76, 79, -1, 76, 72, 69, -1],
      [76, -1, 74, 71, -1, 67, 71, -1, 72, 74, 76, -1, 74, 71, 67, -1],
      [77, -1, 76, 72, -1, 69, 72, -1, 74, 76, 77, -1, 76, 74, 72, -1],
      [74, -1, 76, 79, -1, 76, 74, -1, 71, 74, 76, -1, 79, 81, 79, 76]
    ],
    kick: [0, 4, 8, 11, 14], snare: [4, 12], hats: [0, 2, 3, 4, 6, 8, 10, 11, 12, 14, 15], energy: 0.92
  },
  night3: {
    bpm: 126, roots: [50, 46, 43, 45], bass: [0, 0, 7, 0, 12, 10, 7, 0],
    melody: [
      [74, -1, 77, 81, -1, 77, 74, -1, 72, 74, 77, -1, 81, 84, 81, 77],
      [74, -1, 77, 82, -1, 77, 74, -1, 72, 74, 77, -1, 82, 81, 77, 74],
      [79, -1, 77, 74, -1, 70, 74, -1, 77, 79, 82, -1, 79, 77, 74, -1],
      [69, -1, 73, 76, -1, 73, 69, -1, 71, 73, 76, -1, 81, 79, 76, 73]
    ],
    kick: [0, 3, 6, 8, 11, 14], snare: [4, 12], hats: [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 14, 15], energy: 1
  }
};

const AudioEngine = {
  ctx: null, master: null, noiseBuf: null, muted: false, hold: false,
  mode: 'off', step: 0, nextTime: 0, ready: false,

  init() {
    if (this.ready) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.86;
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 16;
      comp.ratio.value = 5;
      comp.attack.value = 0.003;
      comp.release.value = 0.2;
      this.master.connect(comp);
      comp.connect(this.ctx.destination);
      const len = Math.floor(this.ctx.sampleRate * 1.0);
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.ready = true;
      return true;
    } catch (e) {
      this.ctx = null; this.master = null; this.ready = false;
      return false;
    }
  },

  ensure() {
    if (!this.ready && !this.init()) return;
    if (this.ctx.state === 'suspended') {
      try { this.ctx.resume().catch(() => {}); } catch (e) { /* no-op */ }
    }
  },

  setMuted(m) {
    this.muted = !!m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.86, this.ctx.currentTime, 0.025);
    }
  },

  tone(o) {
    if (!this.ready || this.ctx.state !== 'running') return;
    const ctx = this.ctx, now = ctx.currentTime;
    const when = Math.max(0, o.when || 0);
    const t0 = now + when;
    const dur = Math.max(0.03, o.dur || 0.1);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = o.type || 'triangle';
    osc.frequency.setValueAtTime(Math.max(20, o.freq), t0);
    if (o.to) {
      if (o.bend === 'lin') osc.frequency.linearRampToValueAtTime(Math.max(20, o.to), t0 + dur);
      else osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t0 + dur);
    }
    const vol = Math.max(0.0002, o.vol || 0.05);
    const attack = Math.min(dur * 0.6, o.attack || 0.005);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.025);
  },

  noise(o) {
    if (!this.ready || this.ctx.state !== 'running') return;
    const ctx = this.ctx, now = ctx.currentTime;
    const t0 = now + Math.max(0, o.when || 0);
    const dur = Math.max(0.03, o.dur || 0.1);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = o.filter || 'highpass';
    flt.frequency.setValueAtTime(o.freq || 1800, t0);
    if (o.freqTo) flt.frequency.exponentialRampToValueAtTime(Math.max(40, o.freqTo), t0 + dur);
    flt.Q.value = o.q || 0.7;
    const gain = ctx.createGain();
    const vol = Math.max(0.0002, o.vol || 0.04);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt);
    flt.connect(gain);
    gain.connect(this.master);
    src.start(t0);
    src.stop(t0 + dur + 0.03);
  },

  /* ---------- one-shot sound effects ---------- */
  sfx(name) {
    if (!this.ready || this.ctx.state !== 'running') return;
    switch (name) {
      case 'click':
        this.tone({ freq: 740, to: 980, dur: 0.065, type: 'triangle', vol: 0.055 });
        break;
      case 'shoot':
        this.tone({ freq: 840 + rand(-50, 70), to: 360, dur: 0.085, type: 'triangle', vol: 0.05 });
        break;
      case 'hit':
        this.tone({ freq: 520, to: 300, dur: 0.04, type: 'square', vol: 0.022 });
        break;
      case 'kill':
        this.tone({ freq: 190, to: 70, dur: 0.16, type: 'triangle', vol: 0.075 });
        this.noise({ dur: 0.11, vol: 0.05, filter: 'highpass', freq: 950, freqTo: 300 });
        break;
      case 'pickup':
        this.tone({ freq: 1175, dur: 0.055, type: 'triangle', vol: 0.036 });
        this.tone({ freq: 1568, dur: 0.085, type: 'triangle', vol: 0.032, when: 0.045 });
        break;
      case 'heal':
        this.tone({ freq: 523, dur: 0.14, type: 'triangle', vol: 0.055 });
        this.tone({ freq: 659, dur: 0.16, type: 'triangle', vol: 0.055, when: 0.09 });
        this.tone({ freq: 784, dur: 0.24, type: 'triangle', vol: 0.055, when: 0.18 });
        break;
      case 'hurt':
        this.tone({ freq: 230, to: 86, dur: 0.25, type: 'sawtooth', vol: 0.085 });
        this.noise({ dur: 0.16, vol: 0.075, filter: 'lowpass', freq: 780, freqTo: 240 });
        break;
      case 'dash':
        this.noise({ dur: 0.16, vol: 0.065, filter: 'bandpass', freq: 650, freqTo: 2400, q: 0.8 });
        this.tone({ freq: 280, to: 780, dur: 0.14, type: 'sine', vol: 0.042 });
        break;
      case 'enemyShoot':
        this.tone({ freq: 380, to: 235, dur: 0.14, type: 'sine', vol: 0.034 });
        break;
      case 'bossShoot':
        this.tone({ freq: 170, to: 92, dur: 0.22, type: 'sawtooth', vol: 0.045 });
        this.noise({ dur: 0.14, vol: 0.03, filter: 'bandpass', freq: 380, freqTo: 180 });
        break;
      case 'bossRoar':
        this.tone({ freq: 96, to: 38, dur: 0.72, type: 'sawtooth', vol: 0.095 });
        this.tone({ freq: 70, to: 32, dur: 0.78, type: 'square', vol: 0.038 });
        this.noise({ dur: 0.6, vol: 0.08, filter: 'lowpass', freq: 520, freqTo: 140 });
        break;
      case 'bossDown':
        this.tone({ freq: 150, to: 32, dur: 0.75, type: 'sawtooth', vol: 0.1 });
        this.noise({ dur: 0.7, vol: 0.11, filter: 'lowpass', freq: 1800, freqTo: 160 });
        break;
      case 'start':
        [57, 64, 69, 72, 76].forEach((n, i) => this.tone({ freq: midiHz(n), dur: 0.34, type: 'triangle', vol: 0.07, when: i * 0.085 }));
        this.noise({ dur: 0.38, vol: 0.04, filter: 'bandpass', freq: 500, freqTo: 2200, q: 0.7 });
        break;
      case 'boon':
        [72, 76, 79, 84].forEach((n, i) => this.tone({ freq: midiHz(n), dur: 0.38, type: 'triangle', vol: 0.068, when: i * 0.075 }));
        this.tone({ freq: midiHz(60), dur: 0.5, type: 'sine', vol: 0.045 });
        break;
      case 'nightClear':
        [72, 76, 79, 84].forEach((n, i) => this.tone({ freq: midiHz(n), dur: 0.5, type: 'triangle', vol: 0.06, when: i * 0.11 }));
        this.tone({ freq: midiHz(48), dur: 0.8, type: 'sine', vol: 0.055 });
        break;
      case 'gameover':
        [76, 72, 69, 65, 60].forEach((n, i) => this.tone({ freq: midiHz(n), dur: 0.46, type: 'triangle', vol: 0.075, when: i * 0.23 }));
        this.tone({ freq: 90, to: 44, dur: 1.1, type: 'sine', vol: 0.085, when: 0.92 });
        break;
      case 'victory':
        [72, 76, 79, 84, 88, 86, 84, 91].forEach((n, i) => {
          this.tone({ freq: midiHz(n), dur: i === 7 ? 0.95 : 0.36, type: 'triangle', vol: 0.078, when: i * 0.135 });
          this.tone({ freq: midiHz(n + 12), dur: 0.2, type: 'square', vol: 0.013, when: i * 0.135 });
        });
        [48, 60, 64, 67].forEach(n => this.tone({ freq: midiHz(n), dur: 1.5, type: 'sine', vol: 0.045, attack: 0.06 }));
        break;
      default: break;
    }
  },

  pauseMusic() { this.hold = true; },
  resumeMusic() {
    this.hold = false;
    if (this.ctx) this.nextTime = this.ctx.currentTime + 0.06;
  },
  setMusic(mode) {
    this.mode = mode;
    this.step = 0;
    this.nextTime = this.ctx ? this.ctx.currentTime + 0.08 : 0;
  },
  stepDuration(mode) {
    if (mode === 'title') return 60 / 72 / 4;
    if (mode === 'boon') return 60 / 82 / 4;
    const cfg = NIGHT_MUSIC[mode];
    return 60 / (cfg ? cfg.bpm : 100) / 4;
  },

  update() {
    if (!this.ready || this.ctx.state !== 'running' || this.hold) return;
    const mode = this.mode;
    const calm = mode === 'title' || mode === 'boon';
    const night = NIGHT_MUSIC[mode];
    if (!calm && !night) return;
    const ctx = this.ctx;
    const dur = this.stepDuration(mode);
    if (this.nextTime < ctx.currentTime - 0.08) this.nextTime = ctx.currentTime + 0.04;
    let guard = 0;
    while (this.nextTime < ctx.currentTime + 0.16 && guard++ < 12) {
      this.scheduleStep(mode, calm, night, this.step, this.nextTime);
      this.step++;
      this.nextTime += dur;
    }
  },

  scheduleStep(mode, calm, night, step, t) {
    const ctx = this.ctx, now = ctx.currentTime;
    const when = Math.max(0, t - now);
    const dur = this.stepDuration(mode);
    const pos = step % 16;
    const bar = Math.floor(step / 16) % 4;
    if (calm) {
      const soft = mode === 'boon' ? 1.06 : 1;
      const arp = CALM_ARPS[bar];
      if (pos % 2 === 0) {
        const note = arp[pos / 2];
        this.tone({ freq: midiHz(note), dur: dur * 2.05, type: 'triangle', vol: 0.05 * soft * (pos % 4 === 0 ? 1 : 0.78), attack: 0.012, when });
        this.tone({ freq: midiHz(note + 12), dur: dur * 1.2, type: 'sine', vol: 0.013 * (pos % 4 === 0 ? 1 : 0.6), attack: 0.01, when });
      }
      if (pos === 0) {
        const root = CALM_ROOTS[bar];
        this.tone({ freq: midiHz(root), dur: dur * 15.6, type: 'sine', vol: 0.062, attack: 0.18, when });
        this.tone({ freq: midiHz(root + 12), dur: dur * 14.8, type: 'triangle', vol: 0.018, attack: 0.3, when });
      }
      if (pos === 6 || pos === 13) {
        const shimmer = arp[(pos + 2) % 8] + 24;
        this.tone({ freq: midiHz(shimmer), dur: dur * 3.2, type: 'sine', vol: 0.012, attack: 0.012, when });
      }
    } else if (night) {
      const energy = night.energy;
      const root = night.roots[bar];
      if (pos % 2 === 0) {
        const off = night.bass[pos / 2];
        const note = root + off;
        this.tone({ freq: midiHz(note), dur: 0.19, type: 'triangle', vol: 0.085 * energy, attack: 0.008, when });
        this.tone({ freq: midiHz(note + 12), dur: 0.11, type: 'square', vol: 0.014 * energy, attack: 0.008, when });
      }
      const mel = night.melody[bar][pos];
      if (mel >= 0) {
        this.tone({ freq: midiHz(mel), dur: 0.22, type: 'triangle', vol: 0.06, attack: 0.006, when });
        this.tone({ freq: midiHz(mel + 12), dur: 0.085, type: 'square', vol: 0.012, attack: 0.005, when });
      }
      if (pos === 0) {
        this.tone({ freq: midiHz(root + 24), dur: dur * 15.2, type: 'sine', vol: 0.018, attack: 0.2, when });
        this.tone({ freq: midiHz(root + 31), dur: dur * 14.4, type: 'sine', vol: 0.012, attack: 0.25, when });
      }
      if (night.kick.includes(pos)) {
        this.tone({ freq: 128, to: 43, dur: 0.15, type: 'sine', vol: 0.125 * energy, when });
      }
      if (night.snare.includes(pos)) {
        this.noise({ dur: 0.095, vol: 0.04 * energy, filter: 'bandpass', freq: 1700, q: 0.9, when });
        this.tone({ freq: 170, to: 100, dur: 0.08, type: 'triangle', vol: 0.04 * energy, when });
      }
      if (night.hats.includes(pos)) {
        this.noise({ dur: pos % 4 === 2 ? 0.032 : 0.022, vol: (pos % 4 === 2 ? 0.017 : 0.011) * energy, filter: 'highpass', freq: 6800, when });
      }
    }
  }
};
