import { copy, gifts, stations } from './content.js';
import { asset, WISH_LIMIT } from './state.js';
import { bow, cakeArt, dust, envelope, giftArt, houseArt, icon, largeHeart, winterArt } from './art.js';

export const button = (action, label, style = 'primary', extra = '') => `<button type="button" class="btn btn-${style}" data-action="${action}" ${extra}>${label}</button>`;
const heading = (text, english = false) => `<h1 id="scene-title" tabindex="-1" data-enter ${english ? 'lang="en" dir="ltr" class="english title-en"' : ''}>${text}</h1>`;
const caption = (text) => `<p class="eyebrow" lang="en" dir="ltr" data-enter>${text}</p>`;
const note = (text) => text ? `<p class="note english" lang="en" dir="ltr" data-enter>${text}</p>` : '';
const paragraphs = (lines) => `<div class="prose-copy" data-enter>${lines.map((line) => `<p>${line}</p>`).join('')}</div>`;
const next = (label) => `<div class="actions" data-enter>${button('next', label)}</div>`;
const copyBlock = (scene, { showButton = true } = {}) => `${caption(scene.caption)}${heading(scene.title)}${scene.subtitle ? `<h2 data-enter>${scene.subtitle}</h2>` : ''}${scene.body ? paragraphs(Array.isArray(scene.body) ? scene.body : [scene.body]) : ''}${note(scene.note)}${showButton && scene.button ? next(scene.button) : ''}`;

export function navigation(state, audio) {
  if (state.scene < 3) return '';
  return `<header class="controls" aria-label="أدوات المغامرة">
    <span class="wordmark english" lang="en" dir="ltr">Aroti <span>♡</span></span>
    <div class="progress-hearts" role="img" aria-label="اكتملت ${state.completed} من 6 محطات" dir="ltr">${stations.map((_, i) => `<span class="${i < state.completed ? 'complete' : i === state.completed ? 'current' : ''}">${icon('heart', 15)}</span>`).join('')}</div>
    <div class="control-buttons">
      <button class="icon-button" type="button" data-action="map" aria-label="خريطة المغامرة" title="خريطة المغامرة">${icon('map')}</button>
      <button class="icon-button" type="button" data-action="mute" aria-label="${audio.muted ? 'تشغيل الصوت' : 'كتم الصوت'}" title="الصوت" aria-pressed="${audio.muted}">${icon(audio.muted ? 'mute' : 'sound')}</button>
      <button class="icon-button" type="button" data-action="pause" aria-label="${audio.paused ? 'استئناف الموسيقى' : 'إيقاف الموسيقى مؤقتاً'}" title="الموسيقى" aria-pressed="${audio.paused}">${icon(audio.paused ? 'play' : 'pause')}</button>
    </div>
  </header>`;
}

export function mapDialog(state, initial = false) {
  const c = copy.map;
  return `<div class="map-heading"><button type="button" class="icon-button dialog-close" data-action="close-map" aria-label="إغلاق الخريطة">${icon('close')}</button>
    <p class="map-wordmark english" lang="en" dir="ltr" id="map-title">${c.caption}</p><h2>${c.title}</h2>
    <span class="map-counter" dir="ltr">${state.completed} / 6</span></div>
    ${houseArt(state.completed)}
    <ol class="map-stops">${stations.map(([label, scene], i) => {
      const locked = scene > state.unlocked && !(initial && i === 0);
      const complete = i < state.completed;
      return `<li>${button('station', `<span class="stop-mark">${locked ? icon('lock', 15) : complete ? icon('check', 16) : '✦'}</span>${label}`, 'station', `data-scene="${scene}" ${locked ? 'disabled aria-label="' + label + ' — مغلقة"' : ''} ${i === state.completed ? 'aria-current="step"' : ''}`)}</li>`;
    }).join('')}</ol><p class="map-footer">${c.note}</p>`;
}

function secret() {
  const c = copy.gate;
  return `<div class="gate-masthead"><span class="wordmark english" lang="en" dir="ltr">Aroti <span>♡</span></span><span class="gate-chapter" lang="en" dir="ltr">THE NINETEENTH CHAPTER</span></div>
    <div class="scene-layout gate-layout">
      <div class="gate-art" aria-hidden="true"><div class="gate-oval"></div><span class="gate-nineteen english">19</span>${dust(13)}<div class="gate-bow">${bow()}</div></div>
      <div class="scene-copy gate-copy">
        ${caption(c.caption)}${heading(c.title)}${paragraphs([c.body])}
        <form id="gate-form" data-enter novalidate>
          <label class="sr-only" for="password">${c.placeholder}</label>
          <div class="password-wrap">${icon('key', 19)}<input id="password" type="password" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="${c.placeholder}" aria-describedby="gate-error"></div>
          <p class="validation" id="gate-error" role="alert" hidden></p>
          <button class="btn btn-primary" type="submit">${c.button}</button>
        </form>${note(c.note)}
      </div>
    </div>`;
}

