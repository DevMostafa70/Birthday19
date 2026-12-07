import '@fontsource-variable/alexandria';
import '@fontsource-variable/playfair-display';
import '@fontsource-variable/playfair-display/wght-italic.css';
import './style.css';
import { copy, gifts, PASSWORD } from './content.js';
import { asset, freshState, loadState, persist, WISH_LIMIT } from './state.js';
import { AudioManager } from './audio.js';
import { Microphone } from './microphone.js';
import { Motion } from './motion.js';
import { icon } from './art.js';
import { button, mapDialog, sceneMarkup } from './scenes.js';

const app = document.querySelector('#app');
const audio = new AudioManager();
const motion = new Motion();
const mic = new Microphone();
const dialog = document.createElement('dialog');
dialog.className = 'overlay-dialog';
dialog.setAttribute('aria-labelledby', 'map-title');
document.body.append(dialog);

let state = loadState();
let editingWish = false;
let busy = false;
let dialogOpener = null;
let initialMap = false;
const seen = new Set();
const allCandles = [0, 1, 2, 3, 4];
const completion = { 4: 1, 5: 2, 6: 3, 7: 4, 9: 5 };

audio.muted = state.muted;
audio.paused = state.paused;

function updateAudio() {
  const scene = app.querySelector('.scene');
  if (!scene) return;
  scene.classList.toggle('audio-playing', audio.playing);
  const status = app.querySelector('#audio-status');
  if (status) {
    const message = audio.status;
    const retry = message === 'اضغطي لتشغيل الصوت';
    if (status.dataset.message !== message) {
      status.dataset.message = message;
      if (retry) status.innerHTML = button('audio-retry', message, 'text');
      else status.textContent = message;
    }
  }
}

audio.onChange = updateAudio;

function closeDialog() {
  if (!dialog.open) return;
  dialog.close();
  dialogOpener?.focus({ preventScroll: true });
  dialogOpener = null;
  initialMap = false;
}

function openDialog(content, kind, titleId) {
  dialogOpener = document.activeElement;
  dialog.className = `overlay-dialog ${kind}`;
  dialog.setAttribute('aria-labelledby', titleId);
  dialog.innerHTML = content;
  dialog.showModal();
}

function resizeCanvas() {
  const canvas = app.querySelector('canvas.fx');
  if (!canvas) return;
  canvas.width = Math.min(innerWidth, 1280);
  canvas.height = Math.min(innerHeight, 900);
}

function preloadNextGift() {
  const gift = gifts[state.scene];
  if (!gift || !state.found.includes(state.scene) || state.opened.includes(state.scene)) return;
  const url = asset('images', gift.file);
  if (url) new Image().src = url;
}

function render({ focus = true, enter = true } = {}) {
  motion.clear();
  app.innerHTML = sceneMarkup(state, audio, editingWish);
  const scene = app.querySelector('.scene');
  document.documentElement.dataset.dark = String(scene.classList.contains('theme-dark'));
  if (editingWish && state.scene === 11) app.querySelector('#wish-input').value = state.wish;
  const media = app.querySelector('.reveal-photo img');
  if (media) media.addEventListener('error', () => media.closest('figure')?.remove(), { once: true });
  resizeCanvas();
  if (enter) motion.enter(scene);
  if (focus) {
    window.scrollTo(0, 0);
    const target = editingWish ? app.querySelector('#wish-input') : app.querySelector('#scene-title');
    target?.focus({ preventScroll: true });
  }
  if (state.scene === 8) motion.after(1750, () => {
    const reveal = scene.querySelector('#suspense-reveal');
    reveal.hidden = false;
    audio.effect('suspense');
    motion.enter(reveal);
  });
  if (state.scene === 10) animateReport(scene);
  updateAudio();
  preloadNextGift();
}

function animateReport(scene) {
  motion.play(scene.querySelectorAll('.chart-bar'), { scaleY: [0.05, 1], duration: 810, ease: 'out(3)' });
  for (const element of scene.querySelectorAll('[data-value]')) {
    const match = element.dataset.value.match(/^(\d+)(.*)$/);
    if (motion.reduced || !match || Number(match[1]) === 0) continue;
    const value = { count: 0 };
    motion.play(value, {
      count: Number(match[1]), duration: 760, ease: 'out(3)',
      onUpdate: () => { element.textContent = `${Math.round(value.count)}${match[2]}`; },
    });
  }
}

function persistScene() {
  persist(state);
  if (history.state?.aroti !== state.scene) history.pushState({ aroti: state.scene }, '');
}

function enterAudio(scene, options) {
  // The first birthday cue must start in the password submit gesture.
  if (scene === 2 && audio.scene === 2 && !options?.restart) return;
  audio.setScene(scene, options);
}

