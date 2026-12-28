/* CluckYeah · stretch, study, breathe. Version 1 (Round 1). */
(() => {
'use strict';
const A = window.ART, D = window.DATA;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad = n => String(n).padStart(2, '0');
const dayKey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const mmss = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + pad(s % 60); };

/* ---------- Saved data ---------- */
const KEY = 'cluckyeah.v1';
const defaults = {
  theme: 'honey', themeAuto: true,
  log: [], routine: D.defaultRoutine.map(([n, s]) => ({ n, s })), rest: 10,
  wear: { head: null, face: null, neck: null, pin: null, bg: null },
  wx: null, bg: 'photos', font: 'Gaegu', h24: false, sound: true, remindAt: '10:00',
  studyKind: 'Study', studyBreak: 5, studyMins: 25, tech: 0, brLen: 3, ask: null,
  wxLoc: { name: 'Westmont, IL', lat: 41.80, lon: -87.98 }, lastWx: null, best: 0, saver: 'auto', nudges: true, nextNudge: 0, nudgeBag: [], toured: false,
  studyDone: 0, breatheDone: 0, season: {}, badges: [], seenUnlocks: -1, closetTab: 'head'
};
let S;
try { S = Object.assign({}, defaults, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = Object.assign({}, defaults); }
S.wear = Object.assign({}, defaults.wear, S.wear); S.season = S.season || {}; S.badges = S.badges || [];
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ---------- Streak math ---------- */
const doneToday = () => S.log.includes(dayKey(new Date()));
const totalDays = () => S.log.length;

/* ---------- Rewards: faster start, study and breathing count too, seasonal items, badges ---------- */
// Outfits unlock on day 1, 3 and 5, then every 5 "reward days" (10, 15 ... 100).
A.rewards.forEach((r, i) => { r.day = i < 3 ? [1, 3, 5][i] : 5 * (i - 1); });
const SEA = window.SEASONS || [];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ITEMS = A.rewards.concat(SEA);
// Every stretch day counts 1; every 3 study sessions or 5 breathing sessions also count 1.
const credits = () => totalDays() + Math.floor((S.studyDone || 0) / 3) + Math.floor((S.breatheDone || 0) / 5);
const isOpen = r => r.month ? !!S.season[r.key] : credits() >= r.day;
const monthKey = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1);
const monthDays = () => S.log.filter(k => k.startsWith(monthKey())).length;
const SEASON_NEED = 3;
const BADGES = [
  ['first', 'First stretch', '1', () => totalDays() >= 1],
  ['s7', '7-day streak', '7', () => bestStreak() >= 7],
  ['s30', '30-day streak', '30', () => bestStreak() >= 30],
  ['d50', '50 stretch days', '50', () => totalDays() >= 50],
  ['d100', '100 stretch days', '100', () => totalDays() >= 100],
  ['study', '10 study sessions', 'S', () => (S.studyDone || 0) >= 10],
  ['calm', '10 breathing sessions', 'B', () => (S.breatheDone || 0) >= 10],
  ['season', 'First seasonal item', '❄', () => Object.keys(S.season).length > 0]
];
// Check for anything newly earned and celebrate it once.
function checkRewards(quiet) {
  const news = [];
  if (monthDays() >= SEASON_NEED) SEA.filter(r => r.month === new Date().getMonth() + 1 && !S.season[r.key]).forEach(r => { S.season[r.key] = new Date().getFullYear(); news.push(r.name); });
  const open = A.rewards.filter(r => credits() >= r.day).length;
  if (S.seenUnlocks < 0) S.seenUnlocks = open;              // first run after the update: no flood of old unlocks
  if (open > S.seenUnlocks) { A.rewards.filter(r => credits() >= r.day).slice(S.seenUnlocks).forEach(r => news.push(r.name)); S.seenUnlocks = open; }
  BADGES.forEach(([k, name, , ok]) => { if (!S.badges.includes(k) && ok()) { S.badges.push(k); news.push('badge: ' + name); } });
  save();
  if (news.length && !quiet) { toast('New! ' + news.slice(0, 2).join(' · ') + (news.length > 2 ? ' +' + (news.length - 2) : ''), 3800); }
  return news;
}
function streak() {
  const set = new Set(S.log); const d = new Date();
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0; while (set.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function bestStreak() {
  const days = [...S.log].sort(); let best = 0, run = 0, prev = null;
  for (const k of days) {
    const t = new Date(k + 'T12:00:00');
    run = prev && Math.round((t - prev) / 864e5) === 1 ? run + 1 : 1;
    best = Math.max(best, run); prev = t;
  }
  return best;
}
function markToday(on) {
  const k = dayKey(new Date());
  const had = S.log.includes(k);
  if (on && !had) S.log.push(k);
  if (!on && had) S.log = S.log.filter(x => x !== k);
  save(); checkRewards(); refreshHome(); renderChick(true);
}
const stageFor = n => [...D.stages].reverse().find(s => n >= s.days);

/* ---------- Screen size: one 1280x800 stage scaled to fit ---------- */
function fit() {
  const portrait = innerHeight > innerWidth, r = document.documentElement.style;
  const vh = innerHeight;   // fill the real screen (the app's bars now stay put, so no need to plan for them)
  document.body.classList.toggle('portrait', portrait); document.body.classList.toggle('phone', Math.min(...(window.self !== window.top ? [innerWidth, innerHeight] : [window.screen.width, window.screen.height])) < 600);
  // The stage stretches to the screen's shape, so tall phones and wide phones have no empty bands.
  let W = 1280, H = 800;
  if (portrait) { W = 800; H = Math.max(1280, Math.min(2000, Math.round(800 * vh / innerWidth))); }
  else { W = Math.max(1280, Math.min(2200, Math.round(800 * innerWidth / innerHeight))); H = Math.max(800, Math.min(1000, Math.round(1280 * innerHeight / innerWidth))); }   // squarer tablets (4:3) get a taller stage, centered
  const sc = Math.min(innerWidth / W, innerHeight / H);
  const ui = Math.max(1, Math.min(portrait ? 1.6 : 1.8, 46 / (52 * sc)));   // top buttons stay at least ~46px on small screens
  r.setProperty('--scale', sc.toFixed(4)); r.setProperty('--sw', W + 'px'); r.setProperty('--sh', H + 'px');
  r.setProperty('--ex', (portrait ? H - 1280 : 0) + 'px'); r.setProperty('--exn', (portrait ? Math.max(0, H - 1280) / 500 : 0).toFixed(3)); r.setProperty('--exw', (portrait ? 0 : (W - 1280) / 2) + 'px'); r.setProperty('--exh', (portrait ? 0 : (H - 800) / 2) + 'px');
  document.body.classList.toggle('tall', portrait && H >= 1450);
  // Phone held sideways: its own layout from the board's 915x412 landscape pages. 1 board unit = 800/412 stage px; --dw is how much wider (or narrower) this phone is than 915.
  const land = !portrait && document.body.classList.contains('phone');
  document.body.classList.toggle('land', land); document.body.classList.toggle('tab', !portrait && !land);
  r.setProperty('--dw', land ? Math.round(412 * W / 800 - 915) : 0);
  r.setProperty('--ui', ui.toFixed(3)); r.setProperty('--d', portrait ? Math.round(412 * H / 800 - 887) : 0); r.setProperty('--pz', (innerWidth / 412).toFixed(4)); document.body.classList.toggle('mshort', portrait && 412 * H / 800 < 860); r.setProperty('--uix', Math.round((ui - 1) * 74) + 'px');
}
let fitT; addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(fit, 250); }); fit();   // a short wait so a quick flash of the bars doesn't reshuffle the screen

/* ---------- Sound ---------- */
let ac = null;
function audio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
function tone(f, dur, vol = .18, when = 0) {
  if (!S.sound) return; const c = audio(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + when;
  o.type = 'sine'; o.frequency.value = f; o.connect(g); g.connect(c.destination);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.start(t); o.stop(t + dur + .05);
}
const beepShort = () => tone(880, .15);
const beepLong = () => tone(660, .6);
const softBeep = () => tone(520, .25, .1);
function chirp() {
  if (!S.sound) return; const c = audio(); if (!c) return;
  [0, .16].forEach(w => {
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + w;
    o.type = 'sine'; o.frequency.setValueAtTime(2300, t); o.frequency.exponentialRampToValueAtTime(3400, t + .06); o.frequency.exponentialRampToValueAtTime(2600, t + .1);
    o.connect(g); g.connect(c.destination);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .11);
    o.start(t); o.stop(t + .14);
  });
}
/* One quick peep when you tap him. Pitch varies a little so it never sounds the same twice; from inside the egg it's soft and muffled. */
function peep(muffled) {
  if (!S.sound) return; const c = audio(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime, f = (muffled ? 1100 : 2400) * (0.92 + Math.random() * 0.16);
  o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.45, t + .05); o.frequency.exponentialRampToValueAtTime(f * 1.1, t + .11);
  o.connect(g); g.connect(c.destination);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(muffled ? .035 : .1, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + .13);
  o.start(t); o.stop(t + .15);
}
const chime = () => { tone(784, .5, .16, 0); tone(988, .5, .16, .22); tone(1175, .9, .16, .44); };

/* ---------- Keep the screen awake ---------- */
let lock = null;
async function wake() { if (saverOn) return; try { if ('wakeLock' in navigator && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } } catch (e) {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') wake(); });

/* ---------- Battery saver ----------
   Auto: when the tablet is on battery and at 20% or less, the chick and rewards stop moving
   and the screen is allowed to sleep. On: always. Off: never. */
let bat = null, saverOn = false;
function updatePower() {
  const low = bat && !bat.charging && bat.level <= 0.2;
  saverOn = S.saver === 'on' || (S.saver === 'auto' && !!low);
  document.body.classList.toggle('saver', saverOn);
  if (saverOn && lock) { lock.release().catch(() => {}); lock = null; }
  if (!saverOn) wake();
}
if (navigator.getBattery) navigator.getBattery().then(b => { bat = b; b.addEventListener('levelchange', updatePower); b.addEventListener('chargingchange', updatePower); updatePower(); }).catch(() => {});
addEventListener('pointerdown', () => { audio(); wake(); }, { once: true });

/* ---------- Background, weather and colors ---------- */
const WX_ICON = {
  sunny: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  rain: '<svg viewBox="0 0 24 24"><path d="M7 15a4 4 0 0 1 .5-8 5 5 0 0 1 9.5 1.5A3.5 3.5 0 0 1 17 15z"/><path d="M8 18l-1 2M12 18l-1 2M16 18l-1 2"/></svg>',
  storm: '<svg viewBox="0 0 24 24"><path d="M7 15a4 4 0 0 1 .5-8 5 5 0 0 1 9.5 1.5A3.5 3.5 0 0 1 17 15z"/><path d="M12 14l-2 4h3l-2 4"/></svg>',
  snow: '<svg viewBox="0 0 24 24"><path d="M7 14a4 4 0 0 1 .5-8 5 5 0 0 1 9.5 1.5A3.5 3.5 0 0 1 17 14z"/><path d="M8 18h.01M12 19h.01M16 18h.01M10 21h.01M14 21h.01"/></svg>',
  night: '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
  cloudy: '<svg viewBox="0 0 24 24"><path d="M7 18a4 4 0 0 1 .5-8 5 5 0 0 1 9.5 1.5A3.5 3.5 0 0 1 17 18z"/></svg>',
  fog: '<svg viewBox="0 0 24 24"><path d="M4 9h16M6 13h12M4 17h16"/></svg>'
};
const WX_NAMES = { auto: 'Auto (live)', sunny: 'Sunny', rain: 'Rain', storm: 'Storm', snow: 'Snow' };
// Live weather from Open-Meteo (free, no key). Weather code -> what to show.
function liveKind() {
  const w = S.lastWx; if (!w) return null;
  const c = w.code;
  if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return 'rain';
  if (c >= 95) return 'storm';
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'snow';
  if (c === 45 || c === 48) return 'fog';
  if (c === 2 || c === 3) return 'cloudy';
  return 'clear';
}
async function fetchWeather() {
  if (!navigator.onLine || document.hidden) return;
  const L = S.wxLoc || defaults.wxLoc;
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${L.lat}&longitude=${L.lon}&current=weather_code,is_day,temperature_2m&temperature_unit=fahrenheit&timezone=auto`);
    if (!r.ok) return; const j = await r.json(); const c = j.current; if (!c) return;
    S.lastWx = { code: c.weather_code, isDay: c.is_day, temp: Math.round(c.temperature_2m), at: Date.now() }; save();
    themeKey = ''; applyTheme();
  } catch (e) { /* offline or failed: keep the last weather */ }
}
setInterval(fetchWeather, 30 * 60 * 1000);
addEventListener('online', fetchWeather);
function manualWx() {
  if (S.wx && S.wx.pick && Date.now() < S.wx.until) return S.wx.pick;
  return 'auto';
}
function setWx(pick) {
  if (pick === 'auto') S.wx = null;
  else { const u = new Date(); if (u.getHours() >= 5) u.setDate(u.getDate() + 1); u.setHours(5, 0, 0, 0); S.wx = { pick, until: u.getTime() }; }
  save(); applyTheme(); buildWxChoices();
}
let themeKey = '';
/* Color themes, same as Brew's Cool: Honey (our original), Pastel, Cinnamon, Midnight; "Match my phone" uses Midnight in dark mode. */
const THEMES = [['honey', 'Honey', '#F6F4EE', '#F5D65E', '#D33A40'], ['pastel', 'Pastel', '#F7F4FA', '#D5C8F0', '#F3AFC2'], ['cinnamon', 'Cinnamon', '#F4EADC', '#DDA377', '#D67A58'], ['midnight', 'Midnight', '#2C2522', '#875F30', '#AE5640']];
const darkMQ = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : { matches: false };
function applyColors() {
  const t = (S.themeAuto !== false && darkMQ.matches) ? 'midnight' : (S.theme || 'honey');
  document.documentElement.dataset.theme = t;
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', THEMES.find(x => x[0] === t)[2]);
}
if (darkMQ.addEventListener) darkMQ.addEventListener('change', applyColors);
const SIO_LINES = ['Coffee break? Log it in Brew’s Cool!', 'Psst! I’m Siopao from Brew’s Cool.', 'Study fuel! Fill your coffee passport.', 'After this, a nice cup?', 'Taste it. Log it. Collect it.'];
function applyTheme() {
  const now = new Date(), h = now.getHours(), m = now.getMonth();
  const night = h >= 20 || h < 5, manual = manualWx(), live = liveKind();
  const w = manual !== 'auto' ? manual : (live === 'rain' || live === 'storm' || live === 'snow' ? live : 'auto');
  let photo, pal = 'day';
  if (w === 'rain') photo = 'rainy';
  else if (w === 'storm') photo = 'Stormy';
  else if (w === 'snow') photo = 'winter';
  else if (night) { photo = 'Evening'; pal = 'night'; }
  else if (h >= 17) { photo = 'sunset'; pal = 'sunset'; }
  else if (m >= 8 && m <= 10) { photo = 'Fall'; pal = 'sunset'; }
  else photo = h < 12 ? 'Morning' : 'afternoon';
  const plain = S.bg !== 'photos';
  if (plain) pal = 'day';
  const k = [photo, pal, S.bg, night].join('|');
  let shown = w, label = WX_NAMES[w];
  if (w === 'auto') {
    if (live === 'cloudy') { shown = 'cloudy'; label = 'Cloudy'; }
    else if (live === 'fog') { shown = 'fog'; label = 'Foggy'; }
    else { shown = night ? 'night' : 'sunny'; label = night ? 'Clear' : 'Sunny'; }
  }
  if (manual === 'auto' && S.lastWx && Date.now() - S.lastWx.at < 3 * 3600e3) label += ' · ' + S.lastWx.temp + '°';
  $('#wxIcon').innerHTML = WX_ICON[shown]; $('#wxLabel').textContent = label;
  const base = label.split(' · ')[0], tmp = (manual === 'auto' && S.lastWx && Date.now() - S.lastWx.at < 3 * 3600e3) ? S.lastWx.temp + '° ' : '';
  $('#wxLine').innerHTML = `<span class="hl">${WX_ICON[shown]} <span class="wx-full">${esc(label)} · ${esc(((S.wxLoc || {}).name || '').split(',')[0])}</span><span class="wx-short">${tmp}${esc(base.toLowerCase())}</span></span>`;
  $('#wxBtn').setAttribute('aria-label', 'Weather: ' + $('#wxLabel').textContent);
  if (k === themeKey) return; themeKey = k;
  // Notebook style: paper only. The paper tints a little at sunset and at night.
  const bgEl = $('#bg'); bgEl.style.backgroundImage = ''; bgEl.style.backgroundColor = '';
  // (the opening keeps its lined paper)
  $('#dim').classList.remove('on');
  document.body.classList.toggle('paper-sunset', !night && h >= 17);
  document.body.classList.toggle('paper-night', night);
  applyColors();
  renderChick(true);
}

/* ---------- Font (one app-wide setting) ---------- */
function applyFont() {
  const r = document.documentElement.style;
  r.setProperty('--font', "'Nunito'"); r.setProperty('--fw', 600);   // notebook style: Fredoka headings, Nunito body
}

/* ---------- The chick ---------- */
let screen = 'home', chickMode = 'idle', overrideMode = null, overrideTimer = 0, lastChick = '';
const EGGS = ['egg', 'crack1', 'about', 'cracking'];
const POSE = {}; for (const [cls, names] of Object.entries(D.poses)) names.forEach(n => { POSE[n] = cls; });
const EGG_MODE = { egg: 'egg0', crack1: 'egg1', about: 'egg2', cracking: 'egg2' };
const SHADOW = '<ellipse class="k-shadow" cx="60" cy="121" rx="26" ry="4" fill="rgba(74,46,34,.18)"></ellipse>';
function chickSVG(stageKey, mode, { wear = true, backdrop = false, label = 'The CluckYeah chick' } = {}) {
  let inner = A.stages[stageKey];
  let back = '', side = '', worn = '';
  if (wear) {
    for (const spot of ['head', 'face', 'neck', 'pin', 'bg']) {
      const key = S.wear[spot]; if (!key) continue;
      const r = ITEMS.find(x => x.key === key); if (!r || !isOpen(r)) continue;
      if (r.where === 'on' && !EGGS.includes(stageKey)) worn += `<g class="k-wear r r-${r.key}">${r.art}</g>`;
      if (r.where === 'back' && backdrop) back += `<g class="k-prop r r-${r.key}">${r.art}</g>`;
      if (r.where === 'side' && backdrop) side += `<g class="k-prop r r-${r.key}">${r.art}</g>`;
    }
  }
  if (worn) { const i = inner.lastIndexOf('</g>'); inner = inner.slice(0, i) + worn + inner.slice(i); }
  const shadow = EGGS.includes(stageKey) ? '' : SHADOW;
  return `<svg class="k ${mode}" role="img" aria-label="${esc(label)}" viewBox="4 12 112 112" overflow="visible">${back}${shadow}${inner}${side}</svg>`;
}
function modeFor() {
  if (overrideMode) return overrideMode;
  const h = new Date().getHours(), night = h >= 20 || h < 5;
  const stage = stageFor(totalDays()).key;
  if (EGGS.includes(stage)) return EGG_MODE[stage];
  if (screen === 'home') { if (askShowing || nudgeShowing) return 'wave'; return night ? 'sleepy' : 'idle'; }
  if (screen === 'stretch') { const st = srRun && srRun.steps[srRun.i]; if (st && st.rest) return 'p-rest'; return (st && POSE[st.n]) || 'stretch'; }
  if (screen === 'study') return 'study ' + D.study.mode[S.studyKind];
  if (screen === 'breathe') return brRun ? 'bj' : 'breathe';
  if (screen === 'ourchick') return stage === 'rooster' ? 'idle' : 'preen';
  return 'idle';
}
function renderChick(force) {
  const stage = stageFor(totalDays()).key, mode = modeFor();
  const backdrop = screen === 'home' || screen === 'ourchick';
  const k = [stage, mode, JSON.stringify(S.wear), backdrop].join('|');
  if (!force && k === lastChick) return; lastChick = k; chickMode = mode;
  $('#chickBtn').innerHTML = chickSVG(stage, mode, { backdrop });
}
function celebrate(ms = 3200) {
  clearTimeout(overrideTimer); overrideMode = 'celebrate'; renderChick();
  overrideTimer = setTimeout(() => { overrideMode = null; renderChick(); }, ms);
}
$('#chickBtn').addEventListener('click', () => {
  if (screen !== 'home' || overrideMode) return;
  const st = stageFor(totalDays()).key; if (EGGS.includes(st)) { peep(true); return; }
  peep(); overrideMode = 'jump'; renderChick();
  overrideTimer = setTimeout(() => { overrideMode = null; renderChick(); }, 1250);
});

/* ---------- Speech bubble and puns ---------- */
let askShowing = false, punTimer = 0;
const bubble = (t, ask = false) => { $('#bubbleText').textContent = t; fitBubble(); $('#bubble').classList.toggle('ask', ask); };
window.cySay = t => bubble(t);   // lets the dropdown menus below make the chick talk
function fitBubble() { const n = $('#bubbleText').textContent.length, b = $('#bubble'); b.classList.toggle('len-m', n > 30 && n <= 52); b.classList.toggle('len-l', n > 52); }
function randomPun() { const p = (D.promos && Math.random() < 1 / 7) ? D.promos : D.puns; return p[Math.floor(Math.random() * p.length)]; }
function punTick() {
  if (askShowing || nudgeShowing || brRun) return;
  if (screen === 'study' && !stRun) return;
  bubble(randomPun());
}
setInterval(punTick, 90000);
function checkAsk() {
  const now = new Date(), k = dayKey(now);
  if (!S.ask || S.ask.date !== k) { S.ask = { date: k, at: 9 * 60 + Math.floor(Math.random() * 600) }; save(); }
  const mins = now.getHours() * 60 + now.getMinutes();
  const want = screen === 'home' && !doneToday() && mins >= S.ask.at && mins < 22 * 60;
  if (want && nudgeShowing) return;
  if (want !== askShowing) {
    askShowing = want;
    if (want) bubble('Have you stretched today?', true); else bubble(randomPun());
    renderChick();
  }
}

/* ---------- Random nudges (like a Breathelet: no schedule, a gentle surprise) ---------- */
let nudgeShowing = false, nudgeFade = 0;
const QUIET_FROM = 21, QUIET_TO = 8;
const rnd = (a, b) => a + Math.random() * (b - a);
const isQuiet = d => d.getHours() >= QUIET_FROM || d.getHours() < QUIET_TO;
function planNudge(from = Date.now(), lo = 60, hi = 120) {
  const t = new Date(from + rnd(lo, hi) * 60000);
  if (isQuiet(t)) { // wait for a random time after 8 AM
    if (t.getHours() >= QUIET_FROM) t.setDate(t.getDate() + 1);
    t.setHours(QUIET_TO, 0, 0, 0); t.setTime(t.getTime() + rnd(0, 60) * 60000);
  }
  S.nextNudge = t.getTime(); save();
}
function pushNudge(mins = 30) { if (S.nextNudge && S.nextNudge - Date.now() < mins * 60000) planNudge(Date.now(), mins, mins + 30); }
function nextLine() {
  if (!S.nudgeBag || !S.nudgeBag.length) { // shuffle all 20, none repeats until every one has shown
    S.nudgeBag = D.nudges.map((_, i) => i);
    for (let i = S.nudgeBag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [S.nudgeBag[i], S.nudgeBag[j]] = [S.nudgeBag[j], S.nudgeBag[i]]; }
  }
  const i = S.nudgeBag.shift(); save(); return D.nudges[i] || D.nudges[0];
}
const BUSY = () => srRun || stRun || brRun || game || !$('#tour').hidden || !$('#about').hidden;
function checkNudge() {
  if (!S.nudges) return;
  if (!S.nextNudge) return planNudge();
  const now = Date.now(); if (now < S.nextNudge || nudgeShowing) return;
  if (isQuiet(new Date())) return planNudge(now, 0, 0);
  if (screen !== 'home' || BUSY() || askShowing || document.visibilityState !== 'visible' || $('#opening')) return; // try again next minute
  showNudge();
}
function showNudge() {
  const [line, kind] = nextLine();
  nudgeShowing = true; planNudge();
  $('#bubbleText').textContent = line; fitBubble(); $('#bubble').classList.add('ask', 'nudge');
  const go1 = $('#nuGo');
  go1.hidden = kind === 't'; go1.textContent = kind === 'b' ? 'Breathe now' : 'Stretch now'; go1.dataset.to = kind === 'b' ? 'breathe' : 'stretch';
  $('#nuLater').textContent = kind === 't' ? 'Thanks!' : 'Later';
  $('#bubbleActs').hidden = false;
  chirp();
  clearTimeout(overrideTimer); overrideMode = 'nudge'; renderChick();
  overrideTimer = setTimeout(() => { overrideMode = null; renderChick(); }, 2600);
  clearTimeout(nudgeFade); nudgeFade = setTimeout(() => endNudge(), 120000);
}
function endNudge(quiet) {
  if (!nudgeShowing) return;
  nudgeShowing = false; clearTimeout(nudgeFade);
  $('#bubble').classList.remove('ask', 'nudge'); $('#bubbleActs').hidden = true;
  if (!quiet) { bubble(randomPun()); checkAsk(); renderChick(); }
}
$('#nuLater').addEventListener('click', e => { e.stopPropagation(); endNudge(); });
$('#nuGo').addEventListener('click', e => { e.stopPropagation(); const to = e.currentTarget.dataset.to; endNudge(true); go(to); });

/* ---------- Home ---------- */
function refreshClock() {
  const now = new Date();
  let h = now.getHours(); const ampm = h >= 12 ? 'PM' : 'AM';
  if (!S.h24) { h = h % 12 || 12; }
  const hs = S.h24 ? pad(h) : String(h), digs = s => [...s].map(c => `<span class="d">${c}</span>`).join('');
  $('#clock').classList.toggle('long', hs.length > 1); $('#clock').innerHTML = digs(hs) + '<span class="c">:</span>' + digs(pad(now.getMinutes())) +
    `<span class="c sec">:</span><span class="sec">${digs(pad(now.getSeconds()))}</span>` + (S.h24 ? '' : `<span class="ampm">${ampm}</span>`);
  $('#dateText').textContent = now.toLocaleDateString('en-US', document.body.classList.contains('portrait') ? { weekday: 'short', month: 'short', day: 'numeric' } : { weekday: 'long', month: 'short', day: 'numeric' }).replace(',', ' ·').toUpperCase();
  const sc = $('#srClock'); if (sc) sc.textContent = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: !S.h24 });
}
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function refreshHome() {
  const now = new Date(), set = new Set(S.log), start = new Date(now); start.setDate(now.getDate() - now.getDay());
  let html = '', weekCount = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i); const k = dayKey(d);
    const done = set.has(k), today = k === dayKey(now), future = d > now && !today;
    if (done) weekCount++;
    html += `<div class="day${done ? ' done' : ''}${today ? ' today' : ''}${future ? ' future' : ''}"><span>${d.toLocaleDateString('en-US', { weekday: 'short' })}</span><b>${d.getDate()}</b>${done ? CHECK : '<i></i>'}</div>`;
  }
  $('#week').innerHTML = html;
  const month = S.log.filter(k => k.startsWith(dayKey(now).slice(0, 7))).length;
  const daysSoFar = now.getDay() + 1;
  $('#summary').textContent = `This week ${weekCount} of ${daysSoFar} days · ${month} day${month === 1 ? '' : 's'} this month`;
  const chip = $('#stretchChip'), st = streak();
  const [rh, rm] = (S.remindAt || '10:00').split(':').map(Number);
  const due = now.getHours() * 60 + now.getMinutes() >= rh * 60 + rm;
  if (doneToday()) { chip.innerHTML = CHECK + 'Stretched today'; chip.className = 'chip-btn done'; }
  else { chip.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" style="width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>${due ? 'Time to stretch' : 'Stretch today'} · streak ${st}`; chip.className = 'chip-btn soft'; }
  chip.querySelector('svg') && (chip.querySelector('svg').style.cssText = 'width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round');
  chip.setAttribute('aria-pressed', doneToday() ? 'true' : 'false');
  $('#growNote').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C8 3 5 9 5 14a7 7 0 0 0 14 0c0-5-3-11-7-11z"/></svg>' + esc(growNote());
}
function growNote() {
  const n = totalDays(), plural = k => k + ' more stretch day' + (k === 1 ? '' : 's');
  if (n === 0) return 'Stretch today and your egg starts to crack';
  if (n < 3) return plural(3 - n) + ' until he hatches' + (n === 2 ? '!' : '');
  if (n < 7) return plural(7 - n) + ' until he grows bigger';
  if (n < 14) return plural(14 - n) + ' until he’s a young chicken';
  if (n < 21) return plural(21 - n) + ' until he’s a proud rooster';
  const c = credits(), next = A.rewards.find(r => r.day > c);
  return next ? plural(next.day - c) + ' → ' + next.name : 'Every outfit unlocked. Cluck yeah!';
}
$('#stretchChip').addEventListener('click', () => { const was = doneToday(); markToday(!was); if (!was) celebrate(); checkAsk(); });
$('#chickChip').addEventListener('click', () => go('ourchick'));

/* ---------- Navigation ---------- */
function go(name) {
  if (name !== 'stretch') stopStretch(true);
  if (name !== 'study') stopStudy(true);
  if (name !== 'breathe') stopBreathe(true);
  screen = name; document.body.dataset.screen = name; if (name !== 'stretch') document.body.classList.remove('srrun');
  if (name === 'study' || name === 'breathe') $('#sioLine').textContent = SIO_LINES[Math.floor(Math.random() * SIO_LINES.length)];
  if (game) endGame(true);
  for (const s of ['home', 'stretch', 'study', 'breathe', 'ourchick', 'game']) $('#' + s).hidden = s !== name;
  $('#desk').hidden = name !== 'study';
  askShowing = false; endNudge(true);
  if (name === 'home') { refreshHome(); bubble(randomPun()); checkAsk(); }
  if (name === 'stretch') { showStretch('setup'); bubble('Let’s wing it!'); }
  if (name === 'study') { showStudy('setup'); }
  if (name === 'breathe') { showBreathe('setup'); bubble('Ready when you are'); }
  if (name === 'ourchick') { renderOurChick(); bubble('Egg-straordinary work today.'); }
  renderChick();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });

/* ---------- STRETCH ---------- */
let srRun = null, preview = null;
function showStretch(part) { document.body.classList.toggle('srrun', part === 'run'); $('#stretchSetup').hidden = part !== 'setup'; $('#stretchRun').hidden = part !== 'run'; $('#stretchDone').hidden = part !== 'done'; if (part === 'setup') renderRoutineBox(); }
$('#daySel').innerHTML = '<option value="">Pick one…</option>' + Object.keys(D.routines).map(n => `<option value="${esc(n)}">${esc(n)}</option>`).join('');
$('#daySel').addEventListener('change', e => { preview = e.target.value || null; renderRoutineBox(); });
const LENS = [15, 30, 45, 60, 75, 90, 105, 120], RESTS = [0, 5, 10, 15, 20, 25, 30];
const secLabel = s => s < 60 ? s + 's' : (s % 60 ? (s / 60).toFixed(2).replace(/0$/, '').replace('.00', '') + ' min' : s / 60 + ' min');
function renderRoutineBox() {
  $('#daySel').value = preview || '';
  const box = $('#routineBox');
  if (preview) {
    const list = D.routines[preview];
    box.innerHTML = `<div class="row between"><span class="lbl">${esc(preview)}</span><span class="note">${list.length} stretches · about ${Math.round(list.reduce((a, [, s]) => a + s, 0) / 60)} min</span></div>` +
      list.map(([n, s]) => { const h = D.how[n] || D.how.Stretch, f = D.figure[n]; return `<div class="pv-row">${f ? `<img class="pv-fig" src="${f}" alt="">` : ''}<div><b>${esc(n)} · ${s}s</b><br><em>${esc(D.short[n] || h[0])}</em> <span>Feel it: ${esc(h[1])}</span></div></div>`; }).join('');
    $('#pvActions').innerHTML = `<button class="chip on" id="pvStart">Start this</button><button class="chip" id="pvUse">Use as my routine</button><button class="chip" id="pvBack">My routine</button>`;
    $('#pvStart').onclick = () => startStretch(list.map(([n, s]) => ({ n, s })), D.noRest.includes(preview) ? 0 : S.rest, true);
    $('#pvUse').onclick = () => { S.routine = list.map(([n, s]) => ({ n, s })); if (D.noRest.includes(preview)) S.rest = 0; save(); preview = null; renderRoutineBox(); };
    $('#pvBack').onclick = () => { preview = null; renderRoutineBox(); };
    $('#startRoutine').hidden = true;
    return;
  }
  $('#startRoutine').hidden = false; $('#pvActions').innerHTML = '';
  const total = S.routine.reduce((a, r) => a + r.s, 0) + S.rest * Math.max(0, S.routine.length - 1);
  box.innerHTML = `<div class="row between"><span class="lbl">My stretch routine</span><span class="note">${S.routine.length} stretches · about ${Math.max(1, Math.round(total / 60))} min</span></div>` +
    S.routine.map((r, i) => `<div class="rt-row">${D.figure[r.n] ? `<img class="rt-fig" src="${D.figure[r.n]}" alt="">` : '<span class="rt-fig"></span>'}<span class="nm"><input data-i="${i}" class="rt-name" value="${esc(r.n)}" aria-label="Stretch name"></span>
      <select data-i="${i}" class="rt-len" aria-label="Length">${LENS.map(l => `<option value="${l}"${l === r.s ? ' selected' : ''}>${secLabel(l)}</option>`).join('')}</select>
      <button class="x" data-del="${i}" aria-label="Delete ${esc(r.n)}">×</button></div>`).join('') +
    `<div class="row"><button class="chip" id="addSt">+ Add stretch</button><span class="lbl small">Rest between</span>
      <select class="rest-sel" id="restSel">${RESTS.map(v => `<option value="${v}"${v === S.rest ? ' selected' : ''}>${v ? v + ' s' : 'None'}</option>`).join('')}</select></div>`;
  box.querySelectorAll('.rt-name').forEach(el => el.onchange = () => { S.routine[+el.dataset.i].n = el.value.trim() || 'Stretch'; save(); });
  box.querySelectorAll('.rt-len').forEach(el => el.onchange = () => { S.routine[+el.dataset.i].s = +el.value; save(); renderRoutineBox(); });
  box.querySelectorAll('[data-del]').forEach(el => el.onclick = () => { S.routine.splice(+el.dataset.del, 1); save(); renderRoutineBox(); });
  $('#addSt').onclick = () => { S.routine.push({ n: 'Shoulder stretch', s: 30 }); save(); renderRoutineBox(); };
  $('#restSel').onchange = e => { S.rest = +e.target.value; save(); renderRoutineBox(); };
}
$('#startRoutine').addEventListener('click', () => { if (S.routine.length) startStretch(S.routine, S.rest, true); });
$$('[data-quick]').forEach(b => b.addEventListener('click', () => startStretch([{ n: 'Stretch', s: +b.dataset.quick }], 0, false)));

function startStretch(list, rest, full) {
  const steps = [];
  list.forEach((r, i) => { steps.push({ n: r.n, s: r.s, rest: false, idx: i }); if (rest && i < list.length - 1) steps.push({ n: list[i + 1].n, s: rest, rest: true, idx: i + 1 }); });
  srRun = { steps, i: -1, full, count: list.length, list, restLen: rest, end: 0, left: 0, paused: false, lastBeep: null, total: steps.reduce((a, s) => a + s.s, 0) };
  showStretch('run'); nextStep();
}
function nextStep() {
  const r = srRun; r.i++;
  if (r.i >= r.steps.length) return finishStretch();
  const st = r.steps[r.i]; r.left = st.s; r.end = Date.now() + st.s * 1000; r.lastBeep = null; r.paused = false;
  $('#srPause').textContent = 'Pause';
  if (r.i > 0) beepLong();
  const h = D.how[st.n] || D.how.Stretch;
  $('#srTitle').textContent = st.rest ? 'Rest' : (r.count > 1 ? `Stretch ${st.idx + 1} of ${r.count}` : 'Quick stretch');
  $('#srName').textContent = st.rest ? 'Get ready: ' + st.n : st.n; $('#srName').classList.toggle('long', $('#srName').textContent.length > 15);
  const fig = D.figure[st.n];
  $('#srFigBox').hidden = !fig; $('#srFigBox').classList.toggle('rest', st.rest);
  if (fig) { $('#srFig').src = fig; $('#srFig').alt = st.n; }
  howOpen = false; showTip(st);
  $('#srCount').classList.toggle('rest', st.rest);
  $('#srDots').innerHTML = r.count > 1 ? Array.from({ length: r.count }, (_, k) => `<i class="${k < st.idx ? 'done' : k === st.idx ? 'now' : ''}"></i>`).join('') : '';
  const nx = r.steps.slice(r.i + 1).find(s => !s.rest);
  $('#srNext').textContent = nx ? `Next: ${nx.n} · ${secLabel(nx.s)}` : 'Last one!';
  const nf = nx && D.figure[nx.n]; $('#srNextFig').hidden = !nf; if (nf) $('#srNextFig').src = nf;
  renderChick(); tickStretch();
}
let howOpen = false;
function showTip(st) {
  const h = D.how[st.n] || D.how.Stretch;
  $('#srTip').textContent = howOpen || !D.short[st.n] ? h[0] : D.short[st.n];
  $('#srFeel').textContent = 'Feel it: ' + h[1].charAt(0).toLowerCase() + h[1].slice(1);
  $('#srHow').hidden = !D.short[st.n];
  $('#srHow').textContent = howOpen ? 'Less ▴' : 'How to ▾'; $('#srHow').setAttribute('aria-expanded', howOpen);
}
$('#srHow').addEventListener('click', () => { const r = srRun; if (!r) return; howOpen = !howOpen; showTip(r.steps[r.i]); });
function tickStretch() {
  const r = srRun; if (!r) return;
  const st = r.steps[r.i]; if (!st) return;
  const left = r.paused ? r.left : (r.end - Date.now()) / 1000;
  { const t = mmss(left).split(':'); $('#srCount').innerHTML = t[0] + '<span class="sec">:' + t[1] + '</span>'; }
  const doneSecs = r.steps.slice(0, r.i).reduce((a, s) => a + s.s, 0) + (st.s - Math.max(0, left));
  $('#srBar').style.width = Math.min(100, doneSecs / r.total * 100) + '%';
  const whole = Math.ceil(left);
  if (!r.paused && whole <= 3 && whole >= 1 && r.lastBeep !== whole) { r.lastBeep = whole; beepShort(); }
  if (!r.paused && left <= 0) nextStep();
}
$('#srPause').addEventListener('click', () => { const r = srRun; if (!r) return; if (r.paused) { r.end = Date.now() + r.left * 1000; r.paused = false; $('#srPause').textContent = 'Pause'; } else { r.left = (r.end - Date.now()) / 1000; r.paused = true; $('#srPause').textContent = 'Resume'; } });
$('#srSkip').addEventListener('click', () => { if (srRun) nextStep(); });
$('#srStop').addEventListener('click', () => { stopStretch(); showStretch('setup'); });
function stopStretch() { if (srRun) { srRun = null; renderChick(); } }
function finishStretch() {
  countToday();
  const r = srRun; srRun = null; chime(); pushNudge();
  if (r.full) markToday(true);
  const mins = Math.max(1, Math.round(r.total / 60));
  $('#sdText').textContent = r.full ? `${r.count} stretches in about ${mins} min. Today is marked as stretched.` : `${mins} minute of stretching. Nice!`;
  $('#sdMark').hidden = doneToday();
  $('#sdAgain').onclick = () => startStretch(r.list, r.restLen, r.full);
  showStretch('done'); bubble('Cluck yeah, keep going!'); celebrate();
}
$('#sdMark').addEventListener('click', () => { markToday(true); $('#sdMark').hidden = true; celebrate(); });

/* ---------- STUDY ---------- */
let stRun = null;
function showStudy(part) {
  $('#studySetup').hidden = part !== 'setup'; $('#studyRun').hidden = part !== 'run'; $('#studyDone').hidden = part !== 'done';
  if (part === 'setup') { renderStudyChips(); bubble(D.study.bubble[S.studyKind]); }
  renderDesk();
}
function renderDesk() { $('#desk').innerHTML = A.desk + (A.props[S.studyKind] || ''); }
function renderStudyChips() {
  $('#kindChips').innerHTML = D.study.kinds.map(k => `<button class="chip${k === S.studyKind ? ' on' : ''}" aria-pressed="${k === S.studyKind}" data-kind="${k}">${k}</button>`).join('');
  const quick = [15, 30, 45, 60].includes(S.studyMins);
  $('#quickLens').innerHTML = [15, 30, 45, 60].map(m => `<button class="chip${m === S.studyMins ? ' on' : ''}" data-len="${m}">${m} min</button>`).join('');
  $('#ownLen').classList.toggle('on', !quick);
  $('#studyQuote').textContent = D.study.bubble[S.studyKind] || '';
  $('#breakChips').innerHTML = [0, 5, 10].map(m => `<button class="chip${m === S.studyBreak ? ' on' : ''}" data-brk="${m}">${m ? m + ' min' : 'No break'}</button>`).join('');
  $('#mins').value = S.studyMins;
  $('#studyStart').textContent = 'Start';
}
$('#kindChips').addEventListener('click', e => { const b = e.target.closest('[data-kind]'); if (!b) return; S.studyKind = b.dataset.kind; save(); renderStudyChips(); renderDesk(); bubble(D.study.bubble[S.studyKind]); renderChick(); });
$('#breakChips').addEventListener('click', e => { const b = e.target.closest('[data-brk]'); if (!b) return; S.studyBreak = +b.dataset.brk; save(); renderStudyChips(); });
$('#quickLens').addEventListener('click', e => { const b = e.target.closest('[data-len]'); if (!b) return; S.studyMins = +b.dataset.len; save(); renderStudyChips(); });
$('#mins').addEventListener('change', e => { S.studyMins = Math.min(240, Math.max(1, Math.round(+e.target.value || 25))); e.target.value = S.studyMins; save(); renderStudyChips(); });
$('#mins').addEventListener('focus', () => $('#ownLen').classList.add('on'));
$('#studyStart').addEventListener('click', () => { if ($('#ownLen').classList.contains('on')) S.studyMins = Math.min(240, Math.max(1, Math.round(+$('#mins').value || 25))); save(); startStudy(S.studyMins); });
$('#stDesk').addEventListener('click', () => { stopStudy(); $('#deskStretch').click(); });
function startStudy(mins) {
  const blocks = [{ kind: 'focus', s: mins * 60 }]; if (S.studyBreak) blocks.push({ kind: 'break', s: S.studyBreak * 60 });
  stRun = { blocks, i: -1, mins, end: 0, left: 0, paused: false };
  $('#stGame').hidden = true; showStudy('run'); nextBlock(); bubble(randomPun());
}
function nextBlock() {
  const r = stRun; r.i++;
  if (r.i >= r.blocks.length) return finishStudy();
  const b = r.blocks[r.i]; r.left = b.s; r.end = Date.now() + b.s * 1000; r.paused = false; $('#stPause').textContent = 'Pause';
  if (r.i > 0) chime();
  $('#stTag').textContent = (b.kind === 'focus' ? `${S.studyKind} · ${r.mins} min` : `Break · ${Math.round(b.s / 60)} min`).toUpperCase();
  $('#stTitle').textContent = b.kind === 'focus' ? (D.study.bubble[S.studyKind] || S.studyKind) : 'Nest time, take a break.';
  const nb = r.blocks[r.i + 1];
  $('#stSub').textContent = nb ? `Then a ${Math.round(nb.s / 60)} min break · chime when it’s time` : 'Chime when it’s time';
  if (b.kind === 'break') bubble('Nest time, take a break.');
  $('#stGame').hidden = b.kind !== 'break';
  tickStudy();
}
function tickStudy() {
  const r = stRun; if (!r) return; const b = r.blocks[r.i]; if (!b) return;
  const left = r.paused ? r.left : (r.end - Date.now()) / 1000;
  const t2 = mmss(left).split(':'); $('#stCount').innerHTML = t2[0] + '<span class="sec">:' + t2[1] + '</span>';
  $('#stBar').style.width = Math.min(100, (1 - Math.max(0, left) / b.s) * 100) + '%';
  if (!r.paused && left <= 0) nextBlock();
}
$('#stPause').addEventListener('click', () => { const r = stRun; if (!r) return; if (r.paused) { r.end = Date.now() + r.left * 1000; r.paused = false; $('#stPause').textContent = 'Pause'; } else { r.left = (r.end - Date.now()) / 1000; r.paused = true; $('#stPause').textContent = 'Resume'; } });
$('#stSkip').addEventListener('click', () => { if (stRun) nextBlock(); });
$('#stStop').addEventListener('click', () => { stopStudy(); showStudy('setup'); });
function stopStudy() { stRun = null; }
function finishStudy() { countToday(); S.studyDone = (S.studyDone || 0) + 1; save(); checkRewards(); stRun = null; chime(); pushNudge(); showStudy('done'); bubble('Egg-cellent focus!'); celebrate(); }
$('#deskStretch').addEventListener('click', () => { go('stretch'); const l = D.routines['Sat a lot']; startStretch(l.map(([n, s]) => ({ n, s })), S.rest, true); });

/* ---------- BREATHE ---------- */
let brRun = null;
function showBreathe(part) {
  $('#breatheSetup').hidden = part !== 'setup'; $('#breatheRun').hidden = part !== 'run';
  if (part === 'setup') renderBreatheSetup();
  if (part === 'run') requestAnimationFrame(sizePacer);
}
// Phone: the breathing circle grows to fill the free room in its card
function sizePacer() {
  const c = $('#breatheRun'), p = $('#brPacer'), btns = c && c.querySelector('.row.btns'), left = $('#brLeft');
  if (!c || !p) return;
  if (c.hidden || !document.body.classList.contains('tall') || !document.body.classList.contains('portrait') || !btns || !left) { p.style.removeProperty('--ps'); return; }
  p.style.setProperty('--ps', '60px');
  const k = c.getBoundingClientRect().width / (c.offsetWidth || 1) || 1;
  const top = $('#brCounts').getBoundingClientRect().bottom;
  const room = (btns.getBoundingClientRect().top - top) / k - left.offsetHeight - 8;
  const inner = c.clientWidth - 40;
  p.style.setProperty('--ps', Math.round(Math.max(120, Math.min(inner, room - 56))) + 'px');
}
addEventListener('resize', () => setTimeout(sizePacer, 300));
function cycleLen(t) { return t.steps.reduce((a, [, s]) => a + s, 0); }
function renderBreatheSetup() {
  $('#techChips').innerHTML = D.techniques.map((t, i) => `<button class="chip${i === S.tech ? ' on' : ''}" data-tech="${i}">${t.short}</button>`).join('');
  const t = D.techniques[S.tech], rounds = Math.max(1, Math.floor(S.brLen * 60 / cycleLen(t)));
  $('#techDesc').innerHTML = `<b class="cnt">${t.counts}</b><div class="what">${t.what}</div><div class="tm">${rounds} rounds</div>`;
  $('#lenChips').innerHTML = [1, 3, 5].map(m => `<button class="chip${m === S.brLen ? ' on' : ''}" data-len="${m}">${m} min</button>`).join('');
}
$('#techChips').addEventListener('click', e => { const b = e.target.closest('[data-tech]'); if (!b) return; S.tech = +b.dataset.tech; save(); renderBreatheSetup(); });
$('#lenChips').addEventListener('click', e => { const b = e.target.closest('[data-len]'); if (!b) return; S.brLen = +b.dataset.len; save(); renderBreatheSetup(); });
$('#brStart').addEventListener('click', startBreathe);
const CUE = { in: 'Breathe in', hold: 'Hold', out: 'Breathe out', sip: 'Sip in', rest: 'Rest' };
function startBreathe() {
  const t = D.techniques[S.tech], rounds = Math.max(1, Math.floor(S.brLen * 60 / cycleLen(t)));
  brRun = { t, rounds, round: 1, step: -1, end: 0, left: 0, paused: false, total: rounds * cycleLen(t), started: Date.now(), elapsed: 0, lastWhole: null, full: false };
  $('#brName').textContent = t.name; $('#brCounts').textContent = t.counts;
  if (!$('#wind').firstChild) $('#wind').innerHTML = A.wind;
  showBreathe('run'); renderChick(true); $('#brPause').textContent = 'Pause';
  nextPhase();
}
function nextPhase() {
  const r = brRun; r.step++;
  if (r.step >= r.t.steps.length) { r.step = 0; r.round++; }
  if (r.round > r.rounds) return finishBreathe();
  const [kind, secs] = r.t.steps[r.step];
  r.left = secs; r.end = Date.now() + secs * 1000; r.lastWhole = null; r.kind = kind; r.secs = secs;
  softBeep();
  if (kind === 'in' || kind === 'sip') r.full = true; if (kind === 'out') r.full = false;
  const svg = $('#chickBtn svg');
  if (svg) {
    const cls = kind === 'in' ? 'p-in' : kind === 'sip' ? 'p-sip' : kind === 'out' ? 'p-out' : (r.full ? 'p-full' : 'p-empty');
    svg.setAttribute('class', 'k bj ' + cls); svg.style.setProperty('--pd', secs + 's');
  }
  windPhase(kind, secs);
  const pz = $('#brPacer .pacer-in'); if (pz) { pz.style.transitionDuration = secs + 's'; pz.style.transform = (kind === 'in' || kind === 'sip') ? 'scale(1)' : kind === 'out' ? 'scale(.62)' : (r.full ? 'scale(1)' : 'scale(.62)'); }
  $('#brRound').textContent = `Round ${r.round} of ${r.rounds}`;
  tickBreathe();
}
let windAnims = [];
function windPhase(kind, secs) {
  windAnims.forEach(a => a.cancel()); windAnims = [];
  const w = $('#wind'); if (!w) return; const ms = secs * 1000;
  const gusts = w.querySelectorAll('.gust,.dash'), clouds = w.querySelector('.wn-clouds');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { gusts.forEach(g => g.style.strokeDashoffset = '0'); return; }
  if (kind === 'in' || kind === 'sip') {
    gusts.forEach((g, i) => windAnims.push(g.animate([{ strokeDashoffset: -100, opacity: 1 }, { strokeDashoffset: 100, opacity: 1 }], { duration: ms, delay: i * 120, fill: 'forwards', easing: 'ease-in-out' })));
    if (clouds) windAnims.push(clouds.animate([{ transform: 'translateX(8px) scale(1.04)' }, { transform: 'translateX(-10px) scale(.92)' }], { duration: ms, fill: 'forwards', easing: 'ease-in-out' }));
  } else if (kind === 'out') {
    gusts.forEach((g, i) => windAnims.push(g.animate([{ strokeDashoffset: 100, opacity: 1 }, { strokeDashoffset: -100, opacity: 1 }], { duration: ms, delay: i * 120, fill: 'forwards', easing: 'ease-in-out' })));
    if (clouds) windAnims.push(clouds.animate([{ transform: 'translateX(-10px) scale(.92)' }, { transform: 'translateX(8px) scale(1.04)' }], { duration: ms, fill: 'forwards', easing: 'ease-in-out' }));
  } else {
    gusts.forEach(g => windAnims.push(g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: Math.min(800, ms), fill: 'forwards' })));
  }
}
function tickBreathe() {
  const r = brRun; if (!r) return;
  const left = r.paused ? r.left : (r.end - Date.now()) / 1000;
  const whole = Math.max(1, Math.ceil(left));
  if (whole !== r.lastWhole) { r.lastWhole = whole; bubble(`${CUE[r.kind]} · ${whole}`); $('#brCue').textContent = CUE[r.kind]; $('#brNum').textContent = whole; }
  const done = r.t.steps.slice(0, r.step).reduce((a, [, s]) => a + s, 0) + (r.round - 1) * cycleLen(r.t) + (r.secs - Math.max(0, left));
  const lt = mmss(r.total - done).split(':'); $('#brLeft').innerHTML = lt[0] + '<span class="sec">:' + lt[1] + '</span> left';
  if (!r.paused && left <= 0) nextPhase();
}
$('#brPause').addEventListener('click', () => {
  const r = brRun; if (!r) return;
  if (r.paused) { r.end = Date.now() + r.left * 1000; r.paused = false; $('#brPause').textContent = 'Pause'; windAnims.forEach(a => a.play()); }
  else { r.left = (r.end - Date.now()) / 1000; r.paused = true; $('#brPause').textContent = 'Resume'; windAnims.forEach(a => a.pause()); bubble('Paused'); }
});
$('#brStop').addEventListener('click', () => { stopBreathe(); showBreathe('setup'); bubble('Ready when you are'); renderChick(true); });
function stopBreathe() { brRun = null; windAnims.forEach(a => a.cancel()); windAnims = []; }
function finishBreathe() { countToday(); S.breatheDone = (S.breatheDone || 0) + 1; save(); checkRewards(); stopBreathe(); chime(); pushNudge(); showBreathe('setup'); bubble('Nice work!'); celebrate(); }