function birthday() {
  const c = copy.birthday;
  return `<div class="scene-layout birthday-layout"><div class="birthday-art" dir="ltr" aria-hidden="true"><span class="birthday-nineteen english">19</span><div class="birthday-ribbon">${bow('birthday-satin', true)}</div></div>
      <div class="scene-copy">${caption(c.caption)}${heading(c.english, true)}<h2 data-enter>${c.title}</h2>${paragraphs(c.body)}${note(c.note)}
      <div class="audio-info" data-enter><span class="equalizer" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span>كل سنة وإنت قلبي <span class="artist">— محمود العسيلي</span></span></div>
      ${next(c.button)}</div></div>`;
}

function adventure() {
  return `<div class="scene-layout intro-layout"><div class="art-panel intro-art" data-enter>${houseArt(0)}</div><div class="scene-copy">${copyBlock(copy.intro, { showButton: false })}<div class="actions" data-enter>${button('intro-map', copy.intro.button)}</div></div></div>`;
}

function winter() {
  return `<div class="scene-layout winter-layout">${winterArt()}<div class="scene-copy">${copyBlock(copy.winter)}</div></div>`;
}

function treasure(state) {
  const gift = gifts[state.scene];
  const opened = state.opened.includes(state.scene);
  const found = state.found.includes(state.scene);
  const image = opened && asset('images', gift.file);
  if (opened) return `<div class="scene-layout reveal-layout ${gift.style}">
    ${image ? `<figure class="reveal-photo" data-enter><img src="${image}" alt="${gift.alt}" width="1000" height="1250" decoding="async"><figcaption dir="ltr" lang="en">TREASURE ${gift.number} <span>♡</span></figcaption></figure>` : ''}
    <div class="scene-copy">${caption(`TREASURE ${gift.number} — UNLOCKED`)}${heading(gift.reveal)}${paragraphs(gift.body)}${note(gift.note)}${next(gift.next)}</div></div>`;
  return `<div class="scene-layout treasure-layout ${gift.style}">
    <div class="art-panel treasure-art">${dust(10)}${giftArt(gift.style)}${found ? button('unwrap', 'فكّي الشريط وافتحي الهدية ♡', 'unwrap') : ''}</div>
    <div class="scene-copy">${caption(gift.caption)}${heading(gift.title)}<h2 data-enter>${gift.subtitle}</h2>
    ${found ? paragraphs(['الهدية صارت بإيدكِ. افتحيها وشوفي شو فيها!']) : `<div class="clue" data-enter><h3>${gift.clue}</h3><p>${gift.hint}</p><p>${gift.extra}</p></div><div class="actions" data-enter>${button('found', gift.find)}</div>`}</div></div>`;
}

function suspense() {
  const c = copy.suspense;
  return `<div class="suspense-layout centered"><span class="question english" aria-hidden="true">?</span><div class="scene-copy">${caption(c.caption)}${heading(c.title)}<div id="suspense-reveal" aria-live="polite" hidden><h2>${c.subtitle}</h2>${note(c.note)}${next(c.button)}</div></div></div>`;
}

function report() {
  const c = copy.campaign;
  const bars = [27, 41, 38, 67, 81, 110, 127];
  return `<div class="report-layout"><div class="report-head">${caption(c.caption)}${heading(c.title, true)}<p class="english report-subtitle" dir="ltr" lang="en">${c.subtitle}</p></div>
    <div class="report-board" data-enter>
      <dl class="metrics">${c.metrics.map(([name, value, desc]) => `<div><dt lang="en" dir="ltr">${name}</dt><dd class="metric-value english" lang="en" dir="ltr" data-value="${value}">${value}</dd><dd>${desc}</dd></div>`).join('')}</dl>
      <figure class="chart"><figcaption lang="en" dir="ltr">${c.chart}</figcaption><svg viewBox="0 0 340 170" aria-hidden="true">
      <path d="M15 38H326M15 74H326M15 110H326M15 146H326" stroke="#d8b5bf" fill="none" stroke-dasharray="3 6"/>
      ${bars.map((height, i) => `<rect class="chart-bar" x="${26 + i * 42}" y="${146 - height}" width="25" height="${height}" rx="3" fill="${i % 2 ? '#a45271' : '#772744'}"/>`).join('')}
      <path class="chart-line" d="m38 109 42-17 42 4 42-35 42-12 42-20 42-12" fill="none" stroke="#a67a42" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <p class="campaign-success" lang="en" dir="ltr">${icon('check', 17)} ${c.success}</p></figure>
    </div><div class="report-foot" data-enter><p>${c.body}</p>${note(c.note)}${next(c.button)}</div></div>`;
}