function go(scene, { unlock = false, fromHistory = false } = {}) {
  if (!state.authenticated || !Number.isInteger(scene) || scene < 2 || scene > 14) return;
  if (scene > state.unlocked && (!unlock || scene !== state.unlocked + 1)) return;
  if (scene === state.scene) { closeDialog(); return; }
  closeDialog();
  mic.stop();
  editingWish = false;
  state.scene = scene;
  state.unlocked = Math.max(scene, state.unlocked);
  if (scene === 14) state.finished = true;
  if (fromHistory) persist(state);
  else persistScene();
  enterAudio(scene);
  render();
  if (scene === 2 && !seen.has(scene)) motion.after(300, () => motion.celebrate(app));
  seen.add(scene);
}

function sequence(className, duration, finish) {
  if (busy) return;
  busy = true;
  const scene = app.querySelector('.scene');
  scene.classList.add('cinematic', className);
  for (const target of scene.querySelectorAll('button, input, textarea')) target.disabled = true;
  motion.after(duration, () => {
    busy = false;
    finish();
  });
}

function next() {
  if (gifts[state.scene] && !state.opened.includes(state.scene)) return;
  if (state.scene === 11 && !state.wish) return;
  if (state.scene === 12 && state.candles.length !== 5) return;
  if (state.scene === 13 && !state.letter) return;
  state.completed = Math.max(state.completed, completion[state.scene] ?? 0);
  go(state.scene + 1, { unlock: true });
}

function submitPassword(form) {
  const input = form.querySelector('input');
  const error = form.querySelector('#gate-error');
  const normalized = input.value.replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) & 15));
  if (normalized !== PASSWORD) {
    error.hidden = false;
    error.textContent = copy.gate.error;
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    input.select();
    motion.play(form.querySelector('.password-wrap'), { x: [0, -6, 6, -3, 0], duration: 310 });
    return;
  }
  state.authenticated = true;
  state.unlocked = 2;
  // Save the destination before playing the transition so refresh resumes there.
  persist({ ...state, scene: 2 });
  audio.setScene(2);
  audio.effect('unlock');
  sequence('gate-opening', 850, () => go(2));
}

function saveWish(form) {
  const input = form.querySelector('textarea');
  const error = form.querySelector('#wish-error');
  const wish = input.value.trim().slice(0, WISH_LIMIT);
  if (!wish) {
    error.hidden = false;
    error.textContent = copy.wish.error;
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    return;
  }
  state.wish = wish;
  const saved = persist(state);
  audio.effect('seal');
  sequence('wish-folding', 560, () => {
    editingWish = false;
    render();
    if (!saved) showNotice('تم حفظ الأمنية خلال هالجلسة. التخزين المحلي مش متاح.');
  });
}

function showNotice(message) {
  const status = app.querySelector('#audio-status');
  if (status) status.textContent = message;
}

function extinguish(ids) {
  const changed = ids.filter((id) => allCandles.includes(id) && !state.candles.includes(id));
  if (!changed.length) return;
  state.candles.push(...changed);
  const done = state.candles.length === 5;
  if (done) state.completed = 6;
  persist(state);
  audio.effect('candle');
  for (const id of changed) {
    const candle = app.querySelector(`[data-candle="${id}"]`);
    candle.classList.add('out', 'just-out');
    candle.disabled = true;
  }
  if (done) {
    mic.stop();
    sequence('candles-out', 670, () => {
      audio.setScene(12, { restart: true, immediate: true });
      audio.effect('celebration');
      render();
      motion.celebrate(app, true);
    });
  } else {
    const remaining = 5 - state.candles.length;
    app.querySelector('#mic-status').textContent = `الشموع المضيئة ${remaining} من 5`;
    app.querySelector('.candle:not(:disabled)')?.focus({ preventScroll: true });
  }
}

function microphone(target) {
  if (mic.session) {
    mic.stop();
    app.querySelector('#mic-status').textContent = 'تم إيقاف الميكروفون.';
    return;
  }
  const status = app.querySelector('#mic-status');
  audio.ducked = true;
  audio.sync();
  target.setAttribute('aria-pressed', 'true');
  target.textContent = 'إيقاف الميكروفون';
  void mic.start({
    status: (message) => { status.textContent = message; },
    blow: () => {
      app.querySelector('.cake-art').classList.add('gust');
      motion.after(220, () => extinguish(allCandles));
    },
    stopped: () => {
      target.setAttribute('aria-pressed', 'false');
      target.textContent = copy.cake.mic;
      audio.ducked = false;
      audio.sync();
    },
  });
}