/* ---------- PECK THE SEEDS (break game) ---------- */
let game = null;
function openGame(from) {
  game = { from, prevScreen: screen, score: 0, end: 0, running: false, seeds: [], spawn: 0, timer: 0 };
  $('#' + screen).hidden = true; $('#desk').hidden = true; $('#game').hidden = false;
  $('#gScore').textContent = 0; gTime(60); $('#gBest').textContent = S.best || 0;
  $('#gStart').hidden = false; $('#gStart').textContent = 'Start'; $('#gSkip').textContent = 'Skip';
  $('#gameHelp').textContent = 'Tap a seed and he hops over to peck it. Gold seeds are worth 3!';
  bubble('Feeling a little peckish?');
  const prev = screen; screen = 'game'; document.body.dataset.screen = 'game'; renderChick(); screen = 'game'; game.prevScreen = prev;
}
$('#stGame').addEventListener('click', () => openGame('study'));
$('#sdGame').addEventListener('click', () => openGame('stretch'));
$('#gStart').addEventListener('click', () => {
  if (!game) return;
  if (!game.running && game.end && Date.now() > game.end) { const f = game.from; endGame(true); openGame(f); }
  startGame();
});
$('#gSkip').addEventListener('click', () => endGame());
function startGame() {
  const g = game; $('#bubble').style.opacity = 0; g.running = true; g.score = 0; g.end = Date.now() + 60000; $('#gStart').hidden = true; $('#gScore').textContent = 0;
  g.spawn = setInterval(spawnSeed, gField() ? 520 : 850); spawnSeed(); spawnSeed(); if (gField()) { for (let i = 0; i < 6; i++) spawnSeed(); }
  g.timer = setInterval(() => {
    const left = Math.max(0, Math.ceil((g.end - Date.now()) / 1000)); gTime(left);
    const now = Date.now();
    g.seeds = g.seeds.filter(s => { if (now > s.until) { s.el.remove(); return false; } return true; });
    if (left <= 0) finishGame();
  }, 200);
}
function gTime(n) { $('#gTime').innerHTML = Math.floor(n / 60) + ':<span class="sec">' + String(n % 60).padStart(2, '0') + '</span>'; }
// Phone: seeds are scattered all over the dashed field, like the design board
const gField = () => { const f = $('#gameField'); return f && f.offsetWidth ? f : null; };
function spawnSeed() {
  const g = game, F = gField(); if (!g || !g.running || g.seeds.length >= (F ? 13 : 6)) return;
  const gold = Math.random() < .13, el = document.createElement('button');
  const P = document.body.classList.contains('portrait');
  let x = P ? 110 + Math.random() * 520 : 30 + Math.random() * 450, y = P ? 470 + Math.random() * 110 : 600 + Math.random() * 150;
  if (F) { x = F.offsetLeft + 16 + Math.random() * (F.offsetWidth - 90); y = F.offsetTop + 16 + Math.random() * (F.offsetHeight - 260); }
  el.className = 'seed' + (gold ? ' gold' : ''); el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.setProperty('--r', Math.round(Math.random() * 80 - 40) + 'deg');
  el.setAttribute('aria-label', gold ? 'Gold seed, worth 3' : 'Seed');
  el.innerHTML = '<svg viewBox="0 0 20 26" aria-hidden="true"><path d="M10 2 C16 8 17 18 10 24 C3 18 4 8 10 2Z"/></svg>';
  const s = { el, x, gold, until: Date.now() + 4200 + Math.random() * 1500 }; g.seeds.push(s);
  el.addEventListener('pointerdown', e => { e.preventDefault(); peck(s); });
  $('#seedField').appendChild(el);
}
function peck(s) {
  const g = game; if (!g || !g.running) return;
  g.seeds = g.seeds.filter(x => x !== s);
  const pts = s.gold ? 3 : 1; g.score += pts; $('#gScore').textContent = g.score;
  tone(s.gold ? 988 : 784, .12, .12);
  const pop = document.createElement('div'); pop.className = 'plus'; pop.textContent = '+' + pts; pop.style.left = s.el.style.left; pop.style.top = s.el.style.top;
  $('#seedField').appendChild(pop); setTimeout(() => pop.remove(), 700); s.el.remove();
  const F = gField(), cx = F ? F.offsetLeft + F.offsetWidth / 2 - 14 : document.body.classList.contains('portrait') ? 400 : 292;
  const lim = F ? F.offsetWidth / 2 - 110 : 190;
  const dx = document.body.classList.contains('portrait') ? Math.max(-lim, Math.min(lim, s.x + 14 - cx)) : Math.max(-140, Math.min(50, s.x + 14 - cx));
  const cb = $('#chickBtn'); cb.style.transform = `translateX(${dx}px)`;
  clearTimeout(overrideTimer); overrideMode = 'jump'; renderChick();
  overrideTimer = setTimeout(() => { overrideMode = null; renderChick(); }, 700);
}
function finishGame() {
  const g = game; clearInterval(g.spawn); clearInterval(g.timer); g.running = false;
  g.seeds.forEach(s => s.el.remove()); g.seeds = [];
  const best = g.score > (S.best || 0); if (best) { S.best = g.score; save(); }
  $('#gBest').textContent = S.best || 0; $('#chickBtn').style.transform = '';
  $('#gameHelp').textContent = best ? `New best: ${g.score} seeds!` : `You pecked ${g.score} seeds.`;
  $('#gStart').hidden = false; $('#gStart').textContent = 'Play again'; $('#gSkip').textContent = 'Done';
  $('#bubble').style.opacity = ''; bubble('Egg-cellent pecking!'); celebrate();
}
function endGame(silent) {
  const g = game; if (!g) return; clearInterval(g.spawn); clearInterval(g.timer);
  g.seeds.forEach(s => s.el.remove()); $('#seedField').innerHTML = ''; $('#chickBtn').style.transform = ''; $('#bubble').style.opacity = '';
  game = null; $('#game').hidden = true;
  if (silent) return;
  screen = g.prevScreen; document.body.dataset.screen = screen; $('#' + screen).hidden = false; $('#desk').hidden = screen !== 'study';
  if (screen === 'study' && stRun) bubble('Nest time, take a break.');
  renderChick(true);
}

