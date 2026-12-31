/**
 * Peaceful, dreamy romantic background soundtrack:
 * - Plays custom MP3 if STORY_CONFIG.musicUrl is provided
 * - Otherwise synthesizes a lush warm ambient piano + soft echo reverb music-box loop
 */
export class AudioEngine {
  constructor(customUrl = '') {
    this.customUrl = customUrl;
    this.enabled = false;
    this.ctx = null;
    this.master = null;
    this.reverbBus = null;
    this.timer = null;
    this.step = 0;
    this.audioEl = null;
  }

  async toggle() {
    if (this.enabled) {
      this.stop();
      return false;
    }
    await this.start();
    return true;
  }

  async start() {
    if (this.enabled && this.audioEl && !this.audioEl.paused) return;
    if (this.enabled && this.ctx && this.ctx.state === 'running') return;

    this.enabled = true;
    if (this.customUrl) {
      try {
        if (!this.audioEl) {
          this.audioEl = new Audio(this.customUrl);
          this.audioEl.loop = true;
          this.audioEl.volume = 0.42;
        }
        await this.audioEl.play();
        return;
      } catch {
        // Fallback to peaceful built-in synth
      }
    }

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.0001;

      // Gentle lowpass filter for warm intimate lullaby tone
      const warmthFilter = this.ctx.createBiquadFilter();
      warmthFilter.type = 'lowpass';
      warmthFilter.frequency.value = 2100;
      warmthFilter.Q.value = 0.6;

      // Dreamy stereo-ish soft feedback echo acting like warm hall reverb
      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.44;
      const fb = this.ctx.createGain();
      fb.gain.value = 0.34;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 1400;

      this.reverbBus = this.ctx.createGain();
      this.reverbBus.gain.value = 0.48;

      this.master.connect(warmthFilter);
      warmthFilter.connect(this.ctx.destination);

      this.reverbBus.connect(delay);
      delay.connect(delayFilter);
      delayFilter.connect(fb);
      fb.connect(delay);
      delayFilter.connect(this.master);
    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.linearRampToValueAtTime(0.24, now + 1.8);

    if (!this.timer) {
      this.scheduleBar();
      this.timer = setInterval(() => this.scheduleBar(), 3600);
    }
  }

  stop() {
    this.enabled = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.master && this.ctx) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.linearRampToValueAtTime(0.0001, now + 0.55);
    }
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  playWarmKey(freq, startTime, duration, vol = 0.14) {
    const osc = this.ctx.createOscillator();
    const oscHarm = this.ctx.createOscillator();
    const g = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    oscHarm.type = 'triangle';
    oscHarm.frequency.setValueAtTime(freq * 2, startTime);

    const harmGain = this.ctx.createGain();
    harmGain.gain.value = 0.16;

    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(vol, startTime + 0.045);
    g.gain.exponentialRampToValueAtTime(0.0006, startTime + duration);

    osc.connect(g);
    oscHarm.connect(harmGain);
    harmGain.connect(g);
    g.connect(this.master);
    g.connect(this.reverbBus);

    osc.start(startTime);
    oscHarm.start(startTime);
    osc.stop(startTime + duration + 0.1);
    oscHarm.stop(startTime + duration + 0.1);
  }

  playPadChord(freqs, startTime, duration) {
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * 0.5, startTime);
      // subtle warm shimmer detune
      osc.detune.value = idx % 2 === 0 ? -4 : 4;

      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(0.068 / (idx * 0.25 + 1), startTime + 1.1);
      g.gain.exponentialRampToValueAtTime(0.0005, startTime + duration);

      osc.connect(g);
      g.connect(this.master);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.15);
    });
  }

  scheduleBar() {
    if (!this.enabled || !this.ctx || !this.master) return;
    // Tender peaceful progression: Cmaj9 -> Am9 -> Fmaj7 -> G6sus4
    const chords = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 392.0],
    ];
    const arpeggios = [
      [392.0, 493.88, 523.25, 659.25, 587.33],
      [392.0, 493.88, 523.25, 440.0, 392.0],
      [329.63, 440.0, 523.25, 659.25, 523.25],
      [392.0, 493.88, 587.33, 493.88, 440.0],
    ];

    const i = this.step % chords.length;
    const now = this.ctx.currentTime;

    this.playPadChord(chords[i], now, 4.2);

    arpeggios[i].forEach((freq, n) => {
      const t = now + n * 0.68;
      this.playWarmKey(freq, t, 2.15, n === 3 ? 0.11 : 0.088);
    });

    this.step++;
  }

  dispose() {
    this.stop();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
