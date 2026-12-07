const starPath = 'M0-10Q1-1 10 0Q1 1 0 10Q-1 1-10 0Q-1-1 0-10Z';
const heartPath = 'M0 8C-2 5-10 1-10-4C-10-10-3-11 0-6C3-11 10-10 10-4C10 1 2 5 0 8Z';

export function icon(name, size = 21) {
  const shapes = {
    heart: '<path d="M12 20S3 15 3 8.8A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 9 1.8C21 15 12 20 12 20Z"/>',
    key: '<circle cx="8" cy="9" r="4"/><path d="m11 12 8 8m-3-3 2-2m0 4 2-2"/>',
    map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zm6-2v16m6-14v16"/>',
    sound: '<path d="M3 9h4l5-4v14l-5-4H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    mute: '<path d="M3 9h4l5-4v14l-5-4H3Zm13 1 5 5m0-5-5 5"/>',
    pause: '<path d="M9 5v14m6-14v14"/>', play: '<path d="m8 5 12 7-12 7Z"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>', check: '<path d="m5 12 4 4 10-10"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    arrow: '<path d="M20 12H4m6-6-6 6 6 6"/>',
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[name]}</svg>`;
}

export function bow(id = 'satin', rose = false) {
  const dark = rose ? '#80294d' : '#351020';
  const mid = rose ? '#cd809b' : '#7f2544';
  const light = rose ? '#f8cbd8' : '#c56483';
  return `<svg class="bow-svg" viewBox="0 0 520 357" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="${id}-right" x1="251" y1="149" x2="477" y2="70" gradientUnits="userSpaceOnUse">
        <stop stop-color="${dark}"/><stop offset=".25" stop-color="${mid}"/><stop offset=".57" stop-color="${light}"/><stop offset=".74" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/>
      </linearGradient>
      <linearGradient id="${id}-left" x1="64" y1="61" x2="240" y2="179" gradientUnits="userSpaceOnUse">
        <stop stop-color="${dark}"/><stop offset=".28" stop-color="${mid}"/><stop offset=".46" stop-color="${light}"/><stop offset=".61" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/>
      </linearGradient>
      <linearGradient id="${id}-tail" x1="155" y1="231" x2="374" y2="293" gradientUnits="userSpaceOnUse">
        <stop stop-color="${dark}"/><stop offset=".24" stop-color="${light}"/><stop offset=".43" stop-color="${dark}"/><stop offset=".64" stop-color="${mid}"/><stop offset=".82" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/>
      </linearGradient>
      <linearGradient id="${id}-knot" x1="239" y1="110" x2="282" y2="175" gradientUnits="userSpaceOnUse">
        <stop stop-color="${dark}"/><stop offset=".43" stop-color="${light}"/><stop offset=".7" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/>
      </linearGradient>
    </defs>
    <g class="bow-tail" stroke="${dark}" stroke-width=".6" fill="url(#${id}-tail)">
      <path d="M256 145C222 191 220 251 204 285C194 310 171 328 145 334L152 309 118 307C157 287 151 240 175 214C195 189 219 174 237 145Z"/>
      <path d="M264 144C294 174 312 228 346 254C373 275 405 272 438 264L425 286 443 297C399 316 366 312 337 296C283 267 279 208 250 164Z"/>
      <path d="M249 155C214 196 196 241 197 279M269 157C311 206 309 276 390 294" stroke="${light}" opacity=".45" fill="none"/>
    </g>
    <g class="bow-loop-left">
      <path d="M247 132C203 111 167 54 105 39C70 31 47 46 42 80C34 131 65 170 99 183C144 200 209 166 246 156Z" fill="url(#${id}-left)" stroke="${dark}"/>
      <path d="M244 139C182 127 116 62 63 71C54 73 50 76 46 81C53 57 79 47 108 55C156 70 211 121 244 139Z" fill="${dark}" opacity=".5"/>
      <path d="M243 151C173 149 110 170 62 129C71 154 90 171 116 176C158 184 213 159 243 151Z" fill="${dark}" opacity=".52"/>
      <path d="M51 66C86 25 141 67 186 99M62 147C112 186 176 158 211 155" stroke="${light}" opacity=".67"/>
    </g>
    <g class="bow-loop-right">
      <path d="M269 129C316 99 371 37 430 37C467 37 479 67 474 99C466 150 435 184 393 183C350 182 314 159 270 156Z" fill="url(#${id}-right)" stroke="${dark}"/>
      <path d="M275 138C341 112 393 52 457 66C466 69 470 75 474 85C467 56 448 45 423 51C375 60 327 107 275 138Z" fill="${dark}" opacity=".47"/>
      <path d="M271 151C342 141 408 185 453 133C438 165 415 178 388 174C352 170 318 154 271 151Z" fill="${dark}" opacity=".56"/>
      <path d="M309 118C354 86 405 41 444 51M330 154C386 174 427 171 453 137" stroke="${light}" opacity=".63"/>
    </g>
    <path class="bow-knot" d="M235 121Q254 112 273 121L283 146Q276 168 260 174L239 165Q231 154 235 121Z" fill="url(#${id}-knot)" stroke="${dark}"/>
    <path d="M240 129Q253 124 273 133M240 152Q258 162 279 148" opacity=".57" stroke="${light}"/>
  </svg>`;
}

export function dust(count = 15) {
  return `<div class="dust" aria-hidden="true">${Array.from({ length: count }, (_, i) => {
    const x = 4 + ((i * 37 + 7) % 91);
    const y = 6 + ((i * 53 + 13) % 84);
    const path = i % 6 === 4 ? heartPath : starPath;
    return `<svg viewBox="-12 -12 24 24" style="--x:${x}%;--y:${y}%;--s:${7 + i % 4 * 4}px;--d:${i % 7 * -0.53}s"><path d="${path}"/></svg>`;
  }).join('')}</div>`;
}

export function giftArt(style) {
  if (style === 'finale') return `<div class="gift-art paper-bag" aria-hidden="true">
    <span class="art-shadow"></span><div class="bag-handle"></div><div class="bag-body"><span class="bag-monogram">A ♡</span></div>
    <div class="gift-lid bag-fold"></div><div class="gift-ribbon">${bow('bag-ribbon')}</div></div>`;
  return `<div class="gift-art parcel parcel-${style}" aria-hidden="true"><span class="art-shadow"></span>
    <div class="gift-body"><span class="gift-band"></span></div>
    <div class="gift-lid"><span class="gift-band"></span></div>
    <div class="gift-ribbon">${bow('gift-tie', style === 'socks')}</div>
    <span class="gift-tag" lang="en" dir="ltr">For A.</span></div>`;
}

export function winterArt() {
  return `<div class="winter-art" aria-hidden="true">
    <div class="rain-window"><div class="rain-glow"></div><div class="rain-lines">${Array.from({ length: 22 }, (_, i) => `<i style="--left:${(i * 39) % 100}%;--delay:${-0.37 * i}s;--life:${0.85 + (i % 7) * 0.15}s"></i>`).join('')}</div></div>
    <div class="window-sill"></div><div class="winter-blanket"></div>
    <div class="mug"><div class="steam"><i></i><i></i><i></i></div><div class="mug-handle"></div>
    <div class="mug-body"><span>♡</span></div><div class="mug-top"><i></i><i></i><i></i></div></div>
  </div>`;
}

export function envelope(id = 'letter') {
  return `<div class="envelope-art" aria-hidden="true">
    <div class="envelope-back"></div><div class="envelope-paper"><span>Aroti ♡</span><i></i><i></i><i></i></div>
    <div class="envelope-front"></div><div class="envelope-flap"></div>
    <div class="envelope-ribbon">${bow(`${id}-bow`, true)}</div><span class="wax">♡</span>
  </div>`;
}

export function cakeArt(candles) {
  return `<div class="cake-art" dir="ltr">
    <div class="cake-candles">${Array.from({ length: 5 }, (_, i) => `<button type="button" class="candle ${candles.includes(i) ? 'out' : ''}" data-action="candle" data-candle="${i}" aria-label="إطفاء الشمعة ${i + 1}" ${candles.includes(i) ? 'disabled' : ''}><i class="flame"></i><i class="smoke"></i><i class="wick"></i><i class="candle-stick"></i></button>`).join('')}</div>
    <div class="cake-plate" aria-hidden="true"></div><div class="cake-body" aria-hidden="true"><span>19</span><div class="cake-piping">${'<i></i>'.repeat(7)}</div></div>
    <div class="cake-top" aria-hidden="true"></div><div class="cake-bow" aria-hidden="true">${bow('frosting')}</div>
  </div>`;
}

const stops = [[99, 183], [167, 92], [259, 61], [356, 99], [410, 196], [262, 243]];

export function houseArt(next) {
  const [x, y] = stops[Math.min(next, stops.length - 1)];
  const [oldX, oldY] = stops[Math.max(0, Math.min(next - 1, stops.length - 1))];
  return `<svg class="house-art" viewBox="0 0 510 300" aria-hidden="true" fill="none">
    <defs><linearGradient id="house-land" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#f4e1d2"/><stop offset="1" stop-color="#dec1ae"/></linearGradient><linearGradient id="house-roof" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#a44862"/><stop offset="1" stop-color="#57192f"/></linearGradient></defs>
    <ellipse cx="257" cy="232" rx="208" ry="41" fill="#651b32" opacity=".08"/>
    <path d="m31 192 216-89 233 87-214 95Z" fill="url(#house-land)" stroke="#d9b9a8"/><path d="m31 192 235 93 214-95v11l-214 93L31 202Z" fill="#c49a87"/>
    <path d="m149 158 96-48 112 45v60l-105 43-103-44Z" fill="#f8ede0" stroke="#ac8174"/><path d="m252 258 105-43v-60l-105 39Z" fill="#e2b9a4"/>
    <path d="m132 161 71-77 56-29 119 95-127 52Z" fill="url(#house-roof)" stroke="#6c3243"/><path d="m203 84 48 118 127-52-119-95Z" fill="#82364f"/>
    <path d="m214 77 48 119m-25-131 54 119m-34-128 60 118m-42-104 64 94m-45-75 73 64" stroke="#cc8497" opacity=".43"/>
    <path d="m302 117 0-48 20 8v54m-20-62 11-6 20 8-11 6m0 54 11-6V71" fill="#ad6e74" stroke="#794051"/>
    <path d="m172 173 31 13v27l-31-13Zm111 28 29-12v22l-29 12Z" fill="#ffcf8e" stroke="#86554f" stroke-width="3"/><path d="m188 180 0 26m-16-20 30 13m95-3v22m-14-6 29-12" stroke="#98655a" stroke-width="2"/>
    <path d="m219 248 21 9v-32q-10-16-21-9Z" fill="#803f4f"/><circle cx="235" cy="239" r="1.6" fill="#fce1af"/>
    <g fill="#a57676"><path d="m83 185 9-26 10 12-10 11Z"/><path d="m406 199 13-33 14 22-13 9Z"/><path d="m392 161 9-23 9 15-9 11Z"/></g>
    <g fill="#be8d95"><circle cx="119" cy="205" r="6"/><circle cx="130" cy="211" r="4"/><circle cx="372" cy="224" r="8"/><circle cx="381" cy="224" r="4"/></g>
    <path class="map-trail" d="M99 183Q105 123 167 92T259 61T356 99T410 196Q358 256 262 243" stroke="#651b32" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 9"/>
    ${stops.map(([cx, cy], i) => `<circle cx="${cx}" cy="${cy}" r="${i === next ? 9 : 5}" fill="${i <= next ? '#651b32' : '#c69b9e'}" stroke="#fff9f0" stroke-width="2"/>`).join('')}
    <g class="map-avatar" style="--from-x:${oldX}px;--from-y:${oldY}px;--to-x:${x}px;--to-y:${y}px">
      <ellipse cx="0" cy="0" rx="12" ry="4" fill="#472437" opacity=".21"/><path d="M-9-4-5-18 5-18 9-4Q0 0-9-4Z" fill="#8f3b60" stroke="#fff4ed"/>
      <ellipse cy="-23" rx="8" ry="9" fill="#513146"/><ellipse cy="-22" rx="5" ry="6" fill="#f5bf9d"/><path d="m-6-28-7-3 2 7 5-2 5-1-1-6Z" fill="#f7b7cb"/>
    </g>
  </svg>`;
}

export function largeHeart() {
  return `<svg class="large-heart" viewBox="0 0 290 250" aria-hidden="true"><defs><linearGradient id="heart-fill" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#e8a5bd"/><stop offset=".5" stop-color="#a74c6d"/><stop offset="1" stop-color="#6d1c3c"/></linearGradient></defs><path d="M145 230C128 215 23 150 15 86C7 20 91-6 145 58C199-6 283 20 275 86C267 150 162 215 145 230Z" fill="url(#heart-fill)" stroke="#e5a6be"/><path d="M145 216C118 196 38 147 28 89C17 32 88 10 145 74C202 10 273 32 262 89C251 147 172 196 145 216Z" fill="none" stroke="#f8cfda" opacity=".5"/><text x="145" y="151" text-anchor="middle" fill="#fff4ea" font-size="89">19</text></svg>`;
}