/* ---------- OUR CHICK ---------- */
function renderOurChick() {
  const n = totalDays(), st = stageFor(n), next = D.stages.find(s => s.days > n);
  $('#ocStage').innerHTML = chickSVG(st.key, EGG_MODE[st.key] || '', { wear: false, label: 'Growth stage: ' + st.name });
  $('#ocCaption').textContent = st.key === 'rooster' ? `A proud rooster, ${n} days strong` : st.caption;
  $('#ocDays').textContent = n; $('#ocStreak').textContent = streak(); $('#ocBest').textContent = bestStreak();
  if (next) { $('#ocNext').hidden = false; $('#ocBar').parentNode.hidden = false; $('#ocNext').textContent = `${next.days - n} more stretch day${next.days - n === 1 ? '' : 's'} until he’s ${next.name}`; $('#ocBar').style.width = Math.min(100, (n - st.days) / (next.days - st.days) * 100) + '%'; }
  else { $('#ocNext').hidden = true; $('#ocBar').parentNode.hidden = true; }
  const c = credits(), nxt = A.rewards.find(r => r.day > c), prev = [...A.rewards].reverse().find(r => r.day <= c);
  const icon = r => { const [x, y, w, h] = r.box, p = 3; return `<svg viewBox="${x - p} ${y - p} ${w + 2 * p} ${h + 2 * p}" aria-hidden="true">${r.art}</svg>`; };
  if (nxt) {
    const from = prev ? prev.day : 0, need = nxt.day - c, steps = nxt.day - from;
    $('#ocOutfit').innerHTML = `<div class="no-icon">${icon(nxt)}</div><div class="no-text"><b>Next: ${esc(nxt.name)}</b><span>${need} more stretch day${need === 1 ? '' : 's'}</span>
      <div class="no-dots">${Array.from({ length: steps }, (_, i) => `<i class="${i < c - from ? 'on' : ''}"></i>`).join('')}</div><small>3 study sessions or 5 breathing sessions also count as a day.</small></div>`;
  } else $('#ocOutfit').innerHTML = `<div class="no-text"><b>Every outfit unlocked!</b><span>Seasonal items still come each month.</span></div>`;
  const worn = Object.entries(S.wear).map(([spot, key]) => key && ITEMS.find(r => r.key === key)).filter(r => r && isOpen(r));
  $('#ocWearing').innerHTML = worn.length ? worn.map(r => `<button class="wchip" data-off="${r.spot}" aria-label="Take off ${esc(r.name)}">${icon(r)}${esc(r.name)} <b aria-hidden="true">×</b></button>`).join('') : '<span class="note">Nothing yet. Pick something below!</span>';
  const mo = new Date().getMonth() + 1, tabs = [['head', 'Head'], ['face', 'Face'], ['neck', 'Neck'], ['pin', 'Pins'], ['bg', 'Extras'], ['season', '❄ ' + MONTHS[mo - 1]]];
  const tab = tabs.some(t => t[0] === S.closetTab) ? S.closetTab : 'head';
  $('#ocTabs').innerHTML = tabs.map(([k, t]) => `<button class="chip${k === tab ? ' on' : ''}${k === 'season' ? ' sea' : ''}" role="tab" aria-selected="${k === tab}" data-tab="${k}">${t}</button>`).join('');
  const unlocked = A.rewards.filter(r => c >= r.day).length + Object.keys(S.season).length;
  $('#ocCount').textContent = `${unlocked} of ${ITEMS.length}`;
  let list = tab === 'season' ? SEA.slice().sort((a, b) => ((a.month - mo + 12) % 12) - ((b.month - mo + 12) % 12)) : A.rewards.filter(r => r.spot === tab);
  $('#ocSeason').hidden = tab !== 'season';
  if (tab === 'season') $('#ocSeason').innerHTML = `<b>${MONTHS[mo - 1]} special:</b> stretch ${SEASON_NEED} days this month · ${Math.min(monthDays(), SEASON_NEED)} of ${SEASON_NEED}${monthDays() >= SEASON_NEED ? ' ✓' : ''}. Earned items are yours to keep.`;
  $('#closet').classList.toggle('sea-grid', tab === 'season');
  $('#closet').innerHTML = list.map(r => {
    const open = isOpen(r), on = S.wear[r.spot] === r.key, now = r.month === mo;
    const tag = open ? '' : r.month ? (now ? `${Math.max(0, SEASON_NEED - monthDays())} more` : MONTHS[r.month - 1]) : `${r.day - c} more`;
    return `<button class="item${on ? ' on' : ''}${open ? '' : ' locked'}${r.month ? ' sea' : ''}" data-item="${r.key}" aria-pressed="${on}" aria-label="${esc(r.name)}${open ? '' : r.month ? ', earn it in ' + MONTHS[r.month - 1] : ', ' + (r.day - c) + ' more stretch days'}"${open ? '' : ' aria-disabled="true"'}>${icon(r)}${tag ? `<small>${tag}</small>` : ''}</button>`;
  }).join('');
  $('#ocBadges').innerHTML = BADGES.map(([k, name, mark]) => `<span class="badge${S.badges.includes(k) ? ' on' : ''}" title="${esc(name)}" aria-label="${esc(name)}${S.badges.includes(k) ? ', earned' : ', not yet'}">${mark}</span>`).join('');
}
$('#ocTabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; S.closetTab = b.dataset.tab; save(); renderOurChick(); });
$('#ocWearing').addEventListener('click', e => { const b = e.target.closest('[data-off]'); if (!b) return; S.wear[b.dataset.off] = null; save(); renderOurChick(); renderChick(); });
$('#closet').addEventListener('click', e => {
  const b = e.target.closest('[data-item]'); if (!b) return;
  const r = ITEMS.find(x => x.key === b.dataset.item);
  if (!isOpen(r)) { bubble(r.month ? (r.month === new Date().getMonth() + 1 ? `Stretch ${SEASON_NEED} days this month to earn it!` : `That one comes back in ${MONTHS[r.month - 1]}!`) : `${r.day - credits()} more stretch days for that one!`); return; }
  S.wear[r.spot] = S.wear[r.spot] === r.key ? null : r.key; save();
  if (S.wear[r.spot]) bubble(r.pun);
  renderOurChick(); renderChick();
});

/* ---------- Share card: a picture of your chick in his outfit ---------- */
async function shareChick() {
  const n = totalDays(), st = stageFor(n), W = 1080, H = 1350;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.fillStyle = '#F6F4EE'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(143,180,227,.45)'; g.lineWidth = 3; for (let y = 60; y < H; y += 54) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = '#E9A3A3'; g.beginPath(); g.moveTo(90, 0); g.lineTo(90, H); g.stroke();
  try { await document.fonts.load('700 80px Fredoka'); await document.fonts.load('600 40px Nunito'); } catch (e) {}
  g.save(); g.translate(W / 2, 270); g.rotate(-0.02); g.fillStyle = '#FFFFFF'; g.shadowColor = 'rgba(30,34,48,.15)'; g.shadowBlur = 24; g.shadowOffsetY = 10; g.fillRect(-400, 0, 800, 800); g.restore();
  g.save(); g.translate(W / 2, 262); g.rotate(-0.03); g.fillStyle = 'rgba(245,214,94,.95)'; g.fillRect(-120, -26, 240, 52); g.restore();
  const svg = chickSVG(st.key, 'idle', { backdrop: true }).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="760" ').replace('viewBox="4 12 112 112"', 'viewBox="-28 4 176 140"');
  const img = new Image(); img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  await new Promise(r => { img.onload = r; img.onerror = r; });
  try { g.drawImage(img, W / 2 - 450, 290, 900, 760); } catch (e) {}
  g.fillStyle = '#1E2230'; g.textAlign = 'center'; g.font = '700 84px Fredoka, Nunito, sans-serif'; g.fillText('Meet my chick!', W / 2, 180);
  g.font = '600 46px Nunito, sans-serif'; g.fillText(`${n} stretch day${n === 1 ? '' : 's'} · ${streak()}-day streak`, W / 2, 1150);
  g.fillStyle = '#D33A40'; g.font = '700 48px Fredoka, Nunito, sans-serif'; g.fillText('CluckYeah · stretch, study, breathe', W / 2, 1240);
  g.fillStyle = '#5A5E6B'; g.font = '600 34px Nunito, sans-serif'; g.fillText('itsmejeki.github.io/cluckyeah', W / 2, 1295);
  const blob = await new Promise(r => cv.toBlob(r, 'image/png')); if (!blob) return;
  const file = new File([blob], 'my-cluckyeah-chick.png', { type: 'image/png' });
  const text = 'Meet my CluckYeah chick! Stretch, study, breathe: https://itsmejeki.github.io/cluckyeah/';
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'My CluckYeah chick', text }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); toast('Picture saved to your downloads', 2600);
}
$('#shareChick').addEventListener('click', shareChick);

