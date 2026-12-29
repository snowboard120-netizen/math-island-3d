  // =========================================================================
  // 2. SOUND FX
  // =========================================================================
  // Modal synthesis adapted from HKUDS/Game-Anything (harbor-bells, MIT License)
  const BELL_BRONZE = [[1,.66,1],[2.01,.32,.64],[2.73,.19,.28],[4.13,.13,.16],[6.25,.06,.07]];
  const BELL_HORN = [[1,.76,1],[1.006,.28,1],[2,.2,.85],[3,.13,.72],[4,.065,.46]];
  const BELL_SCORES = {
    dock: [[0,587,.44],[.13,880,.72]],
    risk: [[0,233,.21],[.24,220,.28],[.52,196,.58]],
    lost: [[0,147,.91],[.4,110,1.16]],
    select: [[0,523,.16]]
  };

  class SoundFX {
    constructor() { this.enabled = true; this.ctx = null; this.bellVoices = new Set(); }
    init() { if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) this.ctx = new AC(); } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); }
    bell(event, pan = 0) {
      if (!this.enabled || !Object.prototype.hasOwnProperty.call(BELL_SCORES, event)) return;
      this.init(); if (!this.ctx) return;
      const t = this.ctx.currentTime + 0.005;
      if (this.bellVoices.size >= 4) {
        const oldest = this.bellVoices.values().next().value;
        oldest.gain.setTargetAtTime(0, t, 0.008);
        this.bellVoices.delete(oldest);
      }
      const voice = this.ctx.createGain();
      let tailNode = voice;
      if (typeof this.ctx.createStereoPanner === 'function') {
        const panner = this.ctx.createStereoPanner();
        panner.pan.value = Math.max(-1, Math.min(1, pan));
        voice.connect(panner).connect(this.ctx.destination);
        tailNode = panner;
      } else {
        voice.connect(this.ctx.destination);
      }
      this.bellVoices.add(voice);
      let live = 0;
      const metal = event === 'dock' || event === 'select';
      const partials = metal ? BELL_BRONZE : BELL_HORN;
      for (const [offset, pitch, duration] of BELL_SCORES[event]) {
        for (const [ratio, level, tail] of partials) {
          const osc = this.ctx.createOscillator(), amp = this.ctx.createGain();
          const start = t + offset, peak = start + (metal ? 0.004 : 0.043), end = peak + duration * tail;
          osc.frequency.setValueAtTime(pitch * ratio * (metal ? 1 : 0.96), start);
          osc.frequency.linearRampToValueAtTime(pitch * ratio, peak);
          amp.gain.setValueAtTime(0, start);
          amp.gain.linearRampToValueAtTime(0.14 * level, peak);
          amp.gain.exponentialRampToValueAtTime(0.00001, end);
          osc.connect(amp).connect(voice);
          live++;
          osc.onended = () => {
            osc.disconnect(); amp.disconnect();
            if (!--live) { this.bellVoices.delete(voice); voice.disconnect(); if (tailNode !== voice) tailNode.disconnect(); }
          };
          osc.start(start); osc.stop(end + 0.01);
        }
      }
    }
    tone(freq, dur=0.14, type='sine', vol=0.13, slideTo=null, delay=0) {
      if (!this.enabled) return; this.init(); if (!this.ctx) return;
      const t=this.ctx.currentTime+delay, osc=this.ctx.createOscillator(), g=this.ctx.createGain();
      osc.type=type; osc.frequency.setValueAtTime(freq,t); if(slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
      g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol,t+0.015); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
      osc.connect(g); g.connect(this.ctx.destination); osc.start(t); osc.stop(t+dur+0.02);
    }
    select() { this.bell('select', 0); }
    jump() { this.tone(280,0.15,'triangle',0.14,540); }
    boost() { this.tone(320,0.28,'sine',0.15,960); this.tone(540,0.24,'triangle',0.12,1280,0.06); }
    coin() { this.tone(880,0.08,'sine',0.12); this.tone(1320,0.15,'sine',0.12,null,0.07); }
    cast() { this.tone(420,0.2,'triangle',0.13,980); }
    hit() { this.tone(190,0.22,'sawtooth',0.12,65); this.bell('dock', 0.15); }
    wrong() { this.bell('risk', -0.2); }
    updraft() { this.tone(300,0.32,'sine',0.12,740); }
    unlock() { this.bell('dock', 0); [523,659,784,1046].forEach((f,i)=>this.tone(f,0.22,'triangle',0.08,null,i*0.07)); }
    victory() { this.bell('dock', -0.25); setTimeout(()=>this.bell('dock', 0.25), 180); [523,659,784,1046,988,1046,1318].forEach((f,i)=>this.tone(f,0.24,'triangle',0.1,null,i*0.09)); }
    talk(pitchBase = 600) {
      const jitter = 0.94 + Math.random() * 0.14;
      const p = pitchBase * jitter;
      this.tone(p, 0.065, 'sine', 0.075, p * 1.12);
    }
    dice() {
      [420, 560, 490, 680, 880].forEach((f, i) => {
        this.tone(f, 0.055, i === 4 ? 'triangle' : 'square', i === 4 ? 0.1 : 0.045, i === 4 ? 1120 : null, i * 0.045);
      });
    }
    crystal() {
      this.tone(1046, 0.26, 'sine', 0.09, 1318, 0);
      this.tone(1568, 0.34, 'sine', 0.07, 1760, 0.06);
      this.tone(2093, 0.42, 'triangle', 0.045, null, 0.12);
    }
    gear() {
      this.tone(140, 0.09, 'sawtooth', 0.09, 88, 0);
      this.tone(260, 0.06, 'square', 0.04, 180, 0.055);
    }
    portal() {
      this.tone(240, 0.45, 'sine', 0.1, 960, 0);
      this.tone(360, 0.42, 'triangle', 0.08, 1240, 0.08);
      this.tone(520, 0.38, 'sine', 0.06, 1560, 0.16);
    }
    bossIntro() {
      this.bell('lost', -0.25);
      setTimeout(() => this.bell('risk', 0.25), 140);
      this.tone(110, 0.55, 'sawtooth', 0.09, 98, 0);
      this.tone(165, 0.5, 'triangle', 0.07, 147, 0.12);
    }
  }
  const sfx = new SoundFX();