function toggleAudio(target, field) {
  state[field] = !state[field];
  audio[field] = state[field];
  audio.sync({ retry: true });
  persist(state);
  const control = field === 'muted'
    ? (state.muted ? ['mute', 'تشغيل الصوت'] : ['sound', 'كتم الصوت'])
    : (state.paused ? ['play', 'استئناف الموسيقى'] : ['pause', 'إيقاف الموسيقى مؤقتاً']);
  target.innerHTML = icon(control[0]);
  target.setAttribute('aria-label', control[1]);
  target.setAttribute('aria-pressed', String(state[field]));
}

function reset() {
  closeDialog();
  mic.stop();
  audio.stop();
  state = freshState(state);
  editingWish = false;
  seen.clear();
  persist(state);
  history.replaceState({ aroti: 1 }, '');
  render();
}

const actions = {
  next,
  'intro-map': () => { initialMap = true; openDialog(mapDialog(state, true), 'map-dialog', 'map-title'); },
  map: () => openDialog(mapDialog(state), 'map-dialog', 'map-title'),
  'close-map': closeDialog,
  station: (target) => go(Number(target.dataset.scene), { unlock: initialMap }),
  mute: (target) => toggleAudio(target, 'muted'),
  pause: (target) => toggleAudio(target, 'paused'),
  'audio-retry': () => audio.sync({ retry: true }),
  found: () => {
    if (!state.found.includes(state.scene)) state.found.push(state.scene);
    persist(state);
    render();
    app.querySelector('[data-action="unwrap"]').focus({ preventScroll: true });
  },
  unwrap: () => {
    if (!state.found.includes(state.scene) || state.opened.includes(state.scene)) return;
    state.opened.push(state.scene);
    persist(state);
    audio.effect('ribbon');
    sequence('unwrapping', 880, () => { render(); audio.effect('reveal'); motion.celebrate(app); });
  },
  'edit-wish': () => { editingWish = true; render(); },
  'cancel-wish': () => { editingWish = false; render(); },
  'delete-wish': () => openDialog(`<h2 id="confirm-title">بدك تحذفي الأمنية؟</h2><div class="actions">${button('confirm-delete', 'احذفيها')}${button('close-map', 'رجوع', 'secondary')}</div>`, 'confirm-dialog', 'confirm-title'),
  'confirm-delete': () => { closeDialog(); state.wish = ''; editingWish = false; persist(state); render(); },
  mic: microphone,
  touch: () => {
    mic.stop();
    app.querySelector('#mic-status').textContent = 'المسي أي شمعة مضيئة لتطفيها.';
    app.querySelector('.candle:not(:disabled)')?.focus();
  },
  candle: (target) => extinguish([Number(target.dataset.candle)]),
  'all-candles': () => extinguish(allCandles),
  relight: () => { state.candles = []; persist(state); render(); },
  'open-letter': () => {
    state.letter = true;
    persist(state);
    audio.effect('ribbon');
    sequence('letter-opening', 960, () => render());
  },
  'replay-dialog': () => openDialog(`<h2 id="confirm-title">${copy.ending.confirm}</h2><p>${copy.ending.keep}</p><div class="actions">${button('replay', 'نرجع للبداية ♡')}${button('close-map', 'ضليني هون', 'secondary')}</div>`, 'confirm-dialog', 'confirm-title'),
  replay: reset,
};

document.addEventListener('click', (event) => {
  const target = event.target.closest?.('[data-action]');
  if (target && !target.disabled && !busy) actions[target.dataset.action]?.(target);
});

app.addEventListener('submit', (event) => {
  event.preventDefault();
  if (busy) return;
  if (event.target.id === 'gate-form') submitPassword(event.target);
  if (event.target.id === 'wish-form') saveWish(event.target);
});

dialog.addEventListener('cancel', (event) => { event.preventDefault(); closeDialog(); });
dialog.addEventListener('click', (event) => { if (event.target === dialog) closeDialog(); });
window.addEventListener('resize', resizeCanvas);
window.addEventListener('popstate', (event) => {
  if (busy) return;
  const scene = event.state?.aroti;
  if (state.authenticated && scene >= 2 && scene <= state.unlocked) go(scene, { fromHistory: true });
  else if (state.authenticated) history.replaceState({ aroti: state.scene }, '');
});
document.addEventListener('visibilitychange', () => {
  document.documentElement.dataset.hidden = String(document.hidden);
  if (document.hidden) mic.stop();
  audio.sync();
  motion.setHidden(document.hidden);
});
window.addEventListener('pagehide', () => { mic.stop(); audio.stop(); motion.setHidden(true); });
window.addEventListener('pageshow', (event) => {
  if (!event.persisted) return;
  audio.setScene(state.scene);
  motion.setHidden(false);
});

history.replaceState({ aroti: state.scene }, '');
render({ focus: state.scene !== 1 });
if (state.authenticated) enterAudio(state.scene);
else app.addEventListener('focusin', (event) => {
  if (state.scene === 1 && !state.authenticated && event.target.closest('#gate-form')) audio.setScene(1);
});