checkRewards(true);

/* ---------- Weather menu ---------- */
function wxButtons() { return ['auto', 'sunny', 'rain', 'storm', 'snow'].map(k => `<button class="chip${manualWx() === k ? ' on' : ''}" data-wx="${k}">${WX_NAMES[k]}</button>`).join(''); }
function buildWxChoices() { $('#wxChoices').innerHTML = wxButtons(); $('#wxChoices2').innerHTML = wxButtons(); }
function popAt(m, el, alignLeft) {
  const r = el.getBoundingClientRect(); m.hidden = false;
  m.style.top = (r.bottom + 10) + 'px';
  m.style.left = Math.max(10, Math.min(innerWidth - m.offsetWidth - 10, alignLeft ? r.left : r.right - m.offsetWidth)) + 'px';
}
function openWx(e) { e.stopPropagation(); const m = $('#wxMenu'); buildWxChoices(); $('#themeMenu').hidden = true; if (!m.hidden) { m.hidden = true; return; } popAt(m, e.currentTarget, e.currentTarget.id === 'wxLine'); }
$('#wxBtn').addEventListener('click', openWx); $('#wxLine').addEventListener('click', openWx);
$('#themeBtn').addEventListener('click', e => { e.stopPropagation(); const m = $('#themeMenu'); $('#wxMenu').hidden = true; if (!m.hidden) { m.hidden = true; return; } renderThemePickers(); popAt(m, e.currentTarget); });
document.addEventListener('click', e => { if (!e.target.closest('#themeMenu') && !e.target.closest('#themeBtn')) $('#themeMenu').hidden = true; });
$('#themeChoices2').addEventListener('click', e => { const b = e.target.closest('[data-theme-pick]'); if (!b) return; pickTheme(b.dataset.themePick); });
$('#themeAuto2').addEventListener('change', e => { S.themeAuto = e.target.checked; save(); applyColors(); renderThemePickers(); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-wx]'); if (b) { setWx(b.dataset.wx); $('#wxMenu').hidden = true; return; }
  if (!e.target.closest('#wxMenu')) $('#wxMenu').hidden = true;
});

