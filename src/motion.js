import { animate, stagger } from 'animejs';
import confetti from 'canvas-confetti';

const media = matchMedia('(prefers-reduced-motion: reduce)');

export class Motion {
  animations = new Set();
  timers = new Set();
  confetti = null;

  get reduced() { return media.matches; }

  play(targets, parameters) {
    if (this.reduced || !targets || targets.length === 0) return;
    const animation = animate(targets, parameters);
    this.animations.add(animation);
    return animation;
  }

  enter(root) {
    this.play(root.querySelectorAll('[data-enter]'), {
      opacity: [0, 1], y: [14, 0], delay: stagger(65), duration: 680, ease: 'out(3)',
    });
  }

  after(time, action) {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      action();
    }, this.reduced ? 0 : time);
    this.timers.add(timer);
  }

  celebrate(root, fireworks = false) {
    if (this.reduced || document.hidden) return;
    const canvas = root.querySelector('.fx');
    if (!canvas) return;
    this.confetti ??= confetti.create(canvas, { resize: false, useWorker: false, disableForReducedMotion: true });
    const colors = ['#eac4d2', '#f9f4ee', '#c5a46d', '#b45170', '#651b32'];
    const burst = (x, y, particleCount) => this.confetti?.({ particleCount, origin: { x, y }, colors, spread: 88, ticks: 115, scalar: 0.77 });
    burst(0.5, 0.48, fireworks ? 62 : 34);
    if (fireworks) {
      this.after(420, () => burst(0.22, 0.32, 35));
      this.after(760, () => burst(0.78, 0.32, 35));
    }
  }

  clear() {
    for (const animation of this.animations) animation.revert();
    for (const timer of this.timers) clearTimeout(timer);
    this.animations.clear();
    this.timers.clear();
    this.confetti?.reset();
    this.confetti = null;
  }

  setHidden(hidden) {
    if (hidden) this.confetti?.reset();
    for (const animation of this.animations) {
      if (animation.completed) continue;
      if (hidden) animation.pause();
      else animation.resume();
    }
  }
}