function wish(state, editing) {
  const c = copy.wish;
  const saved = state.wish && !editing;
  return `<div class="scene-layout wish-layout ${saved ? 'wish-sealed' : ''}"><div class="scene-copy wish-copy">
    ${caption(c.caption)}${heading(c.title)}${saved ? `<h2 data-enter>${c.saved}</h2>${paragraphs([c.after])}` : paragraphs([c.body])}<p class="private-note" data-enter>${icon('lock', 16)} ${c.note}</p>
    ${saved ? `<div class="actions wish-actions" data-enter>${button('next', c.button)}${button('edit-wish', c.edit, 'secondary')}${button('delete-wish', c.delete, 'text')}</div>` : ''}</div>
    <div class="wish-stationery" data-enter>${saved ? envelope('saved-wish') : `<form id="wish-form" class="wish-paper" novalidate><p class="english stationery-heading" lang="en" dir="ltr">${c.greeting}</p>
    <label class="sr-only" for="wish-input">${c.placeholder}</label><textarea id="wish-input" dir="auto" maxlength="${WISH_LIMIT}" placeholder="${c.placeholder}" aria-describedby="wish-error" rows="5"></textarea>
    <p class="validation" id="wish-error" role="alert" hidden></p><p class="stationery-signature english" lang="en" dir="ltr">${c.signature}</p>
    <button type="submit" class="btn btn-primary">${c.save}</button>${state.wish ? button('cancel-wish', 'إلغاء التعديل', 'text') : ''}</form>`}</div></div>`;
}

function cake(state) {
  const c = copy.cake;
  const finished = state.candles.length === 5;
  return `<div class="cake-layout centered ${finished ? 'cake-celebrated' : ''}">
    <div class="cake-head">${caption(c.caption)}${heading(c.title, true)}${!finished ? `<h2 data-enter>${c.subtitle}</h2>${paragraphs([c.body])}` : ''}</div>
    ${cakeArt(state.candles)}
    ${finished ? `<div class="cake-reward" data-enter><h2>${c.celebrated}</h2><p>${c.after}</p>${note(c.note)}<div class="actions">${button('next', c.button)}${button('relight', c.relight, 'secondary')}</div></div>` : `<div class="cake-options" data-enter><div class="actions">${button('mic', c.mic)}${button('touch', c.touch, 'secondary')}</div><p id="mic-status" role="status"></p>${button('all-candles', c.all, 'text')}</div>`}
  </div>`;
}

function letter(state) {
  const c = copy.letter;
  if (!state.letter) return `<div class="scene-layout letter-layout"><div class="art-panel letter-envelope">${dust(12)}${envelope()}</div>
    <div class="scene-copy">${caption(c.caption)}${heading(c.title)}${paragraphs([c.body])}<div class="actions" data-enter>${button('open-letter', c.open)}</div></div></div>`;
  return `<article class="final-letter" data-enter><span class="letter-heart" aria-hidden="true">♡</span>${caption(c.openedCaption)}${heading(c.openedTitle)}${paragraphs(c.paragraphs)}${note(c.signature)}${note(c.note)}${next(c.button)}</article>`;
}

function ending() {
  const c = copy.ending;
  return `<div class="scene-layout ending-layout"><div class="ending-art" data-enter>${largeHeart()}<div class="ending-ribbon">${bow('ending-satin', true)}</div></div><div class="scene-copy">
    ${caption(c.caption)}${heading(c.title)}${paragraphs([c.body])}<div class="ending-brand" lang="en" dir="ltr" data-enter><span>${c.wordmark}</span><span class="english">${c.chapter}</span></div>${note(c.note)}<div class="actions" data-enter>${button('replay-dialog', c.button)}</div></div></div>`;
}

export function sceneMarkup(state, audio, editing) {
  const scene = state.scene;
  const dark = [2, 4, 7, 8, 12, 14].includes(scene) || (scene === 5 && state.opened.includes(scene));
  const render = { 1: secret, 2: birthday, 3: adventure, 4: winter, 8: suspense, 10: report, 11: () => wish(state, editing), 12: () => cake(state), 13: () => letter(state), 14: ending };
  return `<section class="scene scene-${scene} ${dark ? 'theme-dark' : ''}" data-scene="${scene}" aria-labelledby="scene-title">
    ${[2, 8, 12, 14].includes(scene) ? dust(21) : ''}${navigation(state, audio)}
    <div class="scene-stage">${gifts[scene] ? treasure(state) : render[scene]()}</div>
    ${scene >= 2 ? '<div id="audio-status" class="audio-status" role="status"></div><canvas class="fx" aria-hidden="true"></canvas>' : ''}
  </section>`;
}