/* ---------- Settings ---------- */
function renderSettings() {
  renderThemePickers();
  $('#bgChoices').innerHTML = `<button class="chip${S.bg === 'photos' ? ' on' : ''}" data-bg="photos">Photos</button>` +
    D.plainColors.map(([n, c]) => `<button class="swatch${S.bg === c ? ' on' : ''}" data-bg="${c}" style="background:${c}" aria-label="${n}"></button>`).join('');
  $('#fontChoices').innerHTML = D.fonts.map(f => `<button class="font-opt${S.font === f ? ' on' : ''}" data-font="${f}" style="font-family:'${f}';font-weight:${D.fontWeight[f]}"><b>${f}</b><span>2:47 · Cluck yeah!</span></button>`).join('');
  buildWxChoices();
  $('#h24').checked = S.h24; $('#sound').checked = S.sound; $('#nudgeOn').checked = S.nudges; $('#remindAt').value = S.remindAt;
  $('#locName').textContent = (S.wxLoc || defaults.wxLoc).name;
  $('#saverChoices').innerHTML = [['auto', 'Auto (low battery)'], ['on', 'On'], ['off', 'Off']].map(([k, l]) => `<button class="chip${S.saver === k ? ' on' : ''}" data-saver="${k}">${l}</button>`).join('');
}
$('#saverChoices').addEventListener('click', e => { const b = e.target.closest('[data-saver]'); if (!b) return; S.saver = b.dataset.saver; save(); updatePower(); renderSettings(); });
function setLoc(name, lat, lon) { S.wxLoc = { name, lat: +(+lat).toFixed(3), lon: +(+lon).toFixed(3) }; S.lastWx = null; save(); renderSettings(); fetchWeather(); }
$('#locHere').addEventListener('click', () => {
  if (!navigator.geolocation) { $('#locMsg').textContent = 'This tablet can’t share its location.'; return; }
  $('#locMsg').textContent = 'Finding you…';
  navigator.geolocation.getCurrentPosition(p => { setLoc('This tablet', p.coords.latitude, p.coords.longitude); $('#locMsg').textContent = 'Got it!'; },
    () => { $('#locMsg').textContent = 'Location wasn’t allowed. Type a city instead.'; }, { timeout: 15000 });
});
$('#locSet').addEventListener('click', async () => {
  const q = $('#locCity').value.trim(); if (!q) return;
  $('#locMsg').textContent = 'Looking…';
  try {
    const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&name=' + encodeURIComponent(q.split(',')[0]));
    const j = await r.json(); const g = j.results && j.results[0];
    if (!g) { $('#locMsg').textContent = 'Couldn’t find that city.'; return; }
    setLoc(g.name + (g.admin1 ? ', ' + g.admin1 : ''), g.latitude, g.longitude); $('#locCity').value = ''; $('#locMsg').textContent = 'Set!';
  } catch (e) { $('#locMsg').textContent = 'Needs internet to look up a city.'; }
});
$('#exportBtn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify({ app: 'CluckYeah', saved: new Date().toISOString(), data: S }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'cluckyeah-progress-' + dayKey(new Date()) + '.json';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  $('#backupMsg').textContent = 'Saved to your Downloads.';
});
$('#importBtn').addEventListener('click', () => $('#importFile').click());
$('#importFile').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const j = JSON.parse(await f.text()); const d = j && j.app === 'CluckYeah' ? j.data : j;
    if (!d || !Array.isArray(d.log)) throw new Error('not a backup');
    if (!confirm(`Load this backup? It has ${d.log.length} stretch days and replaces what’s on this tablet now.`)) return;
    S = Object.assign({}, defaults, d); S.wear = Object.assign({}, defaults.wear, d.wear); save();
    $('#backupMsg').textContent = 'Progress loaded!';
    themeKey = ''; applyFont(); applyTheme(); renderSettings(); go(screen === 'game' ? 'home' : screen);
  } catch (err) { $('#backupMsg').textContent = 'That file isn’t a CluckYeah backup.'; }
});
$('#setBtn').addEventListener('click', () => { renderSettings(); $('#sheetWrap').hidden = false; });
$('#setDone').addEventListener('click', () => { $('#sheetWrap').hidden = true; });
$('#sheetWrap').addEventListener('click', e => { if (e.target.id === 'sheetWrap') $('#sheetWrap').hidden = true; });
$('#bgChoices').addEventListener('click', e => { const b = e.target.closest('[data-bg]'); if (!b) return; S.bg = b.dataset.bg; save(); themeKey = ''; applyTheme(); renderSettings(); });
$('#customColor').addEventListener('input', e => { S.bg = e.target.value; save(); themeKey = ''; applyTheme(); renderSettings(); });
$('#fontChoices').addEventListener('click', e => { const b = e.target.closest('[data-font]'); if (!b) return; S.font = b.dataset.font; save(); applyFont(); renderSettings(); });
$('#h24').addEventListener('change', e => { S.h24 = e.target.checked; save(); refreshClock(); });
$('#sound').addEventListener('change', e => { S.sound = e.target.checked; save(); });
$('#nudgeOn').addEventListener('change', e => { S.nudges = e.target.checked; if (S.nudges) planNudge(); else endNudge(); save(); });
$('#remindAt').addEventListener('change', e => { S.remindAt = e.target.value || '10:00'; save(); refreshHome(); });
$('#testBeep').addEventListener('click', () => { const was = S.sound; S.sound = true; chime(); S.sound = was; });

