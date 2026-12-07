import { asset } from './state.js';

// Scenes that share one array reference keep the same track playing across them.
const birthday = [['birthday.mp3', 0.64]];
const suspense = [['suspense.mp3', 0.22]];
const emotional = [['emotional.mp3', 0.28]];
const tracks = {
  1: [['mystery.mp3', 0.28]], 2: birthday, 3: [['adventure.mp3', 0.26]],
  4: [['rain.mp3', 0.24], ['winter-piano.mp3', 0.34]],
  5: suspense, 6: suspense, 7: suspense,
  9: [['playful.mp3', 0.25]], 10: [['success.mp3', 0.25]], 11: [['dreamy.mp3', 0.24]],
  12: birthday, 13: emotional, 14: emotional,
};

export class AudioManager {
  active = [];
  fading = new Map();
  scene = 0;
  muted = false;
  paused = false;
  ducked = false;
  context = null;
  onChange = () => {};

  get playing() { return this.active.some(({ audio }) => !audio.paused && !audio.ended && !audio.muted); }
  get status() {
    if (this.muted || this.paused || this.playing) return '';
    if ([2, 12].includes(this.scene) && (!this.active.length || this.active.every((item) => item.failed))) return 'أغنية عيد الميلاد مش متوفرة حالياً.';
    if (this.active.some((item) => item.blocked)) return 'اضغطي لتشغيل الصوت';
    return '';
  }

  setScene(scene, { restart = false, immediate = false } = {}) {
    if (this.scene === scene && !restart) return;
    const next = tracks[scene] ?? [];
    if (!restart && next.length && tracks[this.scene] === next) {
      this.scene = scene;
      return;
    }
    this.scene = scene;
    this.ducked = false;
    for (const item of this.active) {
      item.listeners.abort();
      if (immediate || item.audio.paused || this.muted) this.release(item.audio);
      else this.fade(item.audio);
    }
    this.active = [];
    for (const [file, volume] of next) {
      const url = asset('audio', file);
      if (!url) continue;
      const audio = new Audio(url);
      const listeners = new AbortController();
      const item = { audio, volume, listeners, blocked: false, failed: false };
      audio.loop = file !== 'birthday.mp3';
      audio.preload = 'none';
      for (const event of ['playing', 'pause', 'ended']) audio.addEventListener(event, () => this.onChange(), { signal: listeners.signal });
      audio.addEventListener('error', () => {
        item.failed = true;
        this.onChange();
      }, { signal: listeners.signal });
      this.active.push(item);
    }
    this.sync();
  }

  fade(audio) {
    const start = performance.now();
    const volume = audio.volume;
    const frame = (now) => {
      const remaining = Math.max(0, 1 - (now - start) / 280);
      audio.volume = volume * remaining;
      if (remaining > 0) this.fading.set(audio, requestAnimationFrame(frame));
      else this.release(audio);
    };
    this.fading.set(audio, requestAnimationFrame(frame));
  }

  release(audio) {
    cancelAnimationFrame(this.fading.get(audio));
    this.fading.delete(audio);
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  }

  sync({ retry = false } = {}) {
    if (this.muted || this.paused || document.hidden) {
      for (const audio of this.fading.keys()) this.release(audio);
    }
    for (const item of this.active) {
      const { audio, volume } = item;
      audio.muted = this.muted;
      audio.volume = volume * (this.ducked ? 0.12 : 1);
      if (this.paused || this.muted || document.hidden) audio.pause();
      else if (!item.failed && (!audio.ended || retry)) {
        item.blocked = false;
        audio.play()?.catch((error) => {
          if (item.listeners.signal.aborted || error.name === 'AbortError') return;
          item.blocked = error.name === 'NotAllowedError';
          item.failed = !item.blocked;
          this.onChange();
        });
      }
    }
    this.onChange();
  }

  effect(name) {
    if (this.muted || this.paused || document.hidden) return;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    try {
      const ctx = this.context ??= new Context();
      void ctx.resume().catch(() => {});
      const melodies = { unlock: [392, 523, 659], ribbon: [349, 440], reveal: [523, 659, 784], suspense: [185, 155], seal: [392, 587], candle: [214], celebration: [523, 659, 784, 1047] };
      (melodies[name] ?? []).forEach((frequency, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = ctx.currentTime + i * 0.087;
        osc.type = 'sine';
        osc.frequency.value = frequency;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.05, start + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.29);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.3);
        osc.onended = () => { osc.disconnect(); gain.disconnect(); };
      });
    } catch { /* Effects are optional. */ }
  }

  stop() {
    this.setScene(0, { restart: true, immediate: true });
    for (const audio of this.fading.keys()) this.release(audio);
    if (this.context) void this.context.close().catch(() => {});
    this.context = null;
  }
}
