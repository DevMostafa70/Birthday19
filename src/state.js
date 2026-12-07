import { gifts } from './content.js';

export const STORAGE_KEY = 'aroti.chapter19';
export const WISH_LIMIT = 1200;
const version = 1;
const giftScenes = Object.keys(gifts).map(Number);

export function freshState(preferences = {}) {
  return {
    version, authenticated: false, scene: 1, unlocked: 1,
    completed: 0, found: [], opened: [], candles: [], letter: false, finished: false,
    wish: preferences.wish ?? '', muted: preferences.muted ?? false, paused: preferences.paused ?? false,
  };
}

function integer(value, min, max, fallback) {
  return Number.isInteger(value) && value >= min && value <= max ? value : fallback;
}

function integerList(value, allowed) {
  return Array.isArray(value) ? [...new Set(value.filter((item) => allowed.includes(item)))] : [];
}

export function loadState() {
  try {
    const source = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (source?.version !== version) return freshState();
    const preferences = {
      wish: typeof source.wish === 'string' ? source.wish.trim().slice(0, WISH_LIMIT) : '',
      muted: source.muted === true, paused: source.paused === true,
    };
    const state = freshState(preferences);
    if (source.authenticated !== true) return state;
    state.authenticated = true;
    state.unlocked = integer(source.unlocked, 2, 14, 2);
    state.scene = integer(source.scene, 2, state.unlocked, state.unlocked);
    const completedAt = [5, 6, 7, 8, 10, 13];
    state.completed = Math.max(completedAt.filter((scene) => scene <= state.unlocked).length,
      state.unlocked >= 12 && source.completed === 6 ? 6 : 0);
    state.found = integerList(source.found, giftScenes.filter((scene) => scene <= state.unlocked));
    state.opened = integerList(source.opened, state.found);
    for (const scene of giftScenes.filter((id) => id < state.unlocked)) {
      if (!state.found.includes(scene)) state.found.push(scene);
      if (!state.opened.includes(scene)) state.opened.push(scene);
    }
    if (state.unlocked >= 12) state.candles = integerList(source.candles, [0, 1, 2, 3, 4]);
    if (state.candles.length === 5) state.completed = 6;
    state.letter = state.unlocked >= 13 && (source.letter === true || state.unlocked === 14);
    state.finished = state.unlocked === 14;
    return state;
  } catch {
    return freshState();
  }
}

export function persist(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
export function asset(folder, file) {
  if (folder === 'audio') {
    return `${import.meta.env.BASE_URL}assets/audio/${file}`;
  }

  return __LOCAL_ASSETS__[folder]?.includes(file)
    ? `${import.meta.env.BASE_URL}assets/${folder}/${file}`
    : '';
}