/* ---------- Full screen ---------- */
$('#fsBtn').addEventListener('click', () => {
  const d = document;
  if (!d.fullscreenElement) (d.documentElement.requestFullscreen || d.documentElement.webkitRequestFullscreen || (() => {})).call(d.documentElement);
  else (d.exitFullscreen || d.webkitExitFullscreen).call(d);
});

/* ---------- Welcome tour and About & help ---------- */
const APP_VERSION = '1.1';
$('#appVersion').textContent = 'version ' + APP_VERSION;
const TOUR = [
  { t: 'Meet your chick', x: 'He keeps you company at your desk. <b>Tap him</b> and he jumps!', m: 'wave' },
  { t: 'Stretch, Study, Breathe', x: '<b>Stretch:</b> pick how your day feels for a ready routine, and he stretches with you. <b>Study:</b> a focus timer with breaks. <b>Breathe:</b> five calming techniques.', m: 'p-open' },
  { t: 'He grows with you', x: 'Stretch once a day and he grows from an <b>egg</b> to a <b>chick</b> to a proud <b>rooster</b>. New outfits come on day 1, 3 and 5, then every 5 stretch days, and study and breathing sessions help too. A missed day never takes progress away.', m: 'celebrate' },
  { t: 'Little nudges', x: 'Now and then he chirps a gentle reminder to <b>breathe</b> or <b>stretch</b>. Never at night. To close the app, tap <b>×</b> or press back twice.', m: 'nudge' }
];
let tourAt = 0;
function showTour(i = 0) {
  tourAt = i; const c = TOUR[i];
  $('#tourStep').textContent = `${i + 1} of ${TOUR.length}`;
  $('#tourTitle').textContent = c.t; $('#tourText').innerHTML = c.x;
  $('#tourDots').innerHTML = TOUR.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
  $('#tourBack').hidden = i === 0; $('#tourNext').textContent = i === TOUR.length - 1 ? 'Let’s go!' : 'Next';
  const st = stageFor(totalDays()).key;
  $('#tourChick').innerHTML = chickSVG(EGGS.includes(st) ? 'growing' : st, c.m, { label: 'The chick' });
  $('#tour').hidden = false; endNudge(true);
}
function endTour() { $('#tour').hidden = true; if (!S.toured) { S.toured = true; save(); } }
$('#tourNext').addEventListener('click', () => { if (tourAt < TOUR.length - 1) showTour(tourAt + 1); else endTour(); });
$('#tourBack').addEventListener('click', () => { if (tourAt > 0) showTour(tourAt - 1); });
$('#tourSkip').addEventListener('click', endTour);
$('#tourBtn').addEventListener('click', () => { $('#sheetWrap').hidden = true; showTour(0); });
function renderThemePickers() {
  const html = THEMES.map(([k, n, p, t2, t3]) => `<button class="tswatch${(S.theme || 'honey') === k ? ' on' : ''}" data-theme-pick="${k}" aria-pressed="${(S.theme || 'honey') === k}"><i style="background:${p};--t2:${t2};--t3:${t3}"></i>${n}</button>`).join('');
  $('#themeChoices').innerHTML = html; $('#themeChoices2').innerHTML = html;
  $('#themeAuto').checked = $('#themeAuto2').checked = S.themeAuto !== false;
}
function pickTheme(k) { S.theme = k; save(); applyColors(); renderThemePickers(); if (S.themeAuto !== false && darkMQ.matches && k !== 'midnight') toast('Your phone is in dark mode, so Midnight shows. Turn off “Match my phone” to use this one.', 4200); }
$('#themeChoices').addEventListener('click', e => { const b = e.target.closest('[data-theme-pick]'); if (!b) return; pickTheme(b.dataset.themePick); });
$('#themeAuto').addEventListener('change', e => { S.themeAuto = e.target.checked; save(); applyColors(); renderThemePickers(); });
$('#aboutBtn').addEventListener('click', () => { $('#sheetWrap').hidden = true; $('#about').hidden = false; });
$('#aboutDone').addEventListener('click', () => { $('#about').hidden = true; });
$('#aboutTour').addEventListener('click', () => { $('#about').hidden = true; showTour(0); });
$('#about').addEventListener('click', e => { if (e.target.id === 'about') $('#about').hidden = true; });

/* ---------- Close button and the phone's back button ---------- */
// Only in the installed app (Google Play or home screen). In a browser tab, the tab's own X closes it.
const installed = matchMedia('(display-mode: fullscreen), (display-mode: standalone), (display-mode: minimal-ui)').matches || document.referrer.startsWith('android-app://') || navigator.standalone === true;
let toastTimer = 0;
function toast(t, ms = 2000) { $('#toastText').textContent = t; $('#toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('#toast').hidden = true; }, ms); }
const isAndroid = /Android/i.test(navigator.userAgent);
const HOME_INTENT = 'intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.HOME;launchFlags=0x10000000;end';
function exitApp() {
  if (isAndroid) {
    // Android won't let a page close its app, so jump to the home screen right inside the tap
    // App 1.1 closes itself through cluckyeah://close; older installs fall back to the home screen
    location.href = document.referrer.startsWith('android-app://') ? 'intent://close#Intent;scheme=cluckyeah;package=com.thejekistudio.cluckyeah;S.browser_fallback_url=' + encodeURIComponent(HOME_INTENT) + ';end' : HOME_INTENT;
  } else {
    try { window.close(); } catch (e) {}   // installed on a computer: the window can close itself
  }
  // Still here? Say how to close, instead of asking again
  setTimeout(() => { if (document.visibilityState === 'visible') toast(isAndroid ? 'Press back twice, or swipe up, to close' : 'Close this window to exit', 3500); }, 700);
}
$('#closeBtn').addEventListener('click', exitApp);   // one tap, no confirm
if (installed) {
  $('#closeBtn').hidden = false;
  // A spare history step so the back button lands here instead of leaving the app
  history.replaceState({ cy: 'root' }, ''); history.pushState({ cy: 'top' }, '');
  let backArmed = 0, refill = 0;
  addEventListener('popstate', () => {
    clearTimeout(refill);
    const again = () => history.pushState({ cy: 'top' }, '');
    if (!$('#tour').hidden) { endTour(); return again(); }                             // close the tour
    if (!$('#about').hidden) { $('#about').hidden = true; return again(); }           // close About
    if (!$('#sheetWrap').hidden) { $('#sheetWrap').hidden = true; return again(); }   // close Settings first
    if (game) { endGame(); return again(); }                                          // leave the game
    if (screen !== 'home') { go('home'); return again(); }                            // back to the clock
    // On Home: press back twice within 2 seconds to exit
    backArmed = Date.now(); toast('Press back again to exit');
    refill = setTimeout(() => { if (history.state && history.state.cy === 'root') again(); }, 2000);
  });
}

/* ---------- Main tick ---------- */
let lastMinute = -1;
function tick() {
  refreshClock();
  const m = new Date().getMinutes();
  if (m !== lastMinute) { lastMinute = m; applyTheme(); if (screen === 'home') { refreshHome(); checkAsk(); } checkNudge(); renderChick(); }
}
setInterval(tick, 1000);
setInterval(() => { tickStretch(); tickStudy(); tickBreathe(); }, 200);

/* ---------- Opening: egg wobbles, cracks, the chick springs out ---------- */
function opening() {
  const op = $('#opening'), box = $('#opChick'), title = $('.op-title');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let done = false, timers = [];
  const end = () => { if (done) return; done = true; timers.forEach(clearTimeout); op.classList.add('out'); setTimeout(() => { op.remove(); if (!S.toured) showTour(0); }, 500); };
  op.addEventListener('click', end);
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  const egg = '<svg viewBox="4 12 112 112" overflow="visible" class="k">' + A.stages.egg + '</svg>';
  const crack = '<svg viewBox="4 12 112 112" overflow="visible" class="k">' + A.stages.cracking + '</svg>';
  if (reduce) { box.innerHTML = '<svg viewBox="4 12 112 112" overflow="visible" class="k">' + SHADOW + A.stages.tiny + '</svg>'; title.classList.add('show'); at(1500, end); return; }
  box.innerHTML = egg; box.firstChild.style.transformOrigin = '50% 90%'; box.firstChild.classList.add('op-wobble');
  at(1400, () => { box.innerHTML = crack; });
  at(1800, () => { box.firstChild.classList.add('op-pop'); });
  at(2300, () => { box.innerHTML = crack.replace('class="k"', 'class="k hide-top op-fade"') + '<svg viewBox="4 12 112 112" overflow="visible" class="k op-spring">' + SHADOW + A.stages.tiny + '</svg>'; });
  at(3000, () => title.classList.add('show'));
  at(4300, end);
}

/* ---------- Start ---------- */
applyFont(); applyTheme(); refreshClock();
{ const g = new URLSearchParams(location.search).get('go'); go(['stretch', 'study', 'breathe'].includes(g) ? g : 'home'); }
opening(); fetchWeather(); updatePower();
// He keeps moving: every few seconds a little reaction (a hop, a wiggle, a look around, a wave, a preen...)
const REACT_BODY = ['r-hop', 'r-wiggle', 'r-look', 'r-flip', 'r-bounce'], REACT_MODE = ['wave', 'preen', 'jump', 'celebrate', 'crow'];
function react() {
  const btn = $('#chickBtn'); if (!btn || document.hidden || document.body.classList.contains('saver') || overrideMode) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || brRun || screen === 'game') return;
  const egg = EGGS.includes(stageFor(totalDays()).key);
  if (!egg && Math.random() < 0.4) { const m = REACT_MODE[Math.floor(Math.random() * REACT_MODE.length)]; overrideMode = m; renderChick(); clearTimeout(overrideTimer); overrideTimer = setTimeout(() => { overrideMode = null; renderChick(); }, 2600); return; }
  const list = egg ? ['r-wiggle', 'r-hop', 'r-bounce'] : REACT_BODY, c = list[Math.floor(Math.random() * list.length)];
  const svg = btn.querySelector('svg'); if (!svg) return;
  svg.classList.remove(...REACT_BODY); void svg.getBoundingClientRect(); svg.classList.add(c);
  setTimeout(() => svg.classList.remove(c), 1400);
}
(function loop() { setTimeout(() => { react(); loop(); }, 6000 + Math.random() * 7000); })();

// "N today!" note on the phone Home: sessions finished today (stretch, study, breathe)
function countToday() { const d = new Date().toDateString(); if (!S.todayN || S.todayN.d !== d) S.todayN = { d, n: 0 }; S.todayN.n++; save(); showToday(); }
function showToday() { const e = document.getElementById('todayN'); if (!e) return; const t = S.todayN && S.todayN.d === new Date().toDateString() ? S.todayN.n : 0; e.textContent = t ? t + ' today!' : ''; }
showToday(); setInterval(showToday, 60000);
})();

// Screen size readout in About, so the board's phone mockups can use the exact size of the user's phone
function showScreenInfo(){ const e=document.getElementById('screenInfo'); if(e) e.textContent='Screen: '+innerWidth+' × '+innerHeight+' · zoom '+(devicePixelRatio||1).toFixed(2)+(document.body.classList.contains('tall')?' · tall layout':''); }
addEventListener('resize', showScreenInfo); document.getElementById('aboutBtn')?.addEventListener('click', ()=>setTimeout(showScreenInfo,50)); showScreenInfo();

// Phone: one menu button holds Our chick, full screen, settings and close (like the board's phone mockups)
(function(){ const btn=document.getElementById('menuBtn'), m=document.getElementById('topMenu'); if(!btn||!m) return;
  const shut=()=>{ m.hidden=true; btn.setAttribute('aria-expanded','false'); };
  btn.addEventListener('click', e=>{ e.stopPropagation(); document.getElementById('mClose').hidden = document.getElementById('closeBtn').hidden; m.hidden=!m.hidden; btn.setAttribute('aria-expanded', String(!m.hidden)); });
  m.addEventListener('click', e=>{ const b=e.target.closest('[data-m]'); if(!b) return; const k=b.dataset.m; shut();
    if(k==='chick') document.getElementById('chickChip').click(); else if(k==='fs') document.getElementById('fsBtn').click(); else if(k==='set') document.getElementById('setBtn').click(); else if(k==='close') document.getElementById('closeBtn').click(); });
  document.addEventListener('click', e=>{ if(!m.hidden && !m.contains(e.target) && e.target!==btn) shut(); });
})();


// Phone: groups of choice chips show as dropdown menus (the chips stay in the page, hidden, and still do the work)
(function () {
  const groups = [
    ['#stretchSetup .row:has(>[data-quick])', 'Pick a time…', true],
    ['#kindChips'], ['#quickLens', null, false, '#ownLen'], ['#breakChips'],
    ['#techChips'], ['#lenChips'], ['#wxChoices2'], ['#saverChoices'], ['#ocTabs'],
    ['#pvActions', 'Choose what to do…', true]
  ];
  const label = c => (c.querySelector('span:not(.ico)') || c).textContent.replace(/\s+/g, ' ').trim() || c.textContent.trim();
  // A picked menu lights up, and the chick answers with a pun about the pick
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const PUNS = {
    'Sat a lot': ['Sat a lot? Let’s un-chair you!', 'Time to get off your nest egg!'],
    'Stiff neck': ['Stiff neck? Let’s neck-st level this!', 'No more turkey neck, let’s loosen up!'],
    'Tight back': ['Tight back? I’ve got your back!', 'Let’s crack that back… gently, no eggs harmed!'],
    'Sore legs': ['Sore legs? Let’s get you hopping again!', 'Drumsticks need love too!'],
    'On my feet': ['On your feet all day? Let’s give them a breather!', 'Happy feet, happy cluck!'],
    'Low energy': ['Low energy? Let’s get you egg-cited!', 'Time to put some pep in your peck!'],
    'Lymph and fascia flow': ['Go with the flow, chick-a-doo!', 'Flowing like a fresh latte!'],
    'Box': ['Box breathing? Let’s think inside the box!', 'Four corners, one calm chick.'],
    '4-7-8': ['4-7-8, breathe and feel great!', 'Counting with you, one feather at a time.'],
    'Belly breathing': ['Belly breaths? Fill that nest!', 'Big belly, big calm. Cluck yeah!'],
    'Coherent': ['Smooth and steady, like a good pour-over.', 'In sync, chick-a-sync!'],
    'Physiological sigh': ['A double sniff and a big sigh. Ahh-mazing!', 'Sigh it out, I’ll sigh with you.'],
    'Study': ['Study time? Egg-cellent choice!', 'Hatch a plan, then study!'],
    'Research': ['Research? Let’s dig for worms of wisdom!', 'Curious chicks find the best seeds.'],
    'Coding': ['Coding? Don’t let the bugs peck you!', 'Let’s hatch some clean code!'],
    'Reading': ['Reading? I’ll be your book-chick!', 'Turn the page, I won’t cheep a word.'],
    'No break': ['No break? Brave chick! I’ll still cheer you on.'],
    'Head': ['Hats off to you… then on again!'], 'Face': ['Looking egg-stra fabulous!'], 'Neck': ['A little neck flair never hurt!'],
    'Pins': ['Pin it to win it!'], 'Extras': ['Extra cute, extra cluck!'],
    'Start this': ['Let’s wing it!', 'Ready, set, stretch!'], 'Use as my routine': ['Saved! This one’s our new nest routine.'], 'My routine': ['Back to our usual flock of stretches.'],
    'Own length': ['Your own length? You rule the roost!']
  };
  const BY_KIND = {
    '#stretchSetup .row:has(>[data-quick])': l => [`${l}? Quick stretch, no yolk!`, `${l} on the clock. Shake those feathers!`],
    '#quickLens': l => [`${l}? Let’s hatch some focus!`, `${l} of study. I’ll keep the nest quiet.`],
    '#breakChips': l => [`${l} break after. Eggs-actly right!`, `A ${l} break? Time to stretch those wings.`],
    '#lenChips': l => [`${l} of breathing? Let’s fluff up our calm!`, `${l}. Slow and steady wins the feather.`],
    '#wxChoices2': l => [`${l}? Feather forecast updated!`], '#saverChoices': l => [`Battery saver: ${l}. Saving my energy for you!`]
  };
  const quip = (sel, l) => { if (!l || !window.cySay) return; const t = PUNS[l] || (BY_KIND[sel] && BY_KIND[sel](l)) || [`${l}? Cluck yeah, good pick!`]; window.cySay(pick(t)); };
  const flash = s => { s.classList.add('picked'); clearTimeout(s._pt); if (s.dataset.oneShot) s._pt = setTimeout(() => s.classList.remove('picked'), 1600); };
  const day = document.getElementById('daySel');
  if (day) day.addEventListener('change', () => { if (day.value) { day.classList.add('picked'); quip('#daySel', day.options[day.selectedIndex].text); } else day.classList.remove('picked'); });
  groups.forEach(([sel, placeholder, oneShot, own]) => {
    const box = document.querySelector(sel); if (!box) return;
    box.classList.add('chips-as-menu');
    const s = document.createElement('select'); s.className = 'rest-sel chip-menu';
    if (oneShot) s.dataset.oneShot = '1';
    const lbl = box.querySelector('.lbl'); s.setAttribute('aria-label', lbl ? lbl.textContent : 'Choose');
    box.insertAdjacentElement('afterend', s);
    const ownEl = own && document.querySelector(own);
    if (ownEl) { s.insertAdjacentElement('afterend', ownEl); ownEl.classList.add('own-menu'); }
    let chips = [];
    const build = () => {
      chips = [...box.querySelectorAll('button.chip, .chip:not(.own)')];
      const on = chips.findIndex(c => c.classList.contains('on'));
      const ownOn = ownEl && ownEl.classList.contains('on');
      s.innerHTML = (placeholder ? `<option value="" disabled>${placeholder}</option>` : '') +
        chips.map((c, i) => `<option value="${i}">${label(c).replace(/[<&]/g, '')}</option>`).join('') +
        (ownEl ? '<option value="own">Own length…</option>' : '');
      s.value = oneShot ? '' : ownOn ? 'own' : on >= 0 ? String(on) : (placeholder ? '' : '0');
      s.hidden = !chips.length;
      if (ownEl) ownEl.classList.toggle('show', !!ownOn);
    };
    s.addEventListener('change', () => {
      const picked = s.value === 'own' ? 'Own length' : (s.options[s.selectedIndex] || {}).text || '';
      if (s.value === 'own') { ownEl.classList.add('on', 'show'); const i = ownEl.querySelector('input'); i && i.focus(); }
      else { const c = chips[+s.value]; if (c) c.click(); }
      flash(s); quip(sel, picked);
      if (oneShot) setTimeout(() => { s.value = ''; }, 300);
    });
    new MutationObserver(build).observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    if (ownEl) new MutationObserver(build).observe(ownEl, { attributes: true, attributeFilter: ['class'] });
    build();
  });
})();

// Phone, study timer: a little Siopao buddy walks around beside the chick, jumps now and then, shows his feelings, and reacts when tapped
(function () {
  const stage = document.getElementById('stage'); if (!stage) return;
  const pal = document.createElement('button');
  pal.id = 'sioPal'; pal.type = 'button'; pal.setAttribute('aria-label', 'Siopao, tap to play');
  pal.innerHTML = '<span class="sp-emote" aria-hidden="true"></span><span class="sp-body"></span>';
  stage.appendChild(pal);
  // Same Siopao as Brew's Cool (js/siopao.js), with his feelings: each emote shows a matching face
  const body = pal.querySelector('.sp-body');
  const face = m => { if (window.BC && BC.sio && BC.sio.art) body.innerHTML = BC.sio.art(m); };
  if (window.BC && BC.sio) face('smile'); else fetch('assets/siopao.svg').then(r => r.text()).then(t => { body.innerHTML = t; }).catch(() => {});
  let back; const feel = (m, ms) => { face(m); clearTimeout(back); back = setTimeout(() => face('smile'), ms || 2200); };
  const emo = pal.querySelector('.sp-emote');
  const EMOTES = [['♥','love'], ['♪','happy'], ['!','excited'], ['?','unsure'], ['✿','cheeky'], ['★','silly'], ['☺','yum'], ['!?','shock']];
  const on = () => (document.body.classList.contains('land') || document.body.classList.contains('tab')) && !document.body.classList.contains('srrun') && document.body.dataset.screen !== 'game' || document.body.classList.contains('tall') && document.body.classList.contains('portrait') &&
    ((document.body.dataset.screen === 'study' && (!document.getElementById('studyRun').hidden || !document.getElementById('studySetup').hidden)) || (document.body.dataset.screen === 'breathe' && !document.getElementById('breatheSetup').hidden) || (document.body.dataset.screen === 'stretch' && !document.getElementById('stretchDone').hidden));
  const calm = () => document.body.classList.contains('saver') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let x = 0.5, busy = false;
  const setX = v => { const dir = v < x ? -1 : 1; x = v; pal.style.setProperty('--sx', x.toFixed(3)); pal.classList.toggle('face-l', dir < 0); };
  const play = (cls, ms) => { pal.classList.add(cls); setTimeout(() => pal.classList.remove(cls), ms); };
  const emote = (ch, m) => { emo.textContent = ch; play('show-emote', 1600); if (m) feel(m); };
  const actions = [
    () => { pal.classList.add('walking'); setX(Math.random()); setTimeout(() => pal.classList.remove('walking'), 2200); },
    () => { play('jump', 700); feel('excited', 1200); },
    () => { play('jump', 700); emote('♪', 'happy'); },
    () => { play('wiggle', 900); feel('silly', 1400); },
    () => { const e = EMOTES[Math.floor(Math.random() * EMOTES.length)]; emote(e[0], e[1]); },
    () => { play('sleepy', 2400); emote('z', 'meh'); },
    () => { play('wiggle', 900); feel('dizzy', 1500); }
  ];
  const tick = () => {
    if (on() && !calm() && !busy) actions[Math.floor(Math.random() * actions.length)]();
    setTimeout(tick, 2200 + Math.random() * 2600);
  };
  setTimeout(tick, 1500);
  pal.addEventListener('click', () => {
    busy = true; pal.classList.remove('walking', 'sleepy');
    play('tapped', 800); const e = [['♥','love'], ['!','excited'], ['☺','happy'], ['★','silly']][Math.floor(Math.random() * 4)]; emote(e[0], e[1]);
    setTimeout(() => { busy = false; }, 900);
  });
})();
