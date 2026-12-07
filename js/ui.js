/* The Oblivion — interface, animações, entrada e fluxo de partida */
(function () {
'use strict';
const { CARDS, HEROES, Game, AI, KW_NAMES, ST_NAMES, CLS_NAMES } = CE;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COARSE = matchMedia('(pointer: coarse)').matches;
const sleep = (ms) => new Promise((r) => setTimeout(r, RM ? Math.min(ms, 40) : ms));

const ui = { g: null, level: 2, hero: 'mago', busy: true, aim: null, drag: null, sel: -1, style: 'hit', lastRect: null, names: {}, mute: false, session: 0, mx: 0, my: 0, cancelT: 0, inGame: false };
const HAND = [$('#handMine'), $('#handFoe')];
const BOARD = [$('#boardMine'), $('#boardFoe')];
const SLOT = [$('#slotMine'), $('#slotFoe')];
const SIDE = [$('#sideMine'), $('#sideFoe')];
const KW_DESC = {
  invul: 'não sofre dano de nenhuma fonte (ainda pode ser destruído por efeitos, silenciado ou devolvido).',
  taunt: 'Os inimigos precisam atacar este lacaio primeiro.',
  charge: 'Pode atacar assim que entra em campo.',
  rush: 'Pode atacar lacaios assim que entra em campo.',
  shield: 'Ignora o primeiro dano que receber.',
  wind: 'Ataca duas vezes por turno.',
  life: 'O dano que causa restaura a Vida do seu herói.',
};
/* ícones vetoriais próprios (funcionam sem internet e em qualquer navegador) */
const ICONS = {
  taunt: ['#c3ccd8', '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>'],
  charge: ['#ffd36b', '<path d="M13.5 2L4 14h6l-1.5 8L20 9.5h-6.5z"/>'],
  rush: ['#8fd3ff', '<path d="M3 5l7 7-7 7zm8 0l7 7-7 7z"/><path d="M19.5 5v14" stroke="currentColor" stroke-width="2.2" fill="none"/>'],
  shield: ['#fff3b0', '<path d="M12 1.5l2.3 8.2L22.5 12l-8.2 2.3L12 22.5 9.7 14.3 1.5 12l8.2-2.3z"/>'],
  wind: ['#9ef0d0', '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3 8h10.5a3 3 0 1 0-3-3"/><path d="M3 12.5h15a3 3 0 1 1-3 3"/><path d="M3 17h6.5"/></g>'],
  life: ['#ff7aa8', '<path d="M12 21.5S3 16 3 9.6A4.9 4.9 0 0 1 12 7a4.9 4.9 0 0 1 9 2.6C21 16 12 21.5 12 21.5z"/>'],
  bleed: ['#ff4a4a', '<path d="M12 2C9 6.5 5.5 10.2 5.5 14.6a6.5 6.5 0 0 0 13 0C18.5 10.2 15 6.5 12 2z"/><path d="M9 15a3 3 0 0 0 2.5 3" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" fill="none" stroke-linecap="round"/>'],
  burn: ['#ff9a3c', '<path d="M12 1.5c.8 4 5.5 6.2 5.5 11.5a5.5 5.5 0 0 1-11 0c0-2.2 1-3.8 2.2-4.8.1 2 .9 3 2 3.2C10.2 7.5 10.5 4.5 12 1.5z"/>'],
  pois: ['#8be04a', '<path d="M12 2.5a8.5 8.5 0 0 0-8.5 8.5c0 2.8 1.3 4.8 3.2 6V21h10.6v-4c1.9-1.2 3.2-3.2 3.2-6A8.5 8.5 0 0 0 12 2.5z"/><circle cx="8.6" cy="11.2" r="2" fill="#10200a"/><circle cx="15.4" cy="11.2" r="2" fill="#10200a"/>'],
  hero_mago: ['currentColor', '<path d="M12 2L6.5 16.5h11z"/><path d="M3 18.5h18V21H3z"/><circle cx="12" cy="10" r="1.2" fill="#0d0b09"/>'],
  hero_guerreiro: ['currentColor', '<path d="M12 2.5a8 8 0 0 0-8 8V19h5v-4.5h6V19h5v-8.5a8 8 0 0 0-8-8z"/><path d="M8.5 9.5h7v2h-7z" fill="#0d0b09"/>'],
  hero_paladino: ['currentColor', '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M11 6.5h2V10h3.5v2H13v5.5h-2V12H7.5v-2H11z" fill="#0d0b09"/>'],
  hero_sacerdote: ['currentColor', '<path d="M12 2.2a4 4 0 0 0-1.1 7.85V12H7v2.4h3.9V22h2.2v-7.6H17V12h-3.9v-1.95A4 4 0 0 0 12 2.2zm0 2.3a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4z"/>'],
  hero_rand: ['currentColor', '<path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><g fill="#0d0b09"><circle cx="8" cy="8" r="1.6"/><circle cx="16" cy="8" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="8" cy="16" r="1.6"/><circle cx="16" cy="16" r="1.6"/></g>'],
  swords: ['#e6d3a3', '<path d="M3.5 3l7.5 7.5-1.8 1.8L3 6zm17 0L21 6l-6.2 6.3-1.8-1.8zM9 14l1.8 1.8-4.3 4.3-2.7.9.9-2.7zm6 0l4.3 4.3.9 2.7-2.7-.9-4.3-4.3z"/>'],
  music: ['currentColor', '<path d="M9 3.500l11-2v14.500a3.300 3.300 0 1 1-2-3V6.200l-7 1.300v10.500A3.300 3.300 0 1 1 9 15z"/>'],
  musicoff: ['currentColor', '<path d="M9 3.500l11-2v7.200l-2-2V6.200l-7 1.300v4.200L9 9.700zM9 15.700V16a3.300 3.300 0 1 1-2-3z"/><path d="M3 3l18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'],
  stadium: ['currentColor', '<path d="M3 19V9l9-5 9 5v10h-3.5v-7h-11v7z"/><path d="M9 19v-4h6v4z"/>'],
  sound: ['currentColor', '<path d="M3 9.5h4l5-4.5v14l-5-4.5H3z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'],
  mute: ['currentColor', '<path d="M3 9.5h4l5-4.5v14l-5-4.5H3z"/><path d="M15.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'],
  scroll: ['currentColor', '<path d="M6 3h12a2 2 0 0 1 2 2v13a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6H3V5a2 2 0 0 1 2-2zm3 5v1.6h8V8zm0 4v1.6h8V12zm0 4v1.6h5V16z"/>'],
  menu: ['currentColor', '<path d="M4 6h16v2.2H4zm0 4.9h16v2.2H4zm0 4.9h16V18H4z"/>'],
  coin: ['#e0c070', '<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="6.3" fill="none" stroke="#6b5120" stroke-width="1.6"/>'],
  pack: ['currentColor', '<path d="M7 2.5h10a1.5 1.5 0 0 1 1.5 1.5v16A1.5 1.5 0 0 1 17 21.5H7A1.5 1.5 0 0 1 5.5 20V4A1.5 1.5 0 0 1 7 2.5zm5 5.2l1.2 2.6 2.8.3-2.1 1.9.6 2.8-2.5-1.4-2.5 1.4.6-2.8-2.1-1.9 2.8-.3z"/>'],
  gift: ['currentColor', '<path d="M3 8h18v4H3zm1.5 5H11v8H4.5zm8.5 0h6.5v8H13z"/><path d="M12 8c-3-.5-5-1.5-5-3.2C7 3.300 8.300 2.800 9.500 3.200 11 3.700 12 6 12 8zm0 0c3-.5 5-1.500 5-3.200 0-1.500-1.300-2-2.500-1.600C13 3.700 12 6 12 8z"/>'],
  bulb: ['#ffd36b', '<path d="M12 2a6.5 6.5 0 0 0-3.800 11.800c.5.4.8 1 .8 1.700V17h6v-1.500c0-.7.300-1.300.8-1.700A6.500 6.500 0 0 0 12 2zM9.500 18.500h5V20a1.500 1.500 0 0 1-1.500 1.500h-2A1.500 1.500 0 0 1 9.500 20z"/>'],
  minion: ['currentColor', '<circle cx="12" cy="7.500" r="4"/><path d="M4 21c0-4.500 3.500-8 8-8s8 3.500 8 8z"/>'],
  spell: ['#d4a5ff', '<path d="M12 2l2.200 6.800L21 11l-6.800 2.200L12 20l-2.200-6.800L3 11l6.800-2.200z"/>'],
  invul: ['#f1e6c4', '<path d="M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 6l4.500 2v3.500c0 3-2 5.500-4.500 6.800C9.500 17 7.500 14.500 7.500 11.500V8z"/>'],
  frozen: ['#9fe3ff', '<path d="M11 1.5h2v5.2l3.6-2.100 1 1.700L14 8.400l3 1.700v-3.400h2v3.400l-3 1.700L19.400 14l-1 1.700-3.600-2.100-3 1.700V19l3.600 2.100-1 1.700L12 20.700l-2.800 2.100-1-1.700L11.800 19v-3.700l-3-1.700-3.600 2.100-1-1.700L7 12l-3-1.700V6.900h2v3.400l3-1.700-3.600-2.100 1-1.700L11 6.700z" transform="scale(.95) translate(.6 -.3)"/>'],
  conf: ['#d4a5ff', '<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 12.5a1 1 0 1 1 1-1 3 3 0 1 1-3-3 5 5 0 1 1 5 5 7 7 0 1 1-7-7"/></g>'],
};
const PW_ICO = { mago: 'burn', guerreiro: 'taunt', paladino: 'swords', sacerdote: 'life' };
function ico(k) {
  const u = (typeof UIA !== 'undefined' && UIA) ? UIA['icon_' + k] : null; /* imagem própria: UI_ART.icon_taunt, icon_charge, icon_frozen... */
  if (u) return '<img class="ic2 ic2-' + k + ' ic-img" alt="" draggable="false" src="' + String(u).replace(/"/g, '%22') + '">';
  const d = ICONS[k]; return d ? '<svg class="ic2 ic2-' + k + '" viewBox="0 0 24 24" fill="currentColor" style="color:' + d[0] + '" aria-hidden="true">' + d[1] + '</svg>' : '';
}
const ST_DESC = { conf: '50% de chance de errar o ataque. Dura até o fim do próximo turno do dono.', bleed: 'Sofre 1 de dano sempre que ataca. Cura ou Silêncio removem.', burn: 'Sofre 1 de dano no início de cada turno do dono, por 3 turnos. Cura remove.', pois: 'Sofre 1 de dano no início de cada turno do dono, até ser curado ou silenciado.' };
const ST_FX = { conf: 'arcane', bleed: 'blood', burn: 'fire', pois: 'shadow' };


/* ------------------------------------------------------------ armazenamento */
function loadStats() { try { return JSON.parse(localStorage.getItem('cronicas-v1')) || { w: 0, l: 0 }; } catch (e) { return { w: 0, l: 0 }; } }
function saveStats(s) { try { localStorage.setItem('cronicas-v1', JSON.stringify(s)); } catch (e) { /* sem armazenamento */ } }
const DEF_SAVE = { decks: [], sel: {}, hero: 'mago', level: 2, rival: 'rand', hintOff: false, gold: 400, col: {}, fresh: {}, daily: '', lastWin: '', opened: 0, welcome: false, musicOn: true, musicVol: 0.5, sfxVol: 0.5 };
function starterCol(decks) {
  const col = {};
  Object.values(CARDS).forEach((c) => { if (!c.token && c.rarity === 'comum') col[c.id] = 1; });
  (decks || []).forEach((d) => { const n = {}; d.cards.forEach((id) => { n[id] = (n[id] || 0) + 1; col[id] = Math.max(col[id] || 0, n[id]); }); });
  return col;
}
function sanitizeDeck(d) {
  if (!d || !HEROES[d.cls] || !Array.isArray(d.cards)) return null;
  const cnt = {}, cards = [];
  d.cards.forEach((id) => {
    const c = CARDS[id];
    if (!c || c.token || (c.cls !== 'neutro' && c.cls !== d.cls) || (cnt[id] || 0) >= CE.maxCopies(c) || cards.length >= 30) return;
    cnt[id] = (cnt[id] || 0) + 1; cards.push(id);
  });
  return { id: String(d.id || 'd' + Math.random().toString(36).slice(2, 8)), name: String(d.name || 'Baralho').slice(0, 28), cls: d.cls, cards };
}
function loadSave() {
  try {
    const o = JSON.parse(localStorage.getItem('cronicas-v2')) || {}, v = Object.assign({}, DEF_SAVE, o);
    v.decks = (Array.isArray(o.decks) ? o.decks : []).map(sanitizeDeck).filter(Boolean);
    v.sel = o.sel && typeof o.sel === 'object' ? o.sel : {};
    const cl = (x, d) => (typeof x === 'number' && isFinite(x) ? Math.min(1, Math.max(0, x)) : d);
    v.musicVol = cl(v.musicVol, 0.5); v.sfxVol = cl(v.sfxVol, 0.5); v.musicOn = v.musicOn !== false;
    if (!HEROES[v.hero]) v.hero = 'mago';
    if (![1, 2, 3].includes(v.level)) v.level = 2;
    if (v.rival !== 'rand' && !HEROES[v.rival]) v.rival = 'rand';
    if (!o.col || typeof o.col !== 'object') { v.col = starterCol(v.decks); v.gold = 400; v.fresh = {}; v.welcome = true; v.daily = ''; }
    else {
      v.col = {}; Object.keys(o.col).forEach((id) => { if (CARDS[id] && !CARDS[id].token) v.col[id] = Math.max(0, Math.min(9, o.col[id] | 0)); });
      Object.values(CARDS).forEach((c) => { if (!c.token && c.rarity === 'comum' && !(c.id in v.col)) v.col[c.id] = 1; });
      v.gold = Math.max(0, +o.gold || 0); v.fresh = o.fresh && typeof o.fresh === 'object' ? o.fresh : {};
    }
    return v;
  } catch (e) { return Object.assign({}, DEF_SAVE, { decks: [], sel: {}, col: starterCol([]), fresh: {}, welcome: true }); }
}
const SV = loadSave();
function persist() { try { localStorage.setItem('cronicas-v2', JSON.stringify(SV)); } catch (e) { /* sem armazenamento */ } }
ui.hero = SV.hero; ui.level = SV.level; ui.rival = SV.rival;
if (SV.welcome) persist();

/* ------------------------------------------------------------ som */
const SFX = (() => {
  let ctx = null, master = null;
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = 1.1 * SV.sfxVol; master.connect(ctx.destination); } catch (e) { ctx = null; }
  }
  function tone(f, d, type, v, to, delay) {
    if (!ctx || ui.mute) return;
    const t = ctx.currentTime + (delay || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(Math.max(25, to), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || 0.15, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.03);
  }
  function noise(d, v, fc, type, delay) {
    if (!ctx || ui.mute) return;
    const t = ctx.currentTime + (delay || 0), n = Math.floor(ctx.sampleRate * d), buf = ctx.createBuffer(1, n, ctx.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(); s.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = type || 'lowpass'; f.frequency.value = fc || 1200;
    const g = ctx.createGain(); g.gain.value = v || 0.2;
    s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  const P = {
    click() { tone(660, 0.06, 'square', 0.04); },
    draw() { noise(0.14, 0.12, 3200, 'highpass'); },
    minion() { tone(150, 0.25, 'sine', 0.38, 55); noise(0.16, 0.22, 600); },
    spell() { tone(300, 0.5, 'sawtooth', 0.06, 1000); tone(450, 0.5, 'triangle', 0.07, 1500, 0.05); },
    atk() { noise(0.2, 0.14, 2200, 'bandpass'); },
    hit() { noise(0.14, 0.28, 900); tone(130, 0.16, 'square', 0.14, 55); },
    bighit() { noise(0.25, 0.4, 700); tone(80, 0.35, 'sine', 0.45, 35); tone(160, 0.2, 'square', 0.15, 60); },
    heal() { tone(660, 0.22, 'sine', 0.13); tone(990, 0.3, 'sine', 0.12, 0, 0.1); },
    death() { tone(240, 0.45, 'sawtooth', 0.1, 60); noise(0.3, 0.14, 450); },
    turn() { tone(523, 0.45, 'sine', 0.15); tone(784, 0.55, 'sine', 0.12, 0, 0.13); },
    freeze() { tone(1800, 0.35, 'triangle', 0.07, 2800); noise(0.25, 0.08, 6500, 'highpass'); },
    shield() { tone(900, 0.22, 'sine', 0.1, 1500); },
    err() { tone(150, 0.16, 'square', 0.09, 100); },
    power() { tone(380, 0.32, 'triangle', 0.12, 820); },
    mana() { tone(1000, 0.1, 'sine', 0.07, 1600); },
    win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.5, 'triangle', 0.13, 0, i * 0.13)); },
    lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.6, 'triangle', 0.12, 0, i * 0.2)); },
  };
  return { init, setVol(v) { SV.sfxVol = v; if (master) master.gain.value = 1.1 * v; }, play(n) { try { if (P[n]) P[n](); } catch (e) { /* áudio indisponível */ } } };
})();

/* ------------------------------------------------------------ música de batalha (loop)
   Trilha gerada por código (sem arquivo, funciona offline). Para usar a sua: UI_ART.music = 'assets/music/batalha.mp3'. */
const MUS = (() => {
  let ctx = null, out = null, dly = null, timer = null, step = 0, nextT = 0, playing = false, el = null, unlockBound = false;
  const BPM = 66, S = 60 / BPM / 2;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const CH = [[38, 45, 50, 53], [34, 41, 46, 50], [36, 43, 48, 52], [33, 40, 45, 48]];
  const MEL = [
    [62, 0, 65, 0, 69, 0, 65, 0, 70, 0, 65, 0, 62, 0, 65, 0, 72, 0, 67, 0, 64, 0, 67, 0, 69, 0, 64, 0, 65, 0, 0, 0],
    [74, 0, 0, 72, 0, 69, 0, 0, 70, 0, 0, 72, 70, 0, 65, 0, 72, 0, 67, 0, 0, 64, 0, 0, 65, 0, 69, 0, 62, 0, 0, 0],
  ];
  const level = () => Math.min(1, Math.max(0, SV.musicVol)) * 0.5;
  function setup() {
    if (ctx) return true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
      dly = ctx.createDelay(1); dly.delayTime.value = S * 1.5; const fb = ctx.createGain(); fb.gain.value = 0.33; const dl = ctx.createGain(); dl.gain.value = 0.5;
      dly.connect(fb); fb.connect(dly); dly.connect(dl); dl.connect(out);
      return true;
    } catch (e) { ctx = null; return false; }
  }
  function osc(type, f, t, dur, vol, attack, cutoff, send) {
    const o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
    o.type = type; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = cutoff || 1500;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(fl); fl.connect(g); g.connect(out); if (send) g.connect(dly);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function thump(t, v) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.3);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.45);
  }
  function tick(t, v) {
    const n = Math.floor(ctx.sampleRate * 0.05), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(); s.buffer = b; const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 5000;
    const g = ctx.createGain(); g.gain.value = v; s.connect(f); f.connect(g); g.connect(out); s.start(t);
  }
  function note(i, t) {
    const bar = Math.floor(i / 8) % 4, st = i % 8, pass = Math.floor(i / 32) % 2;
    if (st === 0) {
      const c = CH[bar];
      osc('sawtooth', hz(c[0]), t, S * 8.2, 0.16, 0.5, 260, false);
      osc('sine', hz(c[0] - 12), t, S * 8.2, 0.2, 0.3, 200, false);
      [1, 2, 3].forEach((k) => osc('triangle', hz(c[k] + 12), t, S * 8, 0.05, 0.9, 900, true));
      thump(t, 0.34);
    }
    if (st === 4) thump(t, 0.18);
    if (st === 2 || st === 6) tick(t, 0.025);
    const m = MEL[pass][i % 32];
    if (m) { osc('triangle', hz(m), t, 0.9, 0.12, 0.012, 2600, true); osc('sine', hz(m + 12), t, 0.5, 0.025, 0.01, 4000, true); }
    if (i % 64 === 56) osc('sine', hz(86), t, 3.2, 0.04, 0.01, 6000, true);
  }
  function sched() {
    if (!ctx || !playing) return;
    while (nextT < ctx.currentTime + 0.5) { if (nextT >= ctx.currentTime - 0.05) note(step, nextT); step = (step + 1) % 64; nextT += S; }
  }
  function ramp(v, s) { if (out) { const t = ctx.currentTime; out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(v, t + s); } }
  /* volume da música própria: slider (0-1) x UI_ART.music_gain (0-1, padrão 0.6). Diminua music_gain no ui-art.js para baixar o volume base */
  const fileVol = () => Math.min(1, Math.max(0, SV.musicVol * (typeof UIA.music_gain === 'number' ? UIA.music_gain : 0.6)));
  function useFile() { return !!UIA.music; }
  function bindUnlock() {
    if (unlockBound) return; unlockBound = true;
    const f = () => { unlockBound = false; removeEventListener('pointerdown', f); removeEventListener('keydown', f); if (playing) { playing = false; start(); } };
    addEventListener('pointerdown', f); addEventListener('keydown', f);
  }
  function start() {
    if (playing || !SV.musicOn) return;
    try {
      if (useFile()) {
        if (!el) { el = new Audio(String(UIA.music)); el.loop = true; el.preload = 'auto'; }
        el.volume = fileVol();
        playing = true;
        const pr = el.play(); if (pr && pr.catch) pr.catch(() => { playing = false; bindUnlock(); });
        return;
      }
      if (!setup()) return;
      playing = true;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      if (ctx.state === 'suspended') bindUnlock();
      nextT = ctx.currentTime + 0.15; step = 0;
      clearInterval(timer); timer = setInterval(sched, 120); sched();
      ramp(level(), 1.8);
    } catch (e) { playing = false; }
  }
  function stop(fade) {
    if (!playing) return; playing = false;
    try {
      if (el) { el.pause(); el.currentTime = 0; return; }
      const f = fade == null ? 1.2 : fade; ramp(0, f);
      const t = timer; setTimeout(() => { if (!playing) clearInterval(t); }, f * 1000 + 100);
      if (!playing) timer = null;
    } catch (e) { /* sem áudio */ }
  }
  function setVol(v) { SV.musicVol = Math.min(1, Math.max(0, v)); persist(); try { if (el) el.volume = fileVol(); else if (out && playing) ramp(level(), 0.1); } catch (e) { /* ok */ } }
  function setOn(b) { SV.musicOn = !!b; persist(); if (SV.musicOn) { if (ui.inGame) start(); } else stop(0.4); syncUI(); }
  function syncUI() {
    const b = $('#btnMus'); if (b) { b.innerHTML = ico(SV.musicOn ? 'music' : 'musicoff'); b.setAttribute('aria-pressed', String(SV.musicOn)); b.title = SV.musicOn ? 'Música: ligada' : 'Música: desligada'; }
    const m = $('#volMus'), x = $('#volSfx'); if (m) m.value = Math.round(SV.musicVol * 100); if (x) x.value = Math.round(SV.sfxVol * 100);
    const t = $('#pMusTog'); if (t) t.textContent = SV.musicOn ? 'Música: ligada' : 'Música: desligada';
  }
  document.addEventListener('visibilitychange', () => {
    try {
      if (document.hidden) { if (el) el.pause(); else if (ctx && playing) ctx.suspend(); }
      else if (playing) { if (el) el.play().catch(() => {}); else if (ctx) ctx.resume().catch(() => {}); }
    } catch (e) { /* ok */ }
  });
  return { start, stop, setVol, setOn, toggle() { setOn(!SV.musicOn); }, syncUI, get playing() { return playing; } };
})();

/* ------------------------------------------------------------ partículas */
const FX = (() => {
  const cv = $('#fx'), c2 = cv.getContext('2d');
  let W = 0, H = 0, raf = 0, last = 0;
  const ps = [];
  const PAL = { hit: ['#fff7e0', '#ffd28a', '#ff8a5a'], fire: ['#fff0b0', '#ffb347', '#ff5a2a'], frost: ['#ffffff', '#bfeaff', '#6fc3ff'], arcane: ['#f1e3ff', '#c7a2ff', '#8c63ff'], holy: ['#ffffff', '#fff0a8', '#ffd36b'], shadow: ['#d9b8ff', '#8b55d8', '#3c1c72'], steel: ['#ffffff', '#cfd8e0', '#8fa0ae'], blood: ['#ffb3a8', '#ff5a4a', '#8f1710'], gold: ['#fff3c4', '#ffd36b', '#e0a030'] };
  const pal = (s) => PAL[s] || PAL.hit;
  function resize() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    c2.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    c2.clearRect(0, 0, W, H); c2.globalCompositeOperation = 'lighter';
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i]; p.life += dt;
      if (p.life >= p.max) { ps.splice(i, 1); continue; }
      const k = p.life / p.max;
      if (p.kind === 'ring') {
        c2.globalAlpha = 1 - k; c2.strokeStyle = p.c; c2.lineWidth = 5 * (1 - k) + 1;
        c2.beginPath(); c2.arc(p.x, p.y, p.r0 + (p.r1 - p.r0) * k, 0, 6.283); c2.stroke();
      } else {
        p.vx *= 1 - p.drag * dt; p.vy = p.vy * (1 - p.drag * dt) + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        c2.globalAlpha = 1 - k; c2.fillStyle = p.c;
        c2.beginPath(); c2.arc(p.x, p.y, Math.max(0.5, p.r * (1 - k * 0.6)), 0, 6.283); c2.fill();
      }
    }
    c2.globalAlpha = 1; c2.globalCompositeOperation = 'source-over';
    raf = ps.length ? requestAnimationFrame(tick) : 0;
    if (!ps.length) c2.clearRect(0, 0, W, H);
  }
  function burst(x, y, style, n) {
    if (RM) return;
    const p = pal(style), cnt = n || 20;
    for (let i = 0; i < cnt; i++) {
      const a = Math.random() * 6.283, v = 60 + Math.random() * 280;
      ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0, max: 0.35 + Math.random() * 0.45, r: 2 + Math.random() * 4.5, c: p[i % 3], g: style === 'fire' ? -140 : 280, drag: 2.2, kind: 'dot' });
    }
    kick();
  }
  function ring(x, y, style, r) { if (RM) return; ps.push({ x, y, life: 0, max: 0.5, r0: 6, r1: r || 70, c: pal(style)[1], kind: 'ring' }); kick(); }
  function projectile(x1, y1, x2, y2, style) {
    return new Promise((res) => {
      if (RM) { res(); return; }
      const t0 = performance.now(), dur = 320, p = pal(style), cx = (x1 + x2) / 2, cy = Math.min(y1, y2) - 70;
      (function step(now) {
        const t = Math.min(1, (now - t0) / dur), e = t * t * (3 - 2 * t), u = 1 - e;
        const x = u * u * x1 + 2 * u * e * cx + e * e * x2, y = u * u * y1 + 2 * u * e * cy + e * e * y2;
        for (let k = 0; k < 4; k++) ps.push({ x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 8, vx: (Math.random() - 0.5) * 50, vy: (Math.random() - 0.5) * 50, life: 0, max: 0.3, r: 3 + Math.random() * 6, c: p[k % 3], g: 0, drag: 3, kind: 'dot' });
        kick();
        if (t < 1) requestAnimationFrame(step); else { burst(x2, y2, style, 16); ring(x2, y2, style, 60); res(); }
      })(t0);
    });
  }
  function confetti() {
    if (RM) return;
    const cols = ['#ffd36b', '#ff7a6a', '#6fc3ff', '#9cf0b4', '#d3a6ff'];
    for (let i = 0; i < 140; i++) ps.push({ x: Math.random() * W, y: -20 - Math.random() * 200, vx: (Math.random() - 0.5) * 120, vy: 80 + Math.random() * 220, life: 0, max: 2 + Math.random() * 1.4, r: 3 + Math.random() * 4, c: cols[i % 5], g: 120, drag: 0.4, kind: 'dot' });
    kick();
  }
  resize(); addEventListener('resize', resize);
  return { burst, ring, projectile, confetti, resize };
})();

/* ------------------------------------------------------------ utilidades visuais */
function ctr(o) {
  const r = o.getBoundingClientRect ? o.getBoundingClientRect() : o;
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
}
const elOf = (uid) => document.querySelector('[data-uid="' + uid + '"]');
const handElByUid = (uid) => document.querySelector('.hcard[data-cuid="' + uid + '"]');
function fmt(t) { return (t || '').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); }
function kwOf(c) { const k = { taunt: false, charge: false, rush: false, shield: false, wind: false, life: false, invul: false }; c.kw.forEach((x) => { k[x] = true; }); return k; }
function float(x, y, text, cls) {
  const d = document.createElement('div'); d.className = 'float ' + cls; d.textContent = text;
  d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 1150);
}
let toastT = 0;
function toast(msg, ok) { const t = $('#toast'); t.textContent = msg; t.classList.toggle('ok', !!ok); t.classList.toggle('low', !ui.inGame); t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1900); }
function banner(text) { const b = $('#banner'); b.textContent = text; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); }
function shakeTable() { if (RM) return; const t = $('#table'); t.classList.remove('shake'); void t.offsetWidth; t.classList.add('shake'); }
function logLine(kind, text) {
  const p = $('#logp'), d = document.createElement('div'); d.className = kind; d.textContent = text; p.appendChild(d);
  while (p.children.length > 70) p.firstChild.remove();
  p.scrollTop = p.scrollHeight;
}
function nm(uid) { if (uid === 'H0') return 'seu herói'; if (uid === 'H1') return 'herói rival'; return ui.names[uid] || 'lacaio'; }

/* ilustrações opcionais: window.CARD_ART = { idDaCarta: 'assets/art/arquivo.jpg' ou 'https://...' } (veja assets/art.js) */
const CARD_ART = window.CARD_ART || {};
/* a arte inteira cabe no quadro (object-fit: contain); a sobra é preenchida com a própria imagem escurecida */
function artImg(c) {
  const u = CARD_ART[c.id]; if (!u) return '';
  const q = String(u).replace(/"/g, '%22').replace(/'/g, '%27');
  return '<img class="cimg" src="' + q + '" alt="" draggable="false" decoding="async">';
}
document.addEventListener('error', (e) => { const t = e.target; if (t && t.classList && t.classList.contains('cimg')) t.remove(); }, true);
function cardHTML(c, live) {
  const atk = live ? live.atk : c.atk, hp = live ? live.hp : c.hp;
  const plain = (c.text || '').replace(/\*\*/g, '');
  const tx = plain.length > 118 ? ' x3' : plain.length > 78 ? ' x2' : plain.length > 52 ? ' x1' : '';
  const nx = c.name.length > 19 ? ' n2' : c.name.length > 14 ? ' n1' : '';
  const body = c.text ? fmt(c.text) : '<span style="opacity:.55">' + (c.token ? 'Ficha' : 'Lacaio') + '</span>';
  const upA = live && atk > c.atk ? ' up' : '', hpC = live ? (hp < (live.maxHp || c.hp) ? ' down' : hp > c.hp ? ' up' : '') : '';
  return '<div class="card c-' + c.cls + ' r-' + c.rarity + ' t-' + c.type + ' s-' + c.style + '"><div class="cart"><span>' + c.art + '</span>' + artImg(c) + '</div><div class="cc">' + c.cost + '</div><div class="cname' + nx + '">' + c.name + '</div><div class="ctext' + tx + '"><span>' + body + '</span></div><i class="cgem"></i>' +
    (c.type === 'minion' ? '<div class="ca' + upA + '">' + atk + '</div><div class="ch' + hpC + '">' + hp + '</div>' : '') + '</div>';
}
function makeHandEl(h, side) {
  const el = document.createElement('div'); el.className = 'hcard ' + (side === 0 ? 'mine' : 'foe'); el.dataset.cuid = h.uid;
  el.innerHTML = side === 0 ? cardHTML(CARDS[h.id]) : '<div class="cback"></div>';
  if (side === 0 && h.cm) { const cc = $('.cc', el); if (cc) { cc.textContent = Math.max(0, CARDS[h.id].cost + h.cm); cc.classList.add('disc'); } }
  return el;
}
function makeMinionEl(m) {
  const c = CARDS[m.id], el = document.createElement('div');
  el.className = 'minion c-' + c.cls + ' ' + (m.side === 0 ? 'mine' : 'foe'); el.dataset.uid = m.uid; el.dataset.id = m.id;
  el.innerHTML = '<div class="mframe"><span class="mart">' + c.art + '</span>' + artImg(c) + '</div><div class="mfr"></div><div class="mfrost"></div><div class="mshield"></div><div class="mbadges"></div><div class="mpw"></div><div class="ma"></div><div class="mh"></div>';
  setMinionStats(el, m); ui.names[m.uid] = c.name;
  return el;
}
function setMinionStats(el, m) {
  const c = CARDS[m.id], ma = $('.ma', el), mh = $('.mh', el);
  ma.textContent = m.atk; mh.textContent = m.hp;
  mh.classList.toggle('hurt', m.hp < m.maxHp); ma.classList.toggle('buffed', m.atk > c.atk); mh.classList.toggle('buffed', m.maxHp > c.hp && m.hp >= m.maxHp);
  el.classList.toggle('taunt', !!m.kw.taunt); el.classList.toggle('shield', !!m.kw.shield); el.classList.toggle('frozen', !!m.frozen);
  el.classList.toggle('sleep', !!m.sick && !m.kw.charge && !m.kw.rush);
  const b = $('.mbadges', el); b.innerHTML = '';
  ['taunt', 'shield', 'invul', 'charge', 'rush', 'wind', 'life'].forEach((k) => { if (m.kw[k]) { const s = document.createElement('span'); s.className = 'kb'; s.innerHTML = ico(k); s.title = KW_NAMES[k]; b.appendChild(s); } });
  ['frozen', 'conf', 'bleed', 'burn', 'pois'].forEach((k) => {
    const on = k === 'conf' ? (ui.g ? ui.g.isConf(m) : m.conf > 0) : k === 'burn' ? m.burn > 0 : !!m[k];
    el.classList.toggle('st-' + k, on);
    if (on) { const s = document.createElement('span'); s.className = 'st'; s.innerHTML = ico(k); s.title = ST_NAMES[k]; b.appendChild(s); }
  });
  const pw = $('.mpw', el), list = (!m.silenced && m.pw) ? m.pw : [];
  pw.innerHTML = list.map((p, i) => '<button type="button" class="mpb" data-i="' + i + '" aria-label="Poder ' + p.name + '" title="Poder (' + p.cost + ') – ' + p.name + '"><span>' + ico('charge') + '</span><b>' + p.cost + '</b></button>').join('');
}
function refreshPowerBtns() {
  const g = ui.g; if (!g) return;
  $$('.minion').forEach((el) => {
    const m = g.getChar(el.dataset.uid); if (!m) return;
    [...$$('.mpb', el)].forEach((b, i) => {
      const can = m.side === 0 && !ui.busy && g.active === 0 && !g.over && g.canMinionPower(0, m.uid, i);
      b.classList.toggle('usable', can); b.classList.toggle('used', !!(m.pwUsed && m.pwUsed[i])); b.classList.toggle('lack', !can && !(m.pwUsed && m.pwUsed[i]) && g.players[m.side].mana < ((m.pw[i] || {}).cost || 0));
    });
  });
}
function refreshMinions() { $$('.minion').forEach((el) => { const m = ui.g && ui.g.getChar(el.dataset.uid); if (m) setMinionStats(el, m); }); }
function setStadiumSlot(id, side, anim) {
  const el = $('#stadium'); if (!el) return;
  if (!id) { el.className = 'stad'; el.removeAttribute('data-sid'); el.innerHTML = '<span class="s-ico">' + ico('stadium') + '</span><span class="s-name">Sem Estádio</span>'; return; }
  const c = CARDS[id], cls = 'stad on ' + (side === 0 ? 'mine' : 'foe') + ' s-' + c.style;
  if (el.dataset.sid === id && el.className === cls) return;
  el.className = cls; el.dataset.sid = id; el.innerHTML = '<span class="s-ico">' + c.art + '</span><span class="s-name">' + c.name + '</span>';
  if (anim && !RM) el.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.25)', opacity: 1, offset: .6 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
}
function hostile(fxs) { return (fxs || []).some((f) => ['dmg', 'freeze', 'destroy', 'steal', 'bounce', 'confuse', 'bleed', 'burn', 'poison'].includes(f.k)); }

function layoutHand(side) {
  const h = HAND[side], cs = [...h.children], n = cs.length;
  if (!n) return;
  const cw = cs[0].offsetWidth || 80, W = h.clientWidth || 300;
  const natural = side === 0 ? cw * 0.8 : cw * 0.42;
  const step = n > 1 ? Math.max(cw * 0.22, Math.min(natural, (W - cw - 6) / (n - 1))) : 0;
  const mid = (n - 1) / 2, ang = side === 0 ? Math.min(4.2, 26 / n) : Math.min(3, 18 / n);
  cs.forEach((c, i) => {
    c.style.marginLeft = i ? (step - cw) + 'px' : '0';
    const o = i - mid;
    c.style.setProperty('--rot', (side === 0 ? o * ang : -o * ang) + 'deg');
    c.style.setProperty('--ty', (o * o * (cw / 60)) + 'px');
  });
}

/* ------------------------------------------------------------ render (reconciliação com o estado) */
/* artes da interface: window.UI_ART (assets/ui-art.js) sobrescreve as variáveis --ui-* e os retratos */
const UIA = Object.assign({ minion_frame: window.__MFRAME__ || 'assets/ui/moldura-lacaio.webp' }, window.UI_ART || {}); // minion_frame: '' desliga a moldura
(function applyUIArt() {
  const map = { table: '--ui-table', tile: '--ui-tile', cardback: '--ui-cardback', pack: '--ui-pack', mana: '--ui-mana', mana_empty: '--ui-mana-empty', minion_frame: '--ui-mframe' };
  if (UIA.minion_frame) document.documentElement.classList.add('has-mframe');
  Object.keys(map).forEach((k) => { if (UIA[k]) { let u = String(UIA[k]); try { u = new URL(u, document.baseURI).href; } catch (e) {} document.documentElement.style.setProperty(map[k], 'url("' + u.replace(/"/g, '%22') + '")'); } });
})();
function powerIcon(cls) { const u = UIA['power_' + cls]; return u ? '<img class="pimg" alt="" draggable="false" src="' + String(u).replace(/"/g, '%22') + '">' : ico(PW_ICO[cls] || 'charge'); }
function heroArt(cls) { const u = UIA['hero_' + cls]; return u ? '<img class="cimg" alt="" draggable="false" src="' + String(u).replace(/"/g, '%22') + '">' : '<span class="hico">' + ico('hero_' + cls) + '</span>'; }
function buildHeroes() {
  [0, 1].forEach((s) => {
    const cls = ui.g.players[s].cls, H = HEROES[cls];
    SLOT[s].innerHTML = '<div class="hero c-' + cls + '" data-uid="H' + s + '" title="' + H.name + '"><div class="hport' + (UIA['hero_' + cls] ? ' art' : '') + '"><span>' + heroArt(cls) + '</span></div><div class="harmor" hidden><b>0</b></div><div class="hhp"><b>30</b></div><div class="hname">' + H.name + '</div></div>' +
      '<button class="power c-' + cls + '" id="pwr' + s + '" type="button" aria-label="Poder heroico: ' + H.power.name + '"><span>' + powerIcon(cls) + '</span><span class="pc">' + H.power.cost + '</span></button>';
    ui.names['H' + s] = H.name;
  });
  SIDE[0].innerHTML = '<span class="chip deck" title="Cartas no baralho"><i class="ic ic-deck"></i> <b>30</b></span>';
  SIDE[1].innerHTML = '<span class="chip" id="foeMana" title="Mana do rival"><i class="ic ic-mana"></i> <b>0/0</b></span><span class="chip" id="foeHand" title="Cartas na mão do rival"><i class="ic ic-hand"></i> <b>0</b></span><span class="chip deck" title="Cartas no baralho do rival"><i class="ic ic-deck"></i> <b>30</b></span>';
}
function setHeroStats(side, hp, armor) {
  const el = $('.hero[data-uid="H' + side + '"]'); if (!el) return;
  const h = $('.hhp', el), a = $('.harmor', el);
  if (hp != null) { $('b', h).textContent = hp; h.classList.toggle('hurt', hp < 30); }
  if (armor != null) { $('b', a).textContent = armor; a.hidden = armor <= 0; }
}
function updateHud() {
  const g = ui.g; if (!g) return;
  const me = g.players[0], foe = g.players[1];
  const cr = $('#crystals');
  const cap = g.manaCap ? g.manaCap() : 10;
  if (cr.children.length !== cap) { cr.innerHTML = '<i></i>'.repeat(cap); }
  [...cr.children].forEach((c, i) => { c.className = i < me.mana ? 'on' : (i < me.maxMana ? '' : 'lock'); });
  $('#manaNum').textContent = me.mana + '/' + me.maxMana;
  $('b', $('#foeMana')).textContent = foe.mana + '/' + foe.maxMana;
  $('b', $('#foeHand')).textContent = foe.hand.length;
  [0, 1].forEach((s) => { const d = $('.deck', SIDE[s]); $('b', d).textContent = g.players[s].deck.length; d.classList.toggle('low', g.players[s].deck.length <= 3); });
  [0, 1].forEach((s) => {
    const b = $('#pwr' + s); if (!b) return;
    const usable = s === 0 && !ui.busy && g.active === 0 && g.canPower(0);
    b.classList.toggle('usable', usable);
    b.classList.toggle('used', g.players[s].powerUsed);
    b.title = HEROES[g.players[s].cls].power.name + ' (' + HEROES[g.players[s].cls].power.cost + ' de mana): ' + HEROES[g.players[s].cls].power.text;
  });
  const eb = $('#endBtn');
  const mine = g.active === 0 && !ui.busy && !g.over;
  eb.disabled = !mine;
  eb.textContent = g.over ? 'Fim de jogo' : (g.active === 0 ? 'Fim do turno' : 'Turno do rival');
  eb.classList.toggle('go', mine && !g.hasMoves(0));
  refreshPowerBtns();
  $('#turnLbl').textContent = 'Turno ' + Math.max(1, Math.ceil(g.turn / 2)) + (g.active === 0 ? ' · Você' : ' · Rival');
}
function render() {
  const g = ui.g; if (!g) return;
  [0, 1].forEach((side) => {
    const p = g.players[side], bEl = BOARD[side];
    const have = new Map($$('.minion', bEl).filter((e) => !e.classList.contains('dying')).map((e) => [e.dataset.uid, e]));
    p.board.forEach((m, i) => {
      let el = have.get(m.uid);
      if (!el) el = makeMinionEl(m); else have.delete(m.uid);
      if (bEl.children[i] !== el) bEl.insertBefore(el, bEl.children[i] || null);
      setMinionStats(el, m);
      el.classList.toggle('ready', side === 0 && !ui.busy && g.active === 0 && !g.over && g.canAttackNow(0, m.uid));
    });
    have.forEach((el) => el.remove());
    const hEl = HAND[side], hh = new Map($$('.hcard', hEl).map((e) => [e.dataset.cuid, e]));
    p.hand.forEach((h, i) => {
      let el = hh.get(h.uid);
      if (!el) el = makeHandEl(h, side); else hh.delete(h.uid);
      if (hEl.children[i] !== el) hEl.insertBefore(el, hEl.children[i] || null);
      if (side === 0) {
        const can = g.active === 0 && !ui.busy && !g.over && g.playable(0, i);
        el.classList.toggle('can', can); el.classList.toggle('cant', !can && g.active === 0 && !ui.busy);
        el.classList.toggle('selected', ui.sel === i);
      }
    });
    hh.forEach((el) => el.remove());
    setHeroStats(side, p.hero.hp, p.hero.armor);
  });
  setStadiumSlot(g.stadium ? g.stadium.id : null, g.stadium ? g.stadium.side : 0, false);
  layoutHand(0); layoutHand(1); updateHud();
}

/* ------------------------------------------------------------ eventos animados */
const BATCH = new Set(['status', 'tick', 'dmg', 'heal', 'buff', 'freeze', 'shieldGain', 'shieldPop', 'armor', 'doom', 'setHp', 'mana']);
async function playEvents(evs, s) {
  let i = 0;
  while (i < evs.length) {
    if (ui.session !== s) return;
    const e = evs[i];
    if (BATCH.has(e.t)) {
      const grp = [];
      while (i < evs.length && BATCH.has(evs[i].t)) grp.push(evs[i++]);
      await Promise.all(grp.map((x) => H[x.t](x)));
      await sleep(grp.some((x) => x.t === 'dmg') ? 380 : 240);
    } else if (e.t === 'death') {
      const grp = [];
      while (i < evs.length && evs[i].t === 'death') grp.push(evs[i++]);
      await Promise.all(grp.map((x) => H.death(x)));
      await sleep(80);
    } else { i++; if (H[e.t]) await H[e.t](e); }
  }
}
async function reveal(c, from, hold, after) {
  const el = document.createElement('div'); el.className = 'reveal'; el.innerHTML = cardHTML(c); document.body.appendChild(el);
  const w = el.offsetWidth, h = el.offsetHeight, cx = innerWidth / 2, cy = innerHeight * 0.46;
  el.style.left = (cx - w / 2) + 'px'; el.style.top = (cy - h / 2) + 'px';
  const f = from ? ctr(from) : { x: cx, y: cy + 160, w: w * 0.6 };
  await el.animate([{ transform: 'translate(' + (f.x - cx) + 'px,' + (f.y - cy) + 'px) scale(' + Math.max(0.3, f.w / w) + ')', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.2,.8,.3,1)' }).finished.catch(() => 0);
  const rect = { x: cx, y: cy, w, h };
  if (after) await after(rect);
  await sleep(hold);
  const fade = el.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.9)' }], { duration: 200, fill: 'forwards' });
  await fade.finished.catch(() => 0); el.remove();
  return rect;
}

const H = {
  async draw(e) {
    const el = makeHandEl({ uid: e.uid, id: e.id }, e.side);
    HAND[e.side].appendChild(el); layoutHand(e.side);
    const deck = $('.deck', SIDE[e.side]);
    const from = deck ? ctr(deck) : { x: innerWidth - 40, y: e.side === 0 ? innerHeight - 70 : 60 }, to = ctr(el);
    el.style.transition = 'none';
    const end = getComputedStyle(el).transform; const a = el.animate([{ transform: 'translate(' + (from.x - to.x) + 'px,' + (from.y - to.y) + 'px) scale(.3) rotate(160deg)', opacity: 0.2 }, { transform: end === 'none' ? 'none' : end, opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' });
    a.finished.then(() => { el.style.transition = ''; }).catch(() => { el.style.transition = ''; });
    SFX.play('draw'); updateHud();
    await sleep(e.side === 0 ? 300 : 170);
  },
  async burn(e) { const c = CARDS[e.id]; toast('Mão cheia: ' + c.name + ' foi queimada'); logLine(e.side === 0 ? 'me' : 'foe', 'Mão cheia, carta queimada: ' + c.name); await sleep(500); },
  async fatigue(e) { const h = elOf('H' + e.side); if (h) { const p = ctr(h); float(p.x, p.y - 30, 'Fadiga', 'info'); } logLine('sys', 'Fadiga: ' + e.n + ' de dano'); },
  async play(e) {
    const c = CARDS[e.id], el = handElByUid(e.uid), from = el ? el.getBoundingClientRect() : null;
    if (el) el.remove();
    layoutHand(e.side); updateHud();
    logLine(e.side === 0 ? 'me' : 'foe', (e.side === 0 ? 'Você jogou ' : 'Rival jogou ') + c.name);
    ui.style = c.type !== 'minion' ? c.style : 'hit';
    if (c.type !== 'minion') SFX.play('spell');
    if (e.side === 1 || c.type !== 'minion') {
      const after = c.type === 'spell' && e.target ? async (r) => { const te = elOf(e.target); if (te) { const t = ctr(te); await FX.projectile(r.x, r.y, t.x, t.y, c.style); } } : null;
      const r = await reveal(c, from, c.type === 'spell' ? 380 : 520, after);
      ui.lastRect = c.type === 'minion' ? r : null;
    } else ui.lastRect = from ? ctr(from) : null;
  },
  async summon(e) {
    const c = CARDS[e.id], m = { uid: e.uid, id: e.id, side: e.side, atk: e.atk, hp: e.hp, maxHp: e.maxHp, kw: kwOf(c), frozen: false };
    const el = makeMinionEl(m), b = BOARD[e.side], kids = $$('.minion', b).filter((k) => !k.classList.contains('dying'));
    b.insertBefore(el, kids[e.pos] || null);
    const to = ctr(el), lr = ui.lastRect; ui.lastRect = null;
    if (lr) el.animate([{ transform: 'translate(' + (lr.x - to.x) + 'px,' + (lr.y - to.y) + 'px) scale(' + Math.min(2, Math.max(.5, lr.w / to.w * 0.9)) + ')', opacity: 0.5, offset: 0 }, { transform: 'scale(1.18)', opacity: 1, offset: 0.7 }, { transform: 'none', offset: 1 }], { duration: 430, easing: 'ease-in' });
    else el.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.2)', opacity: 1, offset: 0.6 }, { transform: 'none' }], { duration: 380 });
    await sleep(RM ? 0 : 400);
    SFX.play('minion'); FX.ring(to.x, to.y + to.h * 0.2, 'steel', 80); FX.burst(to.x, to.y + to.h * 0.3, 'steel', 10);
    if (!RM) { const t = $('#table'); t.classList.remove('shake'); void t.offsetWidth; t.classList.add('shake'); }
    await sleep(160);
  },
  async attack(e) {
    const a = elOf(e.a), d = elOf(e.d); ui.style = 'hit';
    logLine(a && a.classList.contains('mine') ? 'me' : 'foe', nm(e.a) + ' atacou ' + nm(e.d));
    if (!a || !d) return;
    const A = ctr(a), D = ctr(d), dx = D.x - A.x, dy = D.y - A.y;
    a.style.zIndex = 60; SFX.play('atk');
    a.animate([{ transform: 'none' }, { transform: 'translate(' + (-dx * 0.07) + 'px,' + (-dy * 0.07) + 'px) scale(1.08)', offset: 0.2 }, { transform: 'translate(' + (dx * 0.8) + 'px,' + (dy * 0.8) + 'px) scale(1.14)', offset: 0.44 }, { transform: 'none' }], { duration: 580, easing: 'ease-in-out' }).finished.then(() => { a.style.zIndex = ''; }).catch(() => { a.style.zIndex = ''; });
    await sleep(250);
  },
  async dmg(e) {
    const el = elOf(e.uid); if (!el) return;
    if (e.hero) setHeroStats(e.side, e.hp, null);
    else { const mh = $('.mh', el); mh.textContent = e.hp; mh.classList.add('hurt'); }
    const p = ctr(el);
    float(p.x, p.y, '-' + e.n, 'dmg'); FX.burst(p.x, p.y, ui.style, 22); SFX.play(e.n >= 5 ? 'bighit' : 'hit');
    el.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-7px,2px)' }, { transform: 'translate(7px,-2px)' }, { transform: 'translate(-3px,0)' }, { transform: 'none' }], { duration: 320 });
    if (e.n >= 6 || (e.hero && e.n >= 4)) shakeTable();
  },
  async heal(e) {
    const el = elOf(e.uid); if (!el) return;
    if (e.hero) setHeroStats(e.side, e.hp, null);
    else { const m = ui.g.getChar(e.uid), mh = $('.mh', el); mh.textContent = e.hp; if (m && e.hp >= m.maxHp) mh.classList.remove('hurt'); }
    const p = ctr(el); float(p.x, p.y, '+' + e.n, 'heal'); FX.burst(p.x, p.y, 'holy', 16); FX.ring(p.x, p.y, 'holy', 60); SFX.play('heal');
  },
  async armor(e) {
    setHeroStats(e.side, null, e.armor);
    const el = elOf('H' + e.side); if (!el || e.n <= 0) return;
    const p = ctr(el); float(p.x, p.y, '+' + e.n + ' Armadura', 'info'); FX.burst(p.x, p.y, 'steel', 12); SFX.play('shield');
  },
  async buff(e) {
    const el = elOf(e.uid); if (!el) return;
    const c = CARDS[el.dataset.id], ma = $('.ma', el), mh = $('.mh', el);
    ma.textContent = e.atk; mh.textContent = e.hp; ma.classList.toggle('buffed', e.atk > c.atk); mh.classList.toggle('buffed', e.maxHp > c.hp && e.hp >= e.maxHp);
    const p = ctr(el);
    if (e.aura && e.maxHp < (el._mx || 0)) float(p.x, p.y, 'Aura perdida', 'info');
    else { float(p.x, p.y, e.aura ? 'Aura' : 'Fortalecido', 'buff'); FX.burst(p.x, p.y, 'gold', 14); SFX.play('shield'); }
    el._mx = e.maxHp;
  },
  async shieldGain(e) { const el = elOf(e.uid); if (!el) return; el.classList.add('shield'); const p = ctr(el); FX.burst(p.x, p.y, 'holy', 14); SFX.play('shield'); },
  async invul(e) { const el = elOf(e.uid); if (!el) return; const p = ctr(el); float(p.x, p.y, 'Invulnerável', 'buff'); FX.ring(p.x, p.y, 'holy', 60); SFX.play('shield'); await sleep(260); },
  async trigger(e) { const el = elOf(e.uid); if (!el) return; const p = ctr(el); const L = { support: 'Suporte', turnStart: 'Início do turno', turnEnd: 'Fim de turno', enemyAttack: 'Reação', enemySummon: 'Reação' }[e.k] || ''; el.classList.remove('trig'); void el.offsetWidth; el.classList.add('trig'); if (L) float(p.x, p.y - 20, L, 'info'); FX.ring(p.x, p.y, 'arcane', 50); await sleep(380); },
  async shieldPop(e) { const el = elOf(e.uid); if (!el) return; el.classList.remove('shield'); const p = ctr(el); float(p.x, p.y, 'Escudo', 'buff'); FX.burst(p.x, p.y, 'holy', 20); FX.ring(p.x, p.y, 'holy', 70); SFX.play('shield'); },
  async freeze(e) { const el = elOf(e.uid); if (!el) return; el.classList.add('frozen'); const p = ctr(el); FX.burst(p.x, p.y, 'frost', 22); FX.ring(p.x, p.y, 'frost', 70); SFX.play('freeze'); },
  async doom(e) { const el = elOf(e.uid); if (!el) return; const p = ctr(el); FX.burst(p.x, p.y, 'shadow', 28); FX.ring(p.x, p.y, 'shadow', 80); SFX.play('death'); },
  async setHp(e) { setHeroStats(e.side, e.hp, null); const el = elOf(e.uid); if (el) { const p = ctr(el); FX.burst(p.x, p.y, 'fire', 20); float(p.x, p.y, '= ' + e.hp, 'dmg'); SFX.play('bighit'); } },
  async mana() { updateHud(); SFX.play('mana'); $$('#crystals i.on').forEach((c) => { c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); }); },
  async death(e) {
    const el = elOf(e.uid); if (!el) return;
    el.classList.add('dying'); el.classList.remove('ready', 'targetable');
    const p = ctr(el); FX.burst(p.x, p.y, 'shadow', 26); SFX.play('death');
    logLine('sys', nm(e.uid) + ' morreu');
    await el.animate([{ transform: 'none', opacity: 1, filter: 'none' }, { transform: 'scale(1.15) rotate(-6deg)', opacity: 1, filter: 'brightness(2)', offset: 0.25 }, { transform: 'scale(.2) rotate(18deg)', opacity: 0, filter: 'brightness(.5)' }], { duration: 480, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => 0);
    el.style.transition = 'width .25s, margin .25s'; el.style.width = '0'; el.style.margin = '0 -3px';
    await sleep(250); el.remove();
  },
  async steal(e) {
    const el = elOf(e.uid); if (!el) return;
    const from = ctr(el); el.classList.toggle('mine', e.side === 0); el.classList.toggle('foe', e.side !== 0); el.classList.remove('targetable');
    BOARD[e.side].appendChild(el); const to = ctr(el);
    el.animate([{ transform: 'translate(' + (from.x - to.x) + 'px,' + (from.y - to.y) + 'px) scale(1.2)' }, { transform: 'none' }], { duration: 650, easing: 'ease-in-out' });
    FX.burst(from.x, from.y, 'arcane', 24); SFX.play('spell'); await sleep(650); FX.burst(to.x, to.y, 'arcane', 18);
  },
  async power(e) {
    const hero = HEROES[ui.g.players[e.side].cls], hp = hero.power;
    ui.style = hp.style; SFX.play('power'); logLine(e.side === 0 ? 'me' : 'foe', (e.side === 0 ? 'Você usou ' : 'Rival usou ') + hp.name);
    const he = elOf('H' + e.side); updateHud();
    if (he) { const a = ctr(he); FX.ring(a.x, a.y, hp.style, 80); if (e.target) { const te = elOf(e.target); if (te) { const t = ctr(te); await FX.projectile(a.x, a.y, t.x, t.y, hp.style); } } }
    await sleep(160);
  },
  async mpower(e) {
    const el = elOf(e.uid), m = ui.g.getChar(e.uid) || { pw: [] }; const pw = (m.pw || [])[e.i] || { name: 'Poder', fx: [] };
    ui.style = hostile(pw.fx) ? 'fire' : 'arcane'; SFX.play('power');
    logLine(e.side === 0 ? 'me' : 'foe', (e.side === 0 ? 'Você usou ' : 'Rival usou ') + 'Poder: ' + pw.name);
    updateHud();
    if (el) {
      const a = ctr(el); float(a.x, a.y - 20, pw.name, 'buff'); FX.ring(a.x, a.y, ui.style, 80); FX.burst(a.x, a.y, ui.style, 16);
      if (e.target) { const te = elOf(e.target); if (te) { const t = ctr(te); await FX.projectile(a.x, a.y, t.x, t.y, ui.style); } }
    }
    await sleep(160);
  },
  async toDeck(e) {
    const d = $('.deck', SIDE[e.side]), c = CARDS[e.id];
    if (d) { const q = ctr(d); float(q.x, q.y, 'Voltou ao baralho', 'info'); FX.ring(q.x, q.y, 'shadow', 70); FX.burst(q.x, q.y, 'shadow', 18); }
    logLine('sys', c.name + ' voltou ao baralho'); SFX.play('spell'); updateHud();
    await sleep(520);
  },
  async discover(e) {
    if (e.side !== 0 || !ui.g.pending) return;
    const s = ui.session, row = $('#discRow'); row.innerHTML = '';
    const DM = { omen: ['Presságio', 'Estas são as 3 cartas do topo do baralho inimigo. Escolha uma para enviar ao fundo.'], oracle: ['Oráculo', 'As 3 cartas do topo do seu baralho. Escolha uma para comprar; as outras vão para o fundo.'], recycle: ['Reciclagem', 'Escolha uma carta da sua mão para devolver ao baralho. Ela custará 1 a menos quando for comprada.'] }[e.mode] || ['Descobrir', 'Escolha uma das três cartas.'];
    $('#disc h2').textContent = DM[0]; $('#disc p').textContent = DM[1];
    const pick = await new Promise((res) => {
      e.opts.forEach((id, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'dcard'; b.setAttribute('aria-label', CARDS[id].name); b.innerHTML = cardHTML(CARDS[id]); b.onclick = () => res(i); b.style.animationDelay = (i * 90) + 'ms'; row.appendChild(b); });
      $('#disc').hidden = false; SFX.play('turn');
    });
    $('#disc').hidden = true;
    if (ui.session !== s) return;
    const id = e.opts[pick]; ui.g.choose(0, pick); logLine('me', (e.mode === 'omen' ? 'Enviou ao fundo do baralho inimigo: ' : e.mode === 'oracle' ? 'Escolheu: ' : e.mode === 'recycle' ? 'Reciclou: ' : 'Descobriu: ') + CARDS[id].name);
    const ev = ui.g.events; ui.g.events = []; await playEvents(ev, s);
  },
  async buried(e) { const d = $('.deck', SIDE[e.side]); if (d) { const q = ctr(d); float(q.x, q.y, 'Carta enviada ao fundo', 'info'); FX.ring(q.x, q.y, 'shadow', 60); } logLine('sys', 'Uma carta do topo do baralho ' + (e.side === 0 ? 'seu' : 'inimigo') + ' foi enviada ao fundo'); SFX.play('spell'); await sleep(500); },
  async bomb(e) { const h = elOf('H' + e.side); if (h) { const q = ctr(h); FX.burst(q.x, q.y, 'fire', 30); FX.ring(q.x, q.y, 'fire', 90); float(q.x, q.y - 30, 'BOMBA! -' + e.n, 'dmg'); } logLine('sys', (e.side === 0 ? 'Você comprou' : 'Rival comprou') + ' uma Bomba (-' + e.n + ')'); SFX.play('bighit'); updateHud(); await sleep(560); },
  async silence(e) {
    const el = elOf(e.uid), m = ui.g.getChar(e.uid); if (!el) return;
    if (m) setMinionStats(el, m);
    const p = ctr(el); float(p.x, p.y, 'Silenciado', 'info'); FX.burst(p.x, p.y, 'shadow', 22); FX.ring(p.x, p.y, 'shadow', 70); SFX.play('freeze');
    await sleep(380);
  },
  async transform(e) {
    const el = elOf(e.uid), m = ui.g.getChar(e.uid), nc = CARDS[e.id]; if (!el || !nc) return;
    const p = ctr(el); FX.burst(p.x, p.y, 'arcane', 30); FX.ring(p.x, p.y, 'arcane', 80); SFX.play('spell');
    el.dataset.id = e.id; el.className = 'minion c-' + nc.cls + ' ' + (el.classList.contains('mine') ? 'mine' : 'foe');
    $('.mart', el).textContent = nc.art; { const old = $('.mframe .cimg', el); if (old) old.remove(); $('.mframe', el).insertAdjacentHTML('beforeend', artImg(nc)); } ui.names[e.uid] = nc.name;
    if (m) setMinionStats(el, m);
    el.animate([{ transform: 'scale(1)', filter: 'brightness(1)' }, { transform: 'scale(.15) rotate(200deg)', filter: 'brightness(3)', offset: 0.5 }, { transform: 'none', filter: 'brightness(1)' }], { duration: 560, easing: 'ease-in-out' });
    await sleep(560);
  },
  async status(e) {
    const el = elOf(e.uid); if (!el) return;
    el.classList.toggle('st-' + e.k, e.on);
    const p = ctr(el);
    if (e.on) { float(p.x, p.y - 8, ST_NAMES[e.k], 'info'); FX.burst(p.x, p.y, ST_FX[e.k], 20); FX.ring(p.x, p.y, ST_FX[e.k], 60); SFX.play(e.k === 'bleed' ? 'hit' : 'spell'); }
    const m = ui.g.getChar(e.uid); if (m) setMinionStats(el, m);
  },
  async tick(e) { const el = elOf(e.uid); if (!el) return; const p = ctr(el); FX.burst(p.x, p.y, ST_FX[e.k], 14); },
  async miss(e) {
    const d = elOf(e.d); if (!d) return; const p = ctr(d);
    float(p.x, p.y, 'Errou!', 'info'); SFX.play('err'); logLine('sys', nm(e.a) + ' errou o ataque (Confusão)');
    d.animate([{ transform: 'none' }, { transform: 'translateX(14px) rotate(4deg)', offset: .4 }, { transform: 'none' }], { duration: 300 });
    await sleep(320);
  },
  async bounce(e) {
    const el = elOf(e.uid); if (!el) return; el.classList.add('dying'); el.classList.remove('ready', 'targetable');
    const p = ctr(el); FX.burst(p.x, p.y, 'arcane', 22); FX.ring(p.x, p.y, 'arcane', 70); SFX.play('spell'); float(p.x, p.y, 'Devolvido', 'info');
    logLine('sys', nm(e.uid) + (e.hand ? ' voltou à mão' : ' voltou ao baralho'));
    await el.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-50px) scale(.25) rotate(25deg)', opacity: 0 }], { duration: 420, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => 0);
    el.style.transition = 'width .25s, margin .25s'; el.style.width = '0'; el.style.margin = '0 -3px';
    await sleep(250); el.remove();
  },
  async copy(e) {
    const el = elOf(e.uid), m = ui.g.getChar(e.uid); if (!el) return; if (m) setMinionStats(el, m);
    const p = ctr(el); float(p.x, p.y, 'Copiou', 'buff'); FX.burst(p.x, p.y, 'arcane', 20); FX.ring(p.x, p.y, 'arcane', 80); SFX.play('spell');
    await sleep(420);
  },
  async noCard(e) { toast((e && e.msg) || 'Nenhuma magia no baralho'); await sleep(300); },
  async handSwap(e) { toast(e.msg || 'Mãos trocadas'); SFX.play('spell'); render(); await sleep(650); },
  async dice(e) { const h = elOf('H' + e.side); const q = h ? ctr(h) : { x: innerWidth / 2, y: innerHeight / 2 }; float(q.x, q.y - 40, 'Dado: ' + e.n, 'info'); logLine(e.side === 0 ? 'me' : 'foe', 'Dado do Destino: ' + e.n); SFX.play('spell'); await sleep(900); },
  async stadium(e) {
    const c = CARDS[e.id], el = $('#stadium');
    logLine('sys', 'Estádio: ' + c.name + (e.old ? ' (substitui ' + CARDS[e.old].name + ')' : ''));
    if (e.old && el) { const q = ctr(el); FX.burst(q.x, q.y, 'shadow', 16); }
    setStadiumSlot(e.id, e.side, true); refreshMinions();
    if (el) { const q = ctr(el); FX.ring(q.x, q.y, c.style, 110); FX.burst(q.x, q.y, c.style, 26); }
    banner(c.name);
    await sleep(RM ? 0 : 650);
  },
  async stadiumTick(e) { const el = $('#stadium'); if (!el) return; const q = ctr(el); FX.ring(q.x, q.y, CARDS[e.id].style, 90); el.animate([{ transform: 'none' }, { transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 420 }); await sleep(300); },
  async turn(e) {
    updateHud(); SFX.play('turn'); banner(e.side === 0 ? 'Seu turno' : 'Turno do rival');
    logLine('sys', 'Turno ' + Math.ceil(e.turn / 2) + ' · ' + (e.side === 0 ? 'Você' : 'Rival'));
    await sleep(850);
  },
  async endTurn(e) {
    $$('.minion.frozen', BOARD[e.side]).forEach((m) => { m.classList.remove('frozen'); const p = ctr(m); FX.burst(p.x, p.y, 'frost', 8); });
    ui.style = 'hit';
  },
  async over() { /* tratado em flush() */ },
};

async function flush() {
  const s = ui.session, ev = ui.g.events; ui.g.events = [];
  await playEvents(ev, s);
  if (ui.session !== s) return false;
  render();
  if (ui.g.over) { finish(s); return false; }
  return true;
}
async function commit(fn) {
  if (ui.busy || !ui.g || ui.g.over) return;
  const s = ui.session; ui.busy = true; hidePreview(); lockUI();
  let ok = false;
  try { ok = fn(); } catch (err) { console.error(err); }
  if (!ok) { ui.busy = false; toast('Jogada inválida'); SFX.play('err'); render(); return; }
  const alive = await flush();
  if (alive && ui.session === s) { ui.busy = false; render(); }
}
function lockUI() { $$('.minion.ready').forEach((m) => m.classList.remove('ready')); $$('.hcard.can').forEach((m) => m.classList.remove('can')); $$('.power.usable').forEach((m) => m.classList.remove('usable')); }

/* ------------------------------------------------------------ IA e turnos */
async function aiTurn(s) {
  const g = ui.g; ui.busy = true; render();
  await sleep(450);
  let n = 0;
  while (!g.over && n++ < 40) {
    if (ui.session !== s) return;
    const a = AI.choose(g, 1, ui.level);
    if (a.type === 'end') break;
    await sleep(380 + Math.random() * 380);
    if (ui.session !== s) return;
    let ok = false;
    try {
      if (a.type === 'play') ok = g.play(1, a.idx, a.target, a.pos);
      else if (a.type === 'attack') ok = g.attack(1, a.a, a.d);
      else if (a.type === 'mpower') ok = g.useMinionPower(1, a.u, a.i, a.target);
      else ok = g.usePower(1, a.target);
    } catch (err) { console.error(err); }
    if (!ok) break;
    if (!(await flush())) return;
  }
  if (g.over || ui.session !== s) return;
  await sleep(320);
  g.endTurn(1); g.beginTurn(0);
  if (!(await flush())) return;
  ui.busy = false; render();
}
async function endTurn() {
  if (!canAct()) return;
  cancelAll(); const s = ui.session, g = ui.g;
  ui.busy = true; hidePreview(); lockUI(); updateHud(); SFX.play('click');
  if (NET.on) {
    if (NET.role === 'guest') { mpSend({ a: 'end' }); NET.waiting = true; ui.busy = false; render(); return; }
    g.endTurn(0); g.beginTurn(1);
    if (!(await flush())) return;
    ui.busy = false; render(); return;
  }
  g.endTurn(0); g.beginTurn(1);
  if (!(await flush())) return;
  await aiTurn(s);
}

/* ------------------------------------------------------------ pré-visualização */
function glossFor(c, kws, frozen, m) {
  const rows = kws.map((k) => '<div><b>' + KW_NAMES[k] + ':</b> ' + KW_DESC[k] + '</div>');
  const tx = c.text || '';
  if (tx.includes('Suporte')) rows.push('<div><b>Suporte:</b> efeito ativado quando um lacaio aliado ataca.</div>');
  if (tx.includes('Fim de turno')) rows.push('<div><b>Fim de turno:</b> efeito ativado quando o seu turno termina.</div>');
  if (tx.includes('Início do turno')) rows.push('<div><b>Início do turno:</b> efeito ativado quando o seu turno começa.</div>');
  if (c.pw) rows.push('<div><b>Poder:</b> gasta mana para usar o efeito ativo de um lacaio em campo. Uma vez por turno, até no turno em que ele entra. Silêncio remove.</div>');
  if (tx.includes('Descobrir')) rows.push('<div><b>Descobrir:</b> escolha 1 entre 3 cartas aleatórias.</div>');
  if (tx.includes('Combo')) rows.push('<div><b>Combo:</b> bônus se você já jogou outra carta neste turno.</div>');
  if (c.type === 'stadium' || tx.includes('Estádio')) rows.push('<div><b>Estádio:</b> fica no centro da mesa e afeta os dois jogadores. Só existe um por vez: ao entrar outro, este sai na hora.</div>');
  [['conf', 'Confus'], ['bleed', 'Sangr'], ['burn', 'Queim'], ['pois', 'Envenen']].forEach(([k, w]) => { if (tx.includes(w)) rows.push('<div><b>' + ST_NAMES[k] + ':</b> ' + ST_DESC[k] + '</div>'); });
  if (m) ['conf', 'bleed', 'burn', 'pois'].forEach((k) => { const on = k === 'conf' ? ui.g.isConf(m) : k === 'burn' ? m.burn > 0 : !!m[k]; if (on) rows.push('<div><b>Agora está ' + ST_NAMES[k].toLowerCase() + '.</b></div>'); });
  if ((c.text || '').includes('Grito de Guerra')) rows.push('<div><b>Grito de Guerra:</b> efeito ao jogar da mão.</div>');
  if ((c.text || '').includes('Último Suspiro')) rows.push('<div><b>Último Suspiro:</b> efeito quando o lacaio morre.</div>');
  if ((c.text || '').includes('Congela')) rows.push('<div><b>Congelar:</b> o alvo não ataca no próximo turno dele.</div>');
  if ((c.text || '').includes('Silencia')) rows.push('<div><b>Silenciar:</b> remove palavras-chave, efeitos e congelamento do lacaio.</div>');
  if (frozen) rows.push('<div><b>Congelado:</b> não pode atacar neste turno.</div>');
  return rows.length ? '<div class="gloss">' + rows.join('') + '</div>' : '';
}
function refsOf(c) {
  const ids = [], seen = new Set([c.id]);
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach(walk); return; }
    [o.id, ...(Array.isArray(o.ids) ? o.ids : [])].forEach((x) => { if (typeof x === 'string' && CARDS[x] && !seen.has(x)) { seen.add(x); ids.push(x); } });
    Object.keys(o).forEach((k) => { if (typeof o[k] === 'object') walk(o[k]); });
  };
  [c.bc, c.dr, c.fx, c.pw, c.ab_refs].forEach(walk);
  (c.refs || []).forEach((x) => { if (CARDS[x] && !seen.has(x)) { seen.add(x); ids.push(x); } });
  return ids.slice(0, 4);
}
function refsHTML(c) {
  const r = refsOf(c); if (!r.length) return '';
  return '<div class="prefs"><div class="prefs-t">Cartas relacionadas</div><div class="prefs-row">' + r.map((id) => '<div class="pref">' + cardHTML(CARDS[id]) + '</div>').join('') + '</div></div>';
}
const PV_CACHE = new Map();
function pvCached(key, make) { let h = PV_CACHE.get(key); if (h === undefined) { h = make(); if (PV_CACHE.size > 120) PV_CACHE.clear(); PV_CACHE.set(key, h); } return h; }
let pvEl = null;
function showPreview(el) {
  if (ui.aim || (ui.drag && ui.drag.moved)) return;
  const pv = $('#preview'); let html = '';
  if (el.classList.contains('b-row') || el.classList.contains('bc')) { const c = CARDS[el.dataset.id]; html = pvCached('b' + c.id, () => cardHTML(c) + refsHTML(c) + glossFor(c, c.kw, false)); }
  else if (!ui.g) return;
  else if (el.classList.contains('minion')) {
    const m = ui.g.getChar(el.dataset.uid), c = CARDS[el.dataset.id]; if (!m) return;
    const kws = Object.keys(m.kw).filter((k) => m.kw[k]); html = pvCached('m' + c.id + m.atk + '/' + m.hp + '/' + m.maxHp + kws.join() + (m.frozen ? 'f' : '') + (m.silenced ? 's' : '') + (m.bleed ? 'b' : '') + (m.burn ? 'u' : '') + (m.pois ? 'p' : '') + (m.conf ? 'c' : ''), () => cardHTML(c, { atk: m.atk, hp: m.hp, maxHp: m.maxHp }) + refsHTML(c) + glossFor(c, kws, m.frozen, m) + (m.silenced ? '<div class="gloss"><div><b>Silenciado:</b> perdeu palavras-chave e efeitos.</div></div>' : ''));
  } else if (el.classList.contains('stad')) { const c = CARDS[el.dataset.sid]; if (!c) return; html = cardHTML(c) + refsHTML(c) + glossFor(c, [], false);
  } else if (el.classList.contains('hcard')) {
    const i = $$('.hcard', HAND[0]).indexOf(el), inst = ui.g.players[0].hand[i]; if (!inst) return;
    const c = CARDS[inst.id]; html = cardHTML(c) + refsHTML(c) + glossFor(c, c.kw, false);
  } else if (el.classList.contains('power')) {
    const side = el.id === 'pwr0' ? 0 : 1, hp = HEROES[ui.g.players[side].cls].power;
    html = '<div class="gloss"><div><b>' + (UIA['power_' + ui.g.players[side].cls] ? '' : ico(PW_ICO[ui.g.players[side].cls]) + ' ') + hp.name + '</b> · ' + hp.cost + ' de mana</div><div>' + hp.text + '</div><div>Uma vez por turno.</div></div>';
  } else return;
  if (pv._k !== html) { pv.innerHTML = html; pv._k = html; }
  pvEl = el; pv.classList.add('show');
  const r = el.getBoundingClientRect(), w = pv.offsetWidth;
  let left = (r.left + r.width / 2 < innerWidth / 2) ? r.right + 14 : r.left - w - 14;
  if (el.classList.contains('hcard')) left = innerWidth - w - 10;
  pv.style.left = Math.max(8, Math.min(innerWidth - w - 8, left)) + 'px';
}
function hidePreview() { pvEl = null; $('#preview').classList.remove('show'); }
let pressT = 0;
document.addEventListener('pointerover', (e) => {
  if (e.pointerType === 'touch' || !ui.inGame) return;
  const t = e.target.closest('.minion, .power, .stad.on'); if (t && t !== pvEl) showPreview(t);
});
document.addEventListener('pointerout', (e) => {
  if (e.pointerType === 'touch' || !pvEl) return;
  const to = e.relatedTarget; if (to && pvEl.contains(to)) return; // continua dentro do mesmo elemento
  hidePreview();
});

/* ------------------------------------------------------------ mira (setas) */
const aimSvg = $('#aimsvg'), aimPath = $('#aimpath'), aimHead = $('#aimhead');
aimPath.setAttribute('stroke', 'currentColor');
function startAim(o) {
  cancelAim(true);
  ui.aim = o; hidePreview();
  o.src.classList.add('aiming');
  $$('[data-uid]').forEach((el) => { if (o.valid.has(el.dataset.uid)) { el.classList.add('targetable'); el.style.setProperty('--tc', o.color); } });
  aimSvg.style.color = o.color; aimSvg.classList.add('on');
  updateAim(ui.mx, ui.my);
  SFX.play('click');
}
function updateAim(x, y) {
  const a = ui.aim; if (!a) return;
  const s = ctr(a.src);
  let ex = x, ey = y;
  $$('.aimed').forEach((el) => el.classList.remove('aimed'));
  const under = document.elementFromPoint(x, y), tg = under && under.closest('[data-uid]');
  if (tg && a.valid.has(tg.dataset.uid)) { const t = ctr(tg); ex = t.x; ey = t.y; tg.classList.add('aimed'); }
  const cx = (s.x + ex) / 2, cy = Math.min(s.y, ey) - Math.hypot(ex - s.x, ey - s.y) * 0.22;
  const ang = Math.atan2(ey - cy, ex - cx), bx = ex - Math.cos(ang) * 14, by = ey - Math.sin(ang) * 14;
  aimPath.setAttribute('d', 'M' + s.x + ',' + s.y + ' Q' + cx + ',' + cy + ' ' + bx + ',' + by);
  aimHead.setAttribute('transform', 'translate(' + ex + ',' + ey + ') rotate(' + (ang * 180 / Math.PI) + ')');
}
function cancelAim(silent) {
  const a = ui.aim; if (!a) return;
  ui.aim = null; ui.cancelT = performance.now();
  a.src.classList.remove('aiming');
  $$('.targetable').forEach((el) => { el.classList.remove('targetable'); el.style.removeProperty('--tc'); });
  $$('.aimed').forEach((el) => el.classList.remove('aimed'));
  aimSvg.classList.remove('on');
  if (a.cancel) a.cancel();
  if (!silent) render();
}
function pickAim(uid) {
  const a = ui.aim; if (!a) return;
  ui.aim = null;
  a.src.classList.remove('aiming');
  $$('.targetable').forEach((el) => { el.classList.remove('targetable'); el.style.removeProperty('--tc'); });
  $$('.aimed').forEach((el) => el.classList.remove('aimed'));
  aimSvg.classList.remove('on');
  a.pick(uid);
}
function clearSel() { ui.sel = -1; $$('.hcard.selected').forEach((e) => e.classList.remove('selected')); hidePreview(); }
function cancelAll() {
  if (ui.drag && ui.drag.kind === 'hand' && ui.drag.el) { ui.drag.el.classList.remove('dragging'); ui.drag.el.style.transform = ''; }
  ui.drag = null; BOARD[0].classList.remove('dropping');
  cancelAim(); clearSel();
}

/* ------------------------------------------------------------ entrada do jogador */
function canAct() { return ui.inGame && ui.g && !ui.busy && ui.g.active === 0 && !NET.waiting && !ui.g.over && $$('.overlay').every((o) => o.hidden); }
function dropPos(x) {
  let pos = 0;
  $$('.minion', BOARD[0]).forEach((m) => { const r = m.getBoundingClientRect(); if (x > r.left + r.width / 2) pos++; });
  return pos;
}
function tryPlay(idx, pos) {
  const g = ui.g, reason = g.playReason(0, idx);
  if (reason) { toast(reason); SFX.play('err'); clearSel(); return; }
  const inst = g.players[0].hand[idx], c = CARDS[inst.id], spec = g.targetSpec(c, 0);
  if (pos == null) pos = g.players[0].board.length;
  if (spec) {
    const vt = g.validTargets(0, spec);
    if (vt.length) {
      const el = handElByUid(inst.uid); ui.sel = idx; if (el) el.classList.add('selected');
      startAim({ src: el, valid: new Set(vt.map((t) => t.uid)), color: hostile(c.type === 'spell' ? c.fx : c.bc) ? '#ff6d5a' : '#ffd36b', hint: 'Escolha um alvo válido', cancel: () => clearSel(), pick: (uid) => { clearSel(); commit(() => g.play(0, idx, uid, pos)); } });
      return;
    }
  }
  clearSel(); commit(() => g.play(0, idx, null, pos));
}
function startAttackAim(mn) {
  const g = ui.g, uid = mn.dataset.uid, tg = g.attackTargets(0, uid);
  const taunt = g.players[1].board.some((m) => m.kw.taunt);
  startAim({ src: mn, valid: new Set(tg.map((t) => t.uid)), color: '#ff6d5a', hint: taunt ? 'Um lacaio com Provocar precisa ser atacado primeiro' : 'Esse alvo não pode ser atacado agora', pick: (t) => commit(() => g.attack(0, uid, t)) });
}
function onPower() {
  if (performance.now() - ui.cancelT < 250) return;
  if (!canAct()) return;
  const g = ui.g, p = g.players[0];
  if (!g.canPower(0)) { toast(p.powerUsed ? 'Poder heroico já usado neste turno' : p.mana < 2 ? 'Mana insuficiente' : 'Seu campo está cheio'); SFX.play('err'); return; }
  const hp = g.heroPower(0);
  if (hp.tgt) {
    const vt = g.validTargets(0, hp.tgt);
    startAim({ src: $('#pwr0'), valid: new Set(vt.map((t) => t.uid)), color: hostile(hp.fx) ? '#ff6d5a' : '#ffd36b', hint: 'Escolha um alvo válido', pick: (uid) => commit(() => g.usePower(0, uid)) });
  } else commit(() => g.usePower(0, null));
}
function onMinionPower(btn) {
  if (performance.now() - ui.cancelT < 250) return;
  const mn = btn.closest('.minion'); if (!mn || !mn.classList.contains('mine')) return;
  if (!canAct()) return;
  const g = ui.g, uid = mn.dataset.uid, i = +btn.dataset.i, m = g.getChar(uid), pw = m && (m.pw || [])[i];
  if (!pw) return;
  if (!g.canMinionPower(0, uid, i)) {
    toast(m.pwUsed && m.pwUsed[i] ? 'Poder já usado neste turno' : g.players[0].mana < pw.cost ? 'Mana insuficiente' : 'Sem alvos válidos'); SFX.play('err'); return;
  }
  if (pw.tgt) {
    const vt = g.validTargets(0, pw.tgt);
    startAim({ src: mn, valid: new Set(vt.map((t) => t.uid)), color: hostile(pw.fx) ? '#ff6d5a' : '#9be7ff', hint: 'Escolha um alvo válido', pick: (t) => commit(() => g.useMinionPower(0, uid, i, t)) });
  } else commit(() => g.useMinionPower(0, uid, i, null));
}
document.addEventListener('pointerdown', (e) => {
  ui.mx = e.clientX; ui.my = e.clientY;
  if (!ui.inGame || (e.button && e.button > 0)) return;
  const t = e.target;
  if (e.pointerType === 'touch') {
    clearTimeout(pressT);
    const m = t.closest('.minion, .power, .stad.on');
    if (m) pressT = setTimeout(() => { if (!ui.drag || !ui.drag.moved) showPreview(m); }, 380);
  }
  if (ui.aim) {
    const tg = t.closest('[data-uid]');
    if (tg && ui.aim.valid.has(tg.dataset.uid)) pickAim(tg.dataset.uid);
    else if (tg && tg !== ui.aim.src) { toast(ui.aim.hint || 'Alvo inválido'); SFX.play('err'); }
    else cancelAim();
    return;
  }
  const pb = t.closest('.mpb');
  if (pb) { onMinionPower(pb); return; }
  if (!canAct()) return;
  const hc = t.closest('.hcard.mine');
  if (hc) { ui.drag = { kind: 'hand', el: hc, idx: $$('.hcard', HAND[0]).indexOf(hc), sx: e.clientX, sy: e.clientY, moved: false }; return; }
  const mn = t.closest('.minion.mine.ready');
  if (mn) { startAttackAim(mn); ui.drag = { kind: 'aim', sx: e.clientX, sy: e.clientY, moved: false }; }
});
document.addEventListener('pointermove', (e) => {
  ui.mx = e.clientX; ui.my = e.clientY;
  const d = ui.drag;
  if (d) {
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) > 9) {
      d.moved = true; clearTimeout(pressT); hidePreview();
      if (d.kind === 'hand') { d.el.classList.add('dragging'); clearSel(); }
    }
    if (d.kind === 'hand' && d.moved) {
      d.el.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.12) rotate(0deg)';
      BOARD[0].classList.toggle('dropping', e.clientY < HAND[0].getBoundingClientRect().top - 8);
    }
  }
  if (ui.aim) updateAim(e.clientX, e.clientY);
}, { passive: true });
document.addEventListener('pointerup', (e) => {
  clearTimeout(pressT); if (e.pointerType === 'touch') hidePreview();
  const d = ui.drag; ui.drag = null; BOARD[0].classList.remove('dropping');
  if (!d) return;
  if (d.kind === 'hand') {
    d.el.classList.remove('dragging'); d.el.style.transform = '';
    if (!canAct()) return;
    if (!d.moved) {
      if (COARSE) { if (ui.sel === d.idx) tryPlay(d.idx); else { clearSel(); ui.sel = d.idx; d.el.classList.add('selected'); showPreview(d.el); SFX.play('click'); } }
      else tryPlay(d.idx);
    } else if (e.clientY < HAND[0].getBoundingClientRect().top - 8) tryPlay(d.idx, dropPos(e.clientX));
  } else if (d.kind === 'aim' && ui.aim) {
    if (d.moved || Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 12) {
      const under = document.elementFromPoint(e.clientX, e.clientY), tg = under && under.closest('[data-uid]');
      if (tg && ui.aim.valid.has(tg.dataset.uid)) pickAim(tg.dataset.uid);
      else if (tg && tg !== ui.aim.src) { toast(ui.aim.hint || 'Alvo inválido'); SFX.play('err'); cancelAim(); }
      else cancelAim();
    }
  }
});
document.addEventListener('pointercancel', () => { clearTimeout(pressT); cancelAll(); });
document.addEventListener('contextmenu', (e) => { if (ui.inGame) { e.preventDefault(); cancelAll(); } });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (!$('#mp').hidden) { closeMp(); return; } if (!$('#builder').hidden && $('#coll').hidden) { if (document.activeElement && document.activeElement.id === 'bSearch' && document.activeElement.value) { document.activeElement.value = ''; B.q = ''; renderGrid(); } else closeBuilder(); return; } if (!$('#packs').hidden) return; if (!$('#shop').hidden) { closeShop(); return; } if (!$('#coll').hidden) closeColl(); else if (ui.aim || ui.drag || ui.sel >= 0) cancelAll(); else if (ui.inGame && $('#pause').hidden && $('#mull').hidden && $('#end').hidden) $('#pause').hidden = false; else $('#pause').hidden = true; }
  if ((e.key === 'm' || e.key === 'M') && ui.inGame && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) { MUS.toggle(); return; }
  if (e.key === 'Enter' && ui.inGame && canAct() && document.activeElement === document.body) endTurn();
});
$('#slotMine').addEventListener('click', (e) => { if (e.target.closest('.power')) onPower(); });
$('#endBtn').addEventListener('click', () => endTurn());
addEventListener('resize', () => { layoutHand(0); layoutHand(1); });

/* ------------------------------------------------------------ menu, troca inicial, fim */
const DIFFS = [{ l: 1, n: 'Aprendiz', d: 'Joga sem pensar muito' }, { l: 2, n: 'Veterano', d: 'Equilibrado' }, { l: 3, n: 'Mestre', d: 'Calcula um passo à frente' }];
function buildMenu() {
  const hp = $('#heroPick'); hp.innerHTML = '';
  Object.values(HEROES).forEach((h) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hpick c-' + h.cls; b.setAttribute('aria-pressed', h.cls === ui.hero);
    b.innerHTML = '<div class="hp-art">' + heroArt(h.cls) + '</div><h3>' + h.name + '</h3><p>' + h.blurb + '</p><div class="pw">' + (UIA['power_' + h.cls] ? '' : ico(PW_ICO[h.cls]) + ' ') + '<b>' + h.power.name + '</b><br>' + h.power.text + '</div>';
    b.onclick = () => { ui.hero = h.cls; SV.hero = h.cls; persist(); SFX.init(); SFX.play('click'); $$('.hpick').forEach((x) => x.setAttribute('aria-pressed', x === b)); refreshDeckPick(); };
    hp.appendChild(b);
  });
  const dp = $('#diffPick'); dp.innerHTML = '';
  DIFFS.forEach((d) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'diff'; b.setAttribute('aria-pressed', d.l === ui.level); b.innerHTML = d.n + '<small>' + d.d + '</small>';
    b.onclick = () => { ui.level = d.l; SV.level = d.l; persist(); SFX.init(); SFX.play('click'); $$('#diffPick .diff').forEach((x) => x.setAttribute('aria-pressed', x === b)); };
    dp.appendChild(b);
  });
  const rp = $('#rivalPick'); rp.innerHTML = '';
  [{ k: 'rand', ico: ico('hero_rand'), n: 'Aleatório' }].concat(Object.values(HEROES).map((h) => ({ k: h.cls, ico: ico('hero_' + h.cls), n: CLS_NAMES[h.cls] }))).forEach((r) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'diff rv'; b.setAttribute('aria-pressed', r.k === ui.rival); b.innerHTML = '<span class="ico">' + r.ico + '</span>' + r.n;
    b.onclick = () => { ui.rival = r.k; SV.rival = r.k; persist(); SFX.init(); SFX.play('click'); $$('#rivalPick .diff').forEach((x) => x.setAttribute('aria-pressed', x === b)); };
    rp.appendChild(b);
  });
  refreshDeckPick();
  const s = loadStats();
  $('#statsLine').textContent = s.w + s.l ? 'Vitórias: ' + s.w + ' · Derrotas: ' + s.l : 'Sua primeira partida está esperando.';
}
function showMenu() {
  if (NET.on) { mpSend({ t: 'bye' }); mpTeardown(); }
  if (SV.welcome) { SV.welcome = false; persist(); setTimeout(() => toast('Coleção inicial liberada: 1 cópia de cada carta comum e 400 moedas. Abra pacotes na Loja!', true), 400); }
  ui.session++; ui.inGame = false; ui.busy = true; ui.g = null; cancelAim(true);
  ['#mull', '#end', '#pause'].forEach((s) => { $(s).hidden = true; });
  MUS.stop();
  $('#game').hidden = true; $('#builder').hidden = true; $('#menu').hidden = false; hidePreview(); buildMenu(); goldUI();
}
function mulliganUI() {
  return new Promise((resolve) => {
    const g = ui.g, hand = g.players[0].hand, row = $('#mullRow'), ok = $('#mullOk'), out = new Set();
    row.innerHTML = '';
    const upd = () => { ok.textContent = out.size ? 'Trocar ' + out.size + (out.size > 1 ? ' cartas' : ' carta') : 'Manter'; };
    hand.forEach((h, i) => {
      const c = CARDS[h.id], d = document.createElement('div'); d.className = 'mcard'; d.innerHTML = cardHTML(c) + (h.id === 'moeda' ? '<span class="badge">Não pode trocar</span>' : '');
      d.onclick = () => { if (h.id === 'moeda') return; if (out.has(i)) out.delete(i); else out.add(i); d.classList.toggle('out', out.has(i)); SFX.play('click'); upd(); };
      row.appendChild(d);
    });
    upd(); $('#mull').hidden = false;
    ok.onclick = () => { $('#mull').hidden = true; SFX.play('click'); resolve([...out]); };
  });
}
async function startGame() {
  SFX.init(); SFX.play('click');
  const s = ++ui.session;
  ui.busy = true; ui.inGame = true; ui.names = {}; ui.sel = -1; ui.lastRect = null; ui.style = 'hit';
  const foes = Object.keys(HEROES).filter((c) => c !== ui.hero), foe = ui.rival !== 'rand' ? ui.rival : foes[Math.floor(Math.random() * foes.length)];
  const mine = chosenDeck();
  ui.g = new Game({ heroes: [ui.hero, foe], decks: [mine ? mine.cards : CE.buildDeck(ui.hero, SV.col), null] }); ui.g.setup(); ui.g.manual = [0];
  $('#menu').hidden = true; $('#game').hidden = false; $('#end').hidden = true; $('#pause').hidden = true; $('#logp').innerHTML = '';
  MUS.start();
  BOARD.forEach((b) => { b.innerHTML = ''; }); HAND.forEach((h) => { h.innerHTML = ''; });
  buildHeroes(); render();
  logLine('sys', 'Você: ' + HEROES[ui.hero].name + (mine ? ' (' + mine.name + ')' : '') + ' contra ' + HEROES[foe].name);
  const swap = await mulliganUI();
  if (ui.session !== s) return;
  ui.g.mulligan(0, swap); ui.g.aiMulligan(1); ui.g.events = [];
  HAND[0].innerHTML = ''; render();
  await sleep(250);
  ui.g.beginTurn(ui.g.first);
  if (!(await flush())) return;
  if (ui.g.active === 1) await aiTurn(s); else { ui.busy = false; render(); }
}
async function finish(s) {
  const g = ui.g, win = g.winner === 0, draw = g.winner === -1;
  ui.busy = true; lockUI(); cancelAll(); MUS.stop(2.2);
  const st = loadStats(); if (win) st.w++; else if (!draw) st.l++; saveStats(st);
  [0, 1].forEach((side) => { if (g.players[side].hero.hp <= 0) { const el = elOf('H' + side); if (el) { const p = ctr(el); for (let i = 0; i < 5; i++) setTimeout(() => FX.burst(p.x + (Math.random() - .5) * 60, p.y + (Math.random() - .5) * 60, 'fire', 30), i * 140); SFX.play('bighit'); } } });
  await sleep(1300);
  if (ui.session !== s) return;
  const end = $('#end'); end.className = 'overlay ' + (win ? 'win' : 'lose');
  $('#endTitle').textContent = draw ? 'Empate' : (win ? 'Vitória' : 'Derrota');
  $('#endSub').textContent = (win ? 'Você derrotou ' + HEROES[g.players[1].cls].name : (draw ? 'Os dois heróis caíram juntos.' : HEROES[g.players[1].cls].name + ' venceu desta vez')) + ' em ' + Math.ceil(g.turn / 2) + ' turnos.';
  let gain = win ? [0, 12, 20, 32][NET.on ? 2 : ui.level] : 5, note = '';
  $('#endAgain').hidden = NET.on;
  if (win && SV.lastWin !== todayStr()) { gain += 30; SV.lastWin = todayStr(); note = ' · inclui +30 da primeira vitória do dia'; }
  SV.gold += gain; persist(); goldUI();
  $('#endGold').innerHTML = '+' + gain + ' ' + ico('coin') + note;
  end.hidden = false; SFX.play(win ? 'win' : 'lose'); if (win) FX.confetti();
}
$('#btnPlay').onclick = () => startGame();
$('#endAgain').onclick = () => { $('#end').hidden = true; startGame(); };
$('#endMenu').onclick = () => showMenu();
$('#btnMenu').onclick = () => { SFX.play('click'); $('#pause').hidden = false; };
$('#pResume').onclick = () => { $('#pause').hidden = true; };
$('#btnMus').onclick = () => { SFX.init(); MUS.toggle(); };
$('#pMusTog').onclick = () => { SFX.init(); MUS.toggle(); };
$('#volMus').oninput = (e) => { const v = (+e.target.value || 0) / 100; MUS.setVol(v); if (v > 0 && !SV.musicOn) MUS.setOn(true); };
$('#volSfx').oninput = (e) => { SFX.setVol((+e.target.value || 0) / 100); };
$('#volSfx').onchange = () => { persist(); SFX.play('click'); };
MUS.syncUI();
$('#pSurrender').onclick = () => { if (NET.on && ui.g && !ui.g.over) mpSend({ a: 'forfeit' }); const st = loadStats(); if (ui.g && !ui.g.over) { st.l++; saveStats(st); } showMenu(); };
$('#btnSnd').onclick = () => { ui.mute = !ui.mute; $('#btnSnd').innerHTML = ico(ui.mute ? 'mute' : 'sound'); SFX.init(); };
$('#btnLog').onclick = () => { const l = $('#logp'); l.hidden = !l.hidden; l.scrollTop = l.scrollHeight; SFX.play('click'); };

/* coleção (veja shop.js) */
function openColl() { SFX.init(); SFX.play('click'); renderColl(); $('#coll').hidden = false; }
function closeColl() { $('#coll').hidden = true; markSeen(); afterShop(); }
$('#btnColl').onclick = openColl;
$('#collClose').onclick = closeColl;

/* ------------------------------------------------------------ loja, pacotes, moedas e coleção */
const PACK_PRICE = 100, PACK_SIZE = 5;
const CRAFT_COST = { comum: 40, raro: 120, 'lendário': 350 };
const DUP_GOLD = { comum: 5, raro: 20, 'lendário': 80 };
const RAR_NAME = { comum: 'Comum', raro: 'Rara', 'lendário': 'Lendária' };
const collectable = () => Object.values(CARDS).filter((c) => !c.token);
function todayStr() { try { return new Date().toLocaleDateString('en-CA'); } catch (e) { return String(Date.now() / 864e5 | 0); } }
function owned(id) { return SV.col[id] || 0; }
function effMax(c) { return Math.min(CE.maxCopies(c), owned(c.id)); }
function freeAvail() { return SV.daily !== todayStr(); }
function goldUI() {
  $$('[data-gold]').forEach((e) => { e.textContent = SV.gold; });
  const sb = $('#btnShop'); if (sb) sb.classList.toggle('has-free', freeAvail());
}
function grantAll() { collectable().forEach((c) => { SV.col[c.id] = CE.maxCopies(c); }); persist(); goldUI(); }

/* ----- sorteio ----- */
function pullCard(needRare) {
  const r = Math.random() * 100;
  let rar = r < 6 ? 'lendário' : r < 30 ? 'raro' : 'comum';
  if (needRare && rar === 'comum') rar = Math.random() < 0.8 ? 'raro' : 'lendário';
  const list = collectable().filter((c) => c.rarity === rar);
  return list[Math.floor(Math.random() * list.length)];
}
function rollPack() {
  const out = [];
  for (let i = 0; i < PACK_SIZE; i++) {
    const c = pullCard(i === PACK_SIZE - 1 && !out.some((x) => x.c.rarity !== 'comum')), have = owned(c.id), dup = have >= CE.maxCopies(c);
    if (dup) SV.gold += DUP_GOLD[c.rarity]; else { SV.col[c.id] = have + 1; SV.fresh[c.id] = true; }
    out.push({ c, dup, isNew: !dup && have === 0, gold: dup ? DUP_GOLD[c.rarity] : 0 });
  }
  SV.opened = (SV.opened || 0) + 1; persist(); goldUI();
  return out;
}

/* ----- loja ----- */
function renderShop() {
  goldUI();
  const fb = $('#freePack'), free = freeAvail();
  fb.disabled = !free; fb.textContent = free ? 'Abrir grátis' : 'Volta amanhã';
  $('#buyPack').disabled = SV.gold < PACK_PRICE;
  $('#shopSum').textContent = collSummary();
}
function collSummary() {
  const all = collectable(), have = all.filter((c) => owned(c.id) > 0).length;
  return 'Coleção: ' + have + ' de ' + all.length + ' cartas';
}
function openShop() { SFX.init(); SFX.play('click'); renderShop(); $('#shop').hidden = false; }
function afterShop() { goldUI(); if (!$('#builder').hidden) { renderGrid(); renderDeck(); } if (!$('#menu').hidden) buildMenu(); }
function closeShop() { $('#shop').hidden = true; afterShop(); }
$('#btnShop').onclick = openShop;
$('#shopClose').onclick = closeShop;
$('#shopColl').onclick = () => { $('#shop').hidden = true; openColl(); };
$('#buyPack').onclick = () => { if (SV.gold < PACK_PRICE) { toast('Moedas insuficientes'); SFX.play('err'); return; } SV.gold -= PACK_PRICE; persist(); showPack(false); };
$('#freePack').onclick = () => { if (!freeAvail()) return; SV.daily = todayStr(); persist(); showPack(true); };
$('#unlockAll').onclick = () => { grantAll(); renderShop(); toast('Todas as cartas liberadas (modo teste).', true); };

/* ----- abertura de pacote ----- */
let packState = null;
function showPack(free) {
  const res = rollPack(); packState = { res, rev: 0, free };
  const row = $('#pkRow'); row.innerHTML = '';
  res.forEach((r, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pk r-' + r.c.rarity; b.dataset.i = i; b.setAttribute('aria-label', 'Carta ' + (i + 1) + ': toque para revelar');
    b.innerHTML = '<div class="pk-in"><div class="pk-face pk-back"><div class="cback"></div></div><div class="pk-face pk-front">' + cardHTML(r.c) + '<span class="pk-tag ' + (r.isNew ? 'new' : r.dup ? 'dup' : 'cp') + '">' + (r.isNew ? 'NOVA!' : r.dup ? 'Duplicata +' + r.gold + ' ' + ico('coin') : '+1 cópia') + '</span></div></div>';
    b.style.animationDelay = (i * 80) + 'ms';
    b.onclick = () => revealPack(i);
    row.appendChild(b);
  });
  $('#pkSum').textContent = ''; $('#pkAll').hidden = false; $('#pkMore').hidden = true; $('#pkDone').hidden = true;
  $('#pkTitle').textContent = free ? 'Pacote diário' : 'Pacote de cartas';
  $('#shop').hidden = true; $('#packs').hidden = false; SFX.play('turn');
}
function revealPack(i) {
  if (!packState) return;
  const b = $('#pkRow').children[i]; if (!b || b.classList.contains('rev')) return;
  const r = packState.res[i]; b.classList.add('rev'); packState.rev++;
  const rect = b.getBoundingClientRect(), x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
  SFX.play(r.c.rarity === 'lendário' ? 'win' : r.c.rarity === 'raro' ? 'shield' : 'draw');
  if (r.c.rarity !== 'comum') { FX.burst(x, y, r.c.rarity === 'lendário' ? 'gold' : 'arcane', r.c.rarity === 'lendário' ? 40 : 22); }
  if (packState.rev === packState.res.length) endPack();
}
function endPack() {
  const res = packState.res, news = res.filter((r) => r.isNew).length, gold = res.reduce((a, r) => a + r.gold, 0);
  $('#pkSum').innerHTML = (news ? news + (news > 1 ? ' cartas novas' : ' carta nova') : 'Nenhuma carta nova') + (gold ? ' · +' + gold + ' ' + ico('coin') + ' por duplicatas' : '');
  $('#pkAll').hidden = true; $('#pkDone').hidden = false;
  const more = $('#pkMore'); more.hidden = false; more.disabled = SV.gold < PACK_PRICE; more.innerHTML = 'Abrir outro · ' + ico('coin') + ' ' + PACK_PRICE;
  goldUI();
}
$('#pkAll').onclick = () => { const kids = [...$('#pkRow').children]; kids.forEach((b, k) => { if (!b.classList.contains('rev')) setTimeout(() => revealPack(k), k * 160); }); };
$('#pkMore').onclick = () => { if (SV.gold < PACK_PRICE) return; SV.gold -= PACK_PRICE; persist(); showPack(false); };
$('#pkDone').onclick = () => { $('#packs').hidden = true; packState = null; openShop(); };

/* ----- coleção ----- */
let collCls = 'todas', collOwn = 'all';
function renderColl() {
  const tabs = $('#collTabs'); tabs.innerHTML = '';
  ['todas', 'neutro', 'mago', 'guerreiro', 'paladino', 'sacerdote'].forEach((k) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = k === 'todas' ? 'Todas' : CLS_NAMES[k]; b.setAttribute('aria-pressed', collCls === k); if (k !== 'todas') b.style.setProperty('--hc', 'var(--c-' + k + ')');
    b.onclick = () => { collCls = k; renderColl(); }; tabs.appendChild(b);
  });
  $('#collOwn').innerHTML = segHTML2([{ v: 'all', t: 'Todas' }, { v: 'own', t: 'Minhas' }, { v: 'miss', t: 'Faltam' }], collOwn);
  $('#collSum').textContent = collSummary(); goldUI();
  const grid = $('#collGrid'), keep = grid.parentElement.scrollTop; grid.innerHTML = '';
  collectable().filter((c) => (collCls === 'todas' || c.cls === collCls) && (collOwn === 'all' || (collOwn === 'own' ? owned(c.id) > 0 : owned(c.id) < CE.maxCopies(c))))
    .sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name)).forEach((c) => {
      const n = owned(c.id), mx = CE.maxCopies(c), d = document.createElement('div');
      d.className = 'cwrap' + (n ? '' : ' miss') + (SV.fresh[c.id] ? ' fresh' : ''); d.dataset.id = c.id;
      d.innerHTML = cardHTML(c) + '<span class="cid"><b>×' + n + '</b>/' + mx + ' · ' + c.id + '</span>' +
        (n < mx ? '<button type="button" class="craft" data-id="' + c.id + '"' + (SV.gold < CRAFT_COST[c.rarity] ? ' disabled' : '') + '>Criar · ' + ico('coin') + ' ' + CRAFT_COST[c.rarity] + '</button>' : '<span class="full">Completa</span>');
      grid.appendChild(d);
    });
  grid.parentElement.scrollTop = keep;
}
function segHTML2(items, active) { return items.map((i) => '<button type="button" data-v="' + i.v + '" aria-pressed="' + (active === i.v) + '">' + i.t + '</button>').join(''); }
$('#collOwn').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; collOwn = b.dataset.v; SFX.play('click'); renderColl(); });
$('#collGrid').addEventListener('click', (e) => {
  const b = e.target.closest('.craft'); if (!b) return;
  const c = CARDS[b.dataset.id], cost = CRAFT_COST[c.rarity];
  if (SV.gold < cost) { toast('Moedas insuficientes'); SFX.play('err'); return; }
  if (owned(c.id) >= CE.maxCopies(c)) return;
  SV.gold -= cost; SV.col[c.id] = owned(c.id) + 1; SV.fresh[c.id] = true; persist(); SFX.play('shield'); toast(c.name + ' criada.', true);
  renderColl();
});
function markSeen() { if (Object.keys(SV.fresh).length) { SV.fresh = {}; persist(); } }

$$('[data-ico]').forEach((e) => { e.innerHTML = ico(e.dataset.ico); });
/* ------------------------------------------------------------ montador de baralhos */
const B = { own: 'own', cls: 'mago', deck: null, tab: 'all', cost: null, type: null, q: '', view: 'pool', undo: null };
const bRoot = $('#builder'), bGrid = $('#bGrid'), bList = $('#bList'), bPanel = $('#bDeckPanel'), bMain = $('#bMain');
const norm = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const bucketOf = (c) => Math.min(7, c.cost);
const heroShort = (cls) => HEROES[cls].name.split(',')[0];
const plain = (t) => (t || '').replace(/\*\*/g, '').replace(/\n/g, ' ');

function newDeck(cls) {
  const n = SV.decks.filter((d) => d.cls === cls).length + 1;
  return { id: 'd' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36), name: 'Baralho ' + n + ' · ' + CLS_NAMES[cls], cls, cards: [] };
}
function counts() { const m = {}; B.deck.cards.forEach((id) => { m[id] = (m[id] || 0) + 1; }); return m; }
function deckStats(cards) {
  const cs = cards.map((id) => CARDS[id]);
  const minions = cs.filter((c) => c.type === 'minion').length;
  return { n: cs.length, minions, spells: cs.length - minions, stadiums: cs.filter((c) => c.type === 'stadium').length, taunts: cs.filter((c) => c.kw.includes('taunt')).length, avg: cs.length ? cs.reduce((a, c) => a + c.cost, 0) / cs.length : 0, cheap: cs.filter((c) => c.cost <= 2).length, exp: cs.filter((c) => c.cost >= 6).length };
}
function keep() { const was = SV.decks.includes(B.deck); if (!was) SV.decks.push(B.deck); persist(); if (!was) renderHeader(); }

/* ----- abrir / fechar ----- */
function pickDeckFor(cls, deckId) {
  const mine = SV.decks.filter((d) => d.cls === cls);
  if (deckId === 'new') return newDeck(cls);
  return mine.find((x) => x.id === (deckId || SV.sel[cls])) || mine[0] || newDeck(cls);
}
function openBuilder(cls, deckId) {
  SFX.init(); SFX.play('click');
  B.cls = cls; B.deck = pickDeckFor(cls, deckId); B.tab = 'all'; B.cost = null; B.type = null; B.q = ''; B.undo = null; B.view = 'pool';
  $('#bSearch').value = '';
  $('#menu').hidden = true; bRoot.hidden = false;
  $('#bHint').hidden = !!SV.hintOff;
  renderAll(); bGrid.scrollTop = 0;
}
function closeBuilder() {
  bRoot.hidden = true; $('#menu').hidden = false; hidePreview(); buildMenu();
}
function switchClass(cls, deckId) {
  B.cls = cls; B.deck = pickDeckFor(cls, deckId); B.tab = 'all'; B.cost = null; B.undo = null;
  renderAll(); bGrid.scrollTop = 0;
}

/* ----- filtros e coleção ----- */
function filtered() {
  const q = norm(B.q.trim());
  return CE.poolFor(B.cls).filter((c) => {
    if (B.own === 'own' && owned(c.id) < 1) return false;
    if (B.tab === 'class' && c.cls !== B.cls) return false;
    if (B.tab === 'neutro' && c.cls !== 'neutro') return false;
    if (B.cost != null && bucketOf(c) !== B.cost) return false;
    if (B.type && c.type !== B.type) return false;
    if (q && !(norm(c.name).includes(q) || norm(plain(c.text)).includes(q) || (c.type === 'spell' && 'magia'.includes(q)) || (c.type === 'stadium' && ('estadio'.includes(q) || 'terreno'.includes(q))) || (c.type === 'minion' && 'lacaio'.includes(q)))) return false;
    return true;
  }).sort((a, b) => a.cost - b.cost || (a.type === b.type ? 0 : a.type === 'minion' ? -1 : 1) || a.name.localeCompare(b.name));
}
function segHTML(items, active, attr) {
  return items.map((i) => '<button type="button" ' + attr + '="' + i.v + '" aria-pressed="' + (String(active) === String(i.v)) + '">' + i.t + '</button>').join('');
}
function renderFilters() {
  $('#bTabs').innerHTML = segHTML([{ v: 'all', t: 'Todas' }, { v: 'class', t: 'Da classe' }, { v: 'neutro', t: 'Neutras' }], B.tab, 'data-t');
  $('#bCosts').innerHTML = segHTML([{ v: '', t: 'Custo' }].concat([0, 1, 2, 3, 4, 5, 6, 7].map((n) => ({ v: n, t: n === 7 ? '7+' : n }))), B.cost == null ? '' : B.cost, 'data-c');
  $('#bOwn').innerHTML = segHTML([{ v: 'own', t: 'Minhas' }, { v: 'all', t: 'Ver tudo' }], B.own, 'data-o');
  $('#bTypes').innerHTML = segHTML([{ v: '', t: 'Tudo' }, { v: 'minion', t: 'Lacaios' }, { v: 'spell', t: 'Magias' }, { v: 'stadium', t: 'Estádios' }], B.type || '', 'data-y');
}
function bcHTML(c) {
  return '<div class="bc c-' + c.cls + '" data-id="' + c.id + '" tabindex="0" role="button">' + cardHTML(c) +
    '<div class="bc-foot"><span class="pips">' + '<i></i>'.repeat(CE.maxCopies(c)) + '</span><button class="bc-minus" type="button" aria-label="Remover uma cópia de ' + c.name + '">−</button></div></div>';
}
function renderGrid() {
  const list = filtered();
  $('#bFound').textContent = list.length + (list.length === 1 ? ' carta' : ' cartas');
  if (!list.length) {
    bGrid.innerHTML = '<div class="b-empty"><div>Nenhuma carta com esses filtros.</div><button class="btn ghost sm" type="button" id="bResetF">Limpar filtros</button></div>';
    return;
  }
  bGrid.innerHTML = list.map(bcHTML).join('');
  updateGrid();
}
function updateGrid() {
  const cnt = counts(), full = B.deck.cards.length >= 30;
  $$('.bc', bGrid).forEach((el) => {
    const c = CARDS[el.dataset.id], n = cnt[c.id] || 0, mx = CE.maxCopies(c);
    const ow = owned(c.id), em = Math.min(mx, ow);
    $$('.pips i', el).forEach((p, i) => { p.classList.toggle('on', i < n); p.classList.toggle('lock', i >= ow); });
    el.classList.toggle('missing', ow === 0); el.classList.toggle('in', n > 0); el.classList.toggle('maxed', ow > 0 && n >= em);
    el.setAttribute('aria-label', c.name + ', custo ' + c.cost + ', ' + n + ' de ' + mx + ' no baralho' + (ow === 0 ? ', você não possui' : n >= em ? ', completa' : full ? ', baralho cheio' : ', clique para adicionar'));
  });
}

/* ----- painel do baralho ----- */
function tipsFor() {
  const s = deckStats(B.deck.cards), t = [];
  if (!s.n) return [{ t: 'Comece clicando nas cartas à esquerda. O botão Auto-completar monta um baralho equilibrado para você ajustar depois.', g: false }];
  if (s.n >= 10 && s.cheap < 6) t.push('Poucas cartas baratas (custo 0 a 2). Você pode ficar sem jogada nos primeiros turnos.');
  if (s.exp > 5) t.push('Muitas cartas caras (custo 6 ou mais). A mão pode travar no começo da partida.');
  if (s.n >= 10 && s.minions < 10) t.push('Poucos lacaios. Só com magias fica difícil segurar o campo.');
  if (s.n >= 12 && s.taunts === 0) t.push('Nenhum lacaio com Provocar. Seu herói fica exposto aos ataques.');
  if (s.n >= 12 && (s.spells - s.stadiums) < 4) t.push('Poucas magias. Elas ajudam a resolver ameaças e a terminar o jogo.');
  if (!t.length) return [{ t: s.n >= 30 ? 'Curva equilibrada. Bom baralho!' : 'Até aqui a curva está equilibrada.', g: true }];
  return t.slice(0, 3).map((x) => ({ t: x, g: false }));
}
function renderDeck(flashId) {
  const cs = B.deck.cards, n = cs.length, s = deckStats(cs), cnt = counts();
  const nm = $('#bName'); if (document.activeElement !== nm) nm.value = B.deck.name;
  $('#bNum').textContent = n; $('#bCountM').textContent = n + '/30';
  $('#bFill').style.width = (n / 30 * 100) + '%'; $('.b-bar', bPanel).classList.toggle('full', n === 30);
  const st = $('#bStatus'); st.classList.toggle('ok', n === 30);
  st.textContent = n === 30 ? 'Baralho completo ✓' : 'Faltam ' + (30 - n) + (30 - n === 1 ? ' carta' : ' cartas') + ' para jogar' + (n ? ' · custo médio ' + s.avg.toFixed(1).replace('.', ',') : '');
  // curva
  const bk = [0, 0, 0, 0, 0, 0, 0, 0]; cs.forEach((id) => { bk[bucketOf(CARDS[id])]++; });
  const mx = Math.max(5, ...bk);
  $('#bCurve').innerHTML = bk.map((v, i) => '<button type="button" class="cv" data-c="' + i + '" aria-pressed="' + (B.cost === i) + '" title="' + v + ' carta(s) de custo ' + (i === 7 ? '7 ou mais' : i) + '. Clique para filtrar a coleção."><span class="n">' + (v || '') + '</span><span class="bw"><span class="bar' + (v ? '' : ' z') + '" style="--h:' + (v ? Math.max(8, v / mx * 100) : 0) + '%"></span></span><span class="l">' + (i === 7 ? '7+' : i) + '</span></button>').join('');
  $('#bTypeCnt').innerHTML = '<span class="chip">' + ico('minion') + ' Lacaios <b>' + s.minions + '</b></span><span class="chip">' + ico('spell') + ' Magias <b>' + (s.spells - s.stadiums) + '</b></span><span class="chip">' + ico('stadium') + ' Estádios <b>' + s.stadiums + '</b></span><span class="chip">' + ico('taunt') + ' Provocar <b>' + s.taunts + '</b></span>';
  // lista
  const rows = Object.keys(cnt).map((id) => CARDS[id]).sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name));
  bList.innerHTML = rows.length ? rows.map((c) => '<div class="b-row c-' + c.cls + ' r-' + c.rarity + (c.id === flashId ? ' flash' : '') + '" data-id="' + c.id + '" tabindex="0" role="button" aria-label="Remover uma cópia de ' + c.name + ' (' + cnt[c.id] + ' no baralho)"><span class="rc">' + c.cost + '</span><span class="rn">' + c.name + '</span><span class="rt">' + (c.type === 'spell' ? '✨' : '') + '</span><span class="rx">×' + cnt[c.id] + '</span><span class="rm" aria-hidden="true">−</span></div>').join('')
    : '<div class="empty">Seu baralho está vazio.<br>Clique em uma carta para adicionar.</div>';
  $('#bTips').innerHTML = tipsFor().map((x) => '<div class="' + (x.g ? 'good' : '') + '">' + x.t + '</div>').join('');
  const so = $('#bDeckSel option[value="' + B.deck.id + '"]'); if (so) so.textContent = B.deck.name + ' · ' + n + '/30';
  $('#bUse').disabled = n !== 30; $('#bUse').title = n === 30 ? '' : 'Complete as 30 cartas para jogar com este baralho';
  $('#bUndo').hidden = !B.undo;
  $('#bClear').disabled = !n; resetArm();
  $('#bDel').disabled = !SV.decks.includes(B.deck);
}
function renderHeader() {
  $('#bHeroes').innerHTML = Object.values(HEROES).map((h) => '<button type="button" class="bh c-' + h.cls + '" data-h="' + h.cls + '" aria-pressed="' + (h.cls === B.cls) + '" title="Baralhos de ' + h.name + '"><span class="a">' + ico('hero_' + h.cls) + '</span><span class="t">' + heroShort(h.cls) + '</span></button>').join('');
  const sel = $('#bDeckSel'); sel.innerHTML = '';
  const mine = SV.decks.filter((d) => d.cls === B.cls);
  if (!mine.includes(B.deck)) { const o = document.createElement('option'); o.value = B.deck.id; o.textContent = B.deck.name + ' · 0/30'; sel.appendChild(o); }
  mine.forEach((d) => { const o = document.createElement('option'); o.value = d.id; o.textContent = d.name + ' · ' + d.cards.length + '/30'; sel.appendChild(o); });
  const o = document.createElement('option'); o.value = '__new'; o.textContent = '＋ Novo baralho'; sel.appendChild(o);
  sel.value = B.deck.id;
}
function renderAll() { renderHeader(); renderFilters(); renderGrid(); renderDeck(); setView(B.view); }
function setView(v) {
  B.view = v; bMain.dataset.view = v;
  $$('#bViewTabs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v));
}

/* ----- ações ----- */
function shakeEl(el) { if (!el || RM) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
function fly(srcEl, id) {
  if (RM || !srcEl) return;
  const narrow = innerWidth <= 860 && B.view === 'pool';
  const tgt = narrow ? $('#bViewTabs [data-v="deck"]') : ($('.b-row[data-id="' + id + '"]', bList) || $('#bNum'));
  if (!tgt) return;
  const a = ctr(srcEl), b = ctr(tgt), f = document.createElement('div');
  f.className = 'fly'; f.textContent = CARDS[id].art; f.style.left = a.x + 'px'; f.style.top = (a.y - 20) + 'px'; document.body.appendChild(f);
  f.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'translate(' + ((b.x - a.x) * 0.5) + 'px,' + ((b.y - a.y) * 0.5 - 60) + 'px) scale(1.15)', opacity: 1, offset: 0.5 }, { transform: 'translate(' + (b.x - a.x) + 'px,' + (b.y - a.y + 20) + 'px) scale(.4)', opacity: 0.2 }], { duration: 480, easing: 'ease-in-out' }).finished.then(() => f.remove()).catch(() => f.remove());
}
function addCard(id, src) {
  const c = CARDS[id], n = counts()[id] || 0;
  if (B.deck.cards.length >= 30) { toast('Baralho cheio: 30 de 30 cartas. Remova uma carta para trocar.'); SFX.play('err'); shakeEl(bPanel); return false; }
  if (owned(id) < 1) { toast('Você ainda não tem ' + c.name + '. Abra pacotes na Loja ou crie a carta na Coleção.'); SFX.play('err'); shakeEl(src); return false; }
  if (n >= CE.maxCopies(c)) { toast(c.rarity === 'lendário' ? c.name + ' é lendária: só 1 cópia por baralho.' : 'Máximo de 2 cópias de ' + c.name + '.'); SFX.play('err'); shakeEl(src); return false; }
  if (n >= effMax(c)) { toast('Você só tem ' + owned(id) + ' cópia' + (owned(id) > 1 ? 's' : '') + ' de ' + c.name + '. Consiga mais na Loja.'); SFX.play('err'); shakeEl(src); return false; }
  B.deck.cards.push(id); keep(); SFX.play('draw');
  updateGrid(); renderDeck(id); fly(src, id);
  if (B.deck.cards.length === 30) { banner('Baralho completo'); SFX.play('turn'); }
  return true;
}
function removeCard(id) {
  const i = B.deck.cards.lastIndexOf(id); if (i < 0) return;
  B.deck.cards.splice(i, 1); keep(); SFX.play('click');
  updateGrid(); renderDeck();
}
function snapshot() { B.undo = B.deck.cards.slice(); }
function autoFill() {
  const cls = B.cls, pool = CE.poolFor(cls).filter((c) => owned(c.id) > 0), ideal = [0, 4, 6, 5, 5, 4, 3, 3];
  snapshot();
  const cnt = counts(), have = [0, 0, 0, 0, 0, 0, 0, 0]; let minions = 0;
  B.deck.cards.forEach((id) => { have[bucketOf(CARDS[id])]++; if (CARDS[id].type === 'minion') minions++; });
  let guard = 0;
  let stads = B.deck.cards.filter((id) => CARDS[id].type === 'stadium').length;
  while (B.deck.cards.length < 30 && guard++ < 200) {
    const cands = pool.filter((c) => (cnt[c.id] || 0) < effMax(c));
    if (!cands.length) break;
    let best = null, bs = -1e9;
    cands.forEach((c) => {
      const b = bucketOf(c);
      const sc = (ideal[b] - have[b]) * 2 + (c.cls === cls ? 1.6 : 0) + (c.type === 'minion' && minions < 15 ? 0.8 : 0) + (c.type === 'spell' && minions >= 15 ? 0.8 : 0) - (c.rarity === 'lendário' ? 0.6 : 0) - (cnt[c.id] ? 0.5 : 0) - (c.type === 'stadium' ? (stads >= 2 ? 4 : 1.2) : 0) + Math.random() * 1.4;
      if (sc > bs) { bs = sc; best = c; }
    });
    B.deck.cards.push(best.id); cnt[best.id] = (cnt[best.id] || 0) + 1; have[bucketOf(best)]++; if (best.type === 'minion') minions++; if (best.type === 'stadium') stads++;
  }
  keep(); SFX.play('turn'); updateGrid(); renderDeck();
  if (B.deck.cards.length === 30) banner('Baralho completo');
}
let armT = 0, armed = null;
function resetArm() { clearTimeout(armT); armed = null; $('#bClear').textContent = 'Limpar'; $('#bClear').classList.remove('warn'); $('#bDel').textContent = 'Excluir'; $('#bDel').classList.remove('warn'); }
function arm(which, btn, label) {
  if (armed === which) { resetArm(); return true; }
  resetArm(); armed = which; btn.textContent = label; btn.classList.add('warn'); SFX.play('err');
  armT = setTimeout(resetArm, 3000); return false;
}
$('#bAuto').onclick = autoFill;
$('#bClear').onclick = () => { if (!B.deck.cards.length) return; if (!arm('clear', $('#bClear'), 'Confirmar?')) return; snapshot(); B.deck.cards = []; keep(); SFX.play('click'); updateGrid(); renderDeck(); toast('Baralho limpo. Use Desfazer para voltar.', true); };
$('#bUndo').onclick = () => { if (!B.undo) return; B.deck.cards = B.undo; B.undo = null; keep(); SFX.play('click'); updateGrid(); renderDeck(); };
$('#bDel').onclick = () => {
  if (!SV.decks.includes(B.deck)) return;
  if (!arm('del', $('#bDel'), 'Confirmar exclusão?')) return;
  const id = B.deck.id; SV.decks = SV.decks.filter((d) => d.id !== id); Object.keys(SV.sel).forEach((k) => { if (SV.sel[k] === id) delete SV.sel[k]; });
  persist(); SFX.play('death'); B.undo = null; B.deck = pickDeckFor(B.cls); renderAll(); toast('Baralho excluído.', true);
};
$('#bUse').onclick = () => {
  if (B.deck.cards.length !== 30) { toast('Complete as 30 cartas para jogar.'); SFX.play('err'); return; }
  keep(); SV.sel[B.cls] = B.deck.id; SV.hero = B.cls; ui.hero = B.cls; persist(); SFX.play('turn'); closeBuilder(); toast('Baralho selecionado: ' + B.deck.name, true);
};
$('#bBack').onclick = () => { SFX.play('click'); closeBuilder(); };
$('#bName').addEventListener('input', (e) => { B.deck.name = e.target.value.slice(0, 28) || 'Baralho sem nome'; if (SV.decks.includes(B.deck) || B.deck.cards.length) keep(); const o = $('#bDeckSel option[value="' + B.deck.id + '"]'); if (o) o.textContent = B.deck.name + ' · ' + B.deck.cards.length + '/30'; });
$('#bDeckSel').onchange = (e) => { SFX.play('click'); switchClass(B.cls, e.target.value === '__new' ? 'new' : e.target.value); };
$('#bHeroes').addEventListener('click', (e) => { const b = e.target.closest('.bh'); if (b && b.dataset.h !== B.cls) { SFX.play('click'); switchClass(b.dataset.h); } });
$('#bTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b) return; B.tab = b.dataset.t; SFX.play('click'); renderFilters(); renderGrid(); bGrid.scrollTop = 0; });
$('#bOwn').addEventListener('click', (e) => { const b = e.target.closest('[data-o]'); if (!b) return; B.own = b.dataset.o; SFX.play('click'); renderFilters(); renderGrid(); bGrid.scrollTop = 0; });
$('#bShop').onclick = () => openShop();
$('#bTypes').addEventListener('click', (e) => { const b = e.target.closest('[data-y]'); if (!b) return; B.type = b.dataset.y || null; SFX.play('click'); renderFilters(); renderGrid(); bGrid.scrollTop = 0; });
function setCost(v) { B.cost = v; renderFilters(); renderGrid(); renderDeckCurveOnly(); bGrid.scrollTop = 0; }
function renderDeckCurveOnly() { $$('#bCurve .cv').forEach((b) => b.setAttribute('aria-pressed', B.cost === +b.dataset.c)); }
$('#bCosts').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b) return; SFX.play('click'); setCost(b.dataset.c === '' ? null : +b.dataset.c); });
$('#bCurve').addEventListener('click', (e) => { const b = e.target.closest('.cv'); if (!b) return; SFX.play('click'); const v = +b.dataset.c; if (B.view === 'deck') setView('pool'); setCost(B.cost === v ? null : v); });
$('#bSearch').addEventListener('input', (e) => { B.q = e.target.value; renderGrid(); });
$('#bHintX').onclick = () => { $('#bHint').hidden = true; SV.hintOff = true; persist(); };
$('#bViewTabs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { SFX.play('click'); setView(b.dataset.v); } });
bGrid.addEventListener('click', (e) => {
  if (e.target.closest('#bResetF')) { B.own = 'own'; B.tab = 'all'; B.cost = null; B.type = null; B.q = ''; $('#bSearch').value = ''; renderFilters(); renderGrid(); renderDeckCurveOnly(); return; }
  const m = e.target.closest('.bc-minus'); if (m) { e.stopPropagation(); removeCard(m.closest('.bc').dataset.id); }
});
bGrid.addEventListener('contextmenu', (e) => { const bc = e.target.closest('.bc'); if (bc) { e.preventDefault(); removeCard(bc.dataset.id); } });
bGrid.addEventListener('keydown', (e) => {
  const bc = e.target.closest('.bc'); if (!bc) return;
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); addCard(bc.dataset.id, bc); }
  else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '-') { e.preventDefault(); removeCard(bc.dataset.id); }
});
bList.addEventListener('click', (e) => { const r = e.target.closest('.b-row'); if (r) { hidePreview(); removeCard(r.dataset.id); } });
bList.addEventListener('keydown', (e) => { const r = e.target.closest('.b-row'); if (r && (e.key === 'Enter' || e.key === ' ' || e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); removeCard(r.dataset.id); } });
bGrid.addEventListener('pointerover', (e) => { if (e.pointerType === 'touch' || (bd && bd.moved)) return; const c = e.target.closest('.bc'); if (c) showPreview(c); });
bList.addEventListener('pointerover', (e) => { if (e.pointerType === 'touch') return; const r = e.target.closest('.b-row'); if (r) showPreview(r); });

/* ----- arrastar da coleção para o baralho (mouse); toque = tocar para adicionar ----- */
let bd = null;
bGrid.addEventListener('pointerdown', (e) => {
  if (e.button > 0 || e.target.closest('.bc-minus')) return;
  const bc = e.target.closest('.bc'); if (!bc) return;
  bd = { id: bc.dataset.id, el: bc, sx: e.clientX, sy: e.clientY, moved: false, ghost: null, touch: e.pointerType === 'touch', pressed: false, timer: 0 };
  if (bd.touch) { const d = bd; d.timer = setTimeout(() => { d.pressed = true; showPreview(bc); SFX.play('click'); }, 420); }
});
document.addEventListener('pointermove', (e) => {
  if (!bd || bd.touch) return;
  if (!bd.moved && Math.hypot(e.clientX - bd.sx, e.clientY - bd.sy) > 10) {
    bd.moved = true; hidePreview();
    if (innerWidth > 860) bPanel.classList.add('drop-ready');
    const g = document.createElement('div'); g.className = 'b-ghost'; g.innerHTML = cardHTML(CARDS[bd.id]); document.body.appendChild(g); bd.ghost = g;
  }
  if (bd.moved && bd.ghost) {
    bd.ghost.style.left = e.clientX + 'px'; bd.ghost.style.top = e.clientY + 'px';
    const r = bPanel.getBoundingClientRect();
    bPanel.classList.toggle('drop-over', e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom);
  }
});
document.addEventListener('pointerup', (e) => {
  if (!bd) return;
  const d = bd; bd = null; clearTimeout(d.timer);
  if (d.ghost) d.ghost.remove();
  bPanel.classList.remove('drop-ready', 'drop-over');
  if (d.pressed) { hidePreview(); return; }
  if (bRoot.hidden) return;
  if (d.moved) { const r = bPanel.getBoundingClientRect(); if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) addCard(d.id, d.el); }
  else addCard(d.id, d.el);
});
document.addEventListener('pointercancel', () => { if (bd) { clearTimeout(bd.timer); hidePreview(); if (bd.ghost) bd.ghost.remove(); bd = null; bPanel.classList.remove('drop-ready', 'drop-over'); } });

/* ----- menu: seleção de baralho e rival ----- */
function chosenDeck() {
  const v = SV.sel[ui.hero];
  return SV.decks.find((d) => d.id === v && d.cls === ui.hero && d.cards.length === 30) || null;
}
function refreshDeckPick() {
  const sel = $('#deckSel'), decks = SV.decks.filter((d) => d.cls === ui.hero);
  sel.innerHTML = '';
  const add = (v, t, dis) => { const o = document.createElement('option'); o.value = v; o.textContent = t; if (dis) o.disabled = true; sel.appendChild(o); };
  add('auto', 'Padrão (equilibrado, muda a cada jogo)');
  decks.forEach((d) => add(d.id, d.name + (d.cards.length === 30 ? ' · 30/30' : ' · incompleto ' + d.cards.length + '/30'), d.cards.length !== 30));
  add('__new', '＋ Montar novo baralho…');
  const cur = chosenDeck(); sel.value = cur ? cur.id : 'auto';
  const sum = $('#deckSum');
  if (cur) { const s = deckStats(cur.cards); sum.textContent = s.minions + ' lacaios · ' + (s.spells - s.stadiums) + ' magias' + (s.stadiums ? ' · ' + s.stadiums + (s.stadiums > 1 ? ' estádios' : ' estádio') : '') + ' · custo médio ' + s.avg.toFixed(1).replace('.', ','); }
  else sum.textContent = decks.length ? 'Escolha um dos seus baralhos ou jogue com o padrão.' : 'Você ainda não montou um baralho para este herói. Jogue com o padrão ou monte o seu.';
  $('#btnBuild').textContent = decks.length ? 'Editar baralhos' : 'Montar baralho';
}
$('#deckSel').onchange = (e) => {
  SFX.init();
  if (e.target.value === '__new') { openBuilder(ui.hero, 'new'); return; }
  SV.sel[ui.hero] = e.target.value; persist(); SFX.play('click'); refreshDeckPick();
};
$('#btnBuild').onclick = () => openBuilder(ui.hero, chosenDeck() ? chosenDeck().id : undefined);

/* ------------------------------------------------------------ multiplayer P2P (PeerJS / WebRTC)
   Modelo: o anfitrião (host) roda as regras de verdade. O convidado manda só as ações (jogar, atacar...)
   e recebe o estado "espelhado" (ele sempre se vê como jogador 0) mais os eventos para animar.
   Cartas da mão e do baralho do outro jogador nunca são enviadas. */
const NET = { on: false, role: null, peer: null, conn: null, code: '', waiting: false, q: [], pumping: false, sch: false, gm: null, guestMull: null, g: null, last: 0, hb: null, info: null };
const NET_VER = 1, MP_ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', MP_PREFIX = 'oblivion-';
const MP_ACTS = ['play', 'attack', 'usePower', 'useMinionPower', 'choose'];
const mpCan = () => typeof Peer !== 'undefined';
const cp = (o) => JSON.parse(JSON.stringify(o));
function mpCode() { let s = ''; for (let i = 0; i < 5; i++) s += MP_ALPHA[Math.floor(Math.random() * MP_ALPHA.length)]; return s; }
function mpOpts() {
  const c = Object.assign({}, window.OBLIVION_NET || {});
  let q = null; try { q = new URLSearchParams(location.search).get('peer'); } catch (e) { /* sem URL */ }
  if (q) { const a = q.split(':'); c.host = a[0]; c.port = +a[1] || 9000; c.path = '/'; c.secure = false; }
  const TU = '528ad537bdeb91d7ac6aa301', TC = 'Enu6dGnIAlxN/yCp';
  const o = { debug: 2, config: { iceServers: [
    { urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun.relay.metered.ca:80' },
    { urls: 'turn:global.relay.metered.ca:80', username: TU, credential: TC },
    { urls: 'turn:global.relay.metered.ca:80?transport=tcp', username: TU, credential: TC },
    { urls: 'turn:global.relay.metered.ca:443', username: TU, credential: TC },
    { urls: 'turns:global.relay.metered.ca:443?transport=tcp', username: TU, credential: TC },
  ] } };
  if (c.host) { o.host = c.host; o.port = c.port; o.path = c.path || '/'; o.secure = !!c.secure; }
  return o;
}
const mpSend = (m) => { try { if (NET.conn && NET.conn.open) NET.conn.send(m); } catch (e) { console.error(e); } };

/* ----- espelhamento e ocultação de informação ----- */
const flipU = (u) => (u === 'H0' ? 'H1' : u === 'H1' ? 'H0' : u);
function mpView(g) {
  const pl = g.players.map((p) => ({
    side: p.side, cls: p.cls, mana: p.mana, maxMana: p.maxMana, powerUsed: p.powerUsed, fatigue: p.fatigue, played: p.played || 0, drain: p.drain || 0,
    hero: cp(p.hero), deck: p.deck.map(() => 'moeda'), hand: p.hand.map((h) => ({ uid: h.uid, id: h.id })), board: cp(p.board),
  }));
  pl[0].hand = pl[0].hand.map((h) => ({ uid: h.uid, id: 'moeda' }));
  const out = {
    turn: g.turn, active: g.active == null ? null : 1 - g.active, over: g.over, winner: g.winner === 0 || g.winner === 1 ? 1 - g.winner : g.winner, first: 1 - g.first,
    stadium: g.stadium ? Object.assign({}, g.stadium, { side: 1 - g.stadium.side }) : null,
    pending: g.pending ? { side: 1 - g.pending.side, mode: g.pending.mode, opts: g.pending.side === 1 ? g.pending.opts.slice() : [] } : null,
    players: [pl[1], pl[0]],
  };
  out.players.forEach((p, i) => { p.side = i; p.hero.uid = 'H' + i; p.hero.side = i; p.board.forEach((m) => { m.side = i; }); });
  return out;
}
function mpEv(e) {
  const o = cp(e);
  if (o.t === 'discover' && o.side === 0) return null;
  if ((o.t === 'draw' || o.t === 'discovered') && o.side === 0) o.id = 'moeda';
  if (typeof o.side === 'number') o.side = 1 - o.side;
  if (o.t === 'over' && (o.winner === 0 || o.winner === 1)) o.winner = 1 - o.winner;
  ['uid', 'a', 'd', 'from', 'target'].forEach((k) => { if (typeof o[k] === 'string') o[k] = flipU(o[k]); });
  return o;
}
function mpSync(extra) { const g = NET.g; if (!g || NET.role !== 'host') return; mpSend(Object.assign({ t: 'sync', ev: g._out.splice(0).map(mpEv).filter(Boolean), st: mpView(g) }, extra || {})); }
function mpSchedule() { if (NET.sch) return; NET.sch = true; queueMicrotask(() => { NET.sch = false; mpSync(); }); }
function hostWrap(g) {
  g._out = [];
  const em = g.emit; g.emit = function (e) { em.call(this, e); this._out.push(e); };
  ['play', 'attack', 'usePower', 'useMinionPower', 'choose', 'endTurn', 'beginTurn'].forEach((n) => { const o = g[n]; g[n] = function () { const r = o.apply(this, arguments); if (r !== false) mpSchedule(); return r; }; });
}

/* ----- mesa ----- */
function mpEnterTable() {
  ui.busy = true; ui.inGame = true; ui.names = {}; ui.sel = -1; ui.lastRect = null; ui.style = 'hit';
  $('#menu').hidden = true; $('#mp').hidden = true; $('#game').hidden = false; $('#end').hidden = true; $('#pause').hidden = true; $('#logp').innerHTML = '';
  BOARD.forEach((b) => { b.innerHTML = ''; }); HAND.forEach((h) => { h.innerHTML = ''; });
  buildHeroes(); render();
}
function mpDeckOf(hero) { const d = hero === ui.hero ? chosenDeck() : null; return d ? d.cards.slice() : null; }
function mpValidDeck(ids, cls) {
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > 30) return null;
  const n = {};
  for (const id of ids) { const c = CARDS[id]; if (!c || c.token || (c.cls !== 'neutro' && c.cls !== cls) || (n[id] = (n[id] || 0) + 1) > CE.maxCopies(c)) return null; }
  return ids.slice();
}

/* ----- anfitrião ----- */
async function mpHostBegin(info) {
  const s = ++ui.session, myDeck = mpDeckOf(ui.hero);
  const g = new Game({ heroes: [ui.hero, info.hero], decks: [myDeck || CE.buildDeck(ui.hero, SV.col), mpValidDeck(info.deck, info.hero)] });
  g.setup(); g.manual = [0, 1]; hostWrap(g); NET.g = g; ui.g = g;
  NET.guestMull = new Promise((r) => { NET.gm = r; });
  mpSend({ t: 'init', st: mpView(g), v: NET_VER });
  mpEnterTable();
  logLine('sys', 'Multiplayer: ' + HEROES[ui.hero].name + ' contra ' + HEROES[info.hero].name);
  const swap = await mulliganUI(); if (ui.session !== s) return;
  toast('Aguardando o outro jogador escolher a mão inicial...', true);
  const gs = await NET.guestMull; if (ui.session !== s) return;
  g.mulligan(0, swap); g.mulligan(1, gs); g.events = []; g._out.length = 0;
  HAND[0].innerHTML = ''; render(); await sleep(250);
  g.beginTurn(g.first);
  if (!(await flush())) return;
  ui.busy = false; render();
}
let mpChain = Promise.resolve();
function mpUiPump() {
  const s = ui.session;
  mpChain = mpChain.then(async () => { if (ui.session !== s || !ui.g) return; ui.busy = true; const alive = await flush(); if (alive && ui.session === s) { ui.busy = false; render(); } }).catch((e) => console.error(e));
}
function mpOnGuest(m) {
  const g = NET.g; if (!g) return;
  if (m.a === 'mull') { if (NET.gm) { const r = Array.isArray(m.idxs) ? m.idxs.filter((i) => Number.isInteger(i)) : []; NET.gm(r); NET.gm = null; } return; }
  if (m.a === 'forfeit') { mpOpponentLeft('O outro jogador desistiu.'); return; }
  if (!ui.inGame || g.over || !g.active && g.active !== 0) return;
  let ok = false;
  try {
    if (MP_ACTS.includes(m.a) && Array.isArray(m.args)) ok = g[m.a](1, ...m.args.map((x) => (typeof x === 'string' ? flipU(x) : x))) !== false; /* o convidado vê o próprio herói como H0: troca H0/H1 para o ponto de vista do anfitrião */
    else if (m.a === 'end' && g.active === 1 && !g.pending) { g.endTurn(1); g.beginTurn(0); ok = true; }
  } catch (err) { console.error(err); }
  if (ok) mpUiPump(); else mpSync();
}

/* ----- convidado ----- */
function mpGuestOverride(g) {
  MP_ACTS.forEach((n) => { g[n] = function () { mpSend({ a: n, args: Array.prototype.slice.call(arguments, 1) }); NET.waiting = true; return true; }; });
}
async function mpGuestBegin(st) {
  const s = ++ui.session;
  const g = Object.assign(Object.create(Game.prototype), { sim: false, events: [], seq: 1, manual: [0] }, st);
  mpGuestOverride(g); NET.g = g; ui.g = g; NET.q = []; NET.pumping = false; NET.waiting = false;
  mpEnterTable();
  logLine('sys', 'Multiplayer: ' + HEROES[g.players[0].cls].name + ' contra ' + HEROES[g.players[1].cls].name);
  const swap = await mulliganUI(); if (ui.session !== s) return;
  mpSend({ a: 'mull', idxs: swap });
  HAND[0].innerHTML = ''; toast('Aguardando o outro jogador...', true);
}
function mpOnSync(m) {
  NET.q.push(m); if (NET.pumping) return; NET.pumping = true;
  const s = ui.session;
  (async () => {
    try {
      while (NET.q.length) {
        const x = NET.q.shift(), g = ui.g; if (!g || ui.session !== s) break;
        Object.assign(g, x.st); g.events.push(...x.ev); NET.waiting = false; ui.busy = true;
        if (!(await flush())) { NET.pumping = false; return; }
        ui.busy = false; render();
      }
    } catch (e) { console.error(e); }
    NET.pumping = false;
  })();
}

/* ----- conexão ----- */
function mpOpponentLeft(msg) {
  if (!NET.on) return;
  const g = ui.g;
  if (ui.inGame && g && !g.over) {
    toast(msg || 'O outro jogador saiu.', true); g.over = true; g.winner = 0; g.events.push({ t: 'over', winner: 0 });
    flush();
  } else if (!ui.inGame) { mpStatus(msg || 'O outro jogador saiu.'); mpLobbyReset(); }
}
function mpTeardown() {
  NET.on = false; NET.role = null; NET.g = null; NET.waiting = false; NET.q = []; NET.pumping = false;
  clearInterval(NET.hb); NET.hb = null;
  try { if (NET.conn) NET.conn.close(); } catch (e) { /* já fechada */ }
  try { if (NET.peer) NET.peer.destroy(); } catch (e) { /* já destruído */ }
  NET.conn = null; NET.peer = null; NET.gm = null;
}
function mpBind(conn) {
  NET.conn = conn; NET.last = Date.now();
  conn.on('data', (m) => {
    NET.last = Date.now(); if (!m || typeof m !== 'object') return;
    if (m.t === 'ping') { mpSend({ t: 'pong' }); return; }
    if (m.t === 'pong') return;
    if (m.t === 'bye') { mpOpponentLeft('O outro jogador saiu.'); return; }
    if (NET.role === 'host') {
      if (m.t === 'hello') mpOnHello(m); else mpOnGuest(m);
    } else if (m.t === 'welcome') { NET.info = m; mpStatus('Conectado! Aguardando o anfitrião iniciar...'); }
    else if (m.t === 'init') { if (m.v !== NET_VER) { mpStatus('Versões diferentes do jogo.'); return; } mpGuestBegin(m.st); }
    else if (m.t === 'sync') mpOnSync(m);
    else if (m.t === 'full') { mpStatus('A sala está cheia.'); mpTeardown(); }
  });
  conn.on('close', () => { if (NET.conn === conn) mpOpponentLeft('Conexão com o outro jogador perdida.'); });
  conn.on('error', () => { if (NET.conn === conn) mpOpponentLeft('Erro de conexão.'); });
  clearInterval(NET.hb);
  NET.hb = setInterval(() => { mpSend({ t: 'ping' }); if (Date.now() - NET.last > 20000) { clearInterval(NET.hb); mpOpponentLeft('Conexão com o outro jogador perdida.'); } }, 4000);
}
function mpOnHello(m) {
  if (m.v !== NET_VER || !HEROES[m.hero]) { mpSend({ t: 'full' }); return; }
  NET.info = { hero: m.hero, deck: m.deck };
  mpSend({ t: 'welcome', hero: ui.hero });
  mpStatus('Jogador conectado. Começando...');
  setTimeout(() => mpHostBegin(NET.info), 400);
}
function mpStatus(t) { const e = $('#mpStatus'); if (e) e.textContent = t || ''; }
function mpHost(tries) {
  mpTeardown(); NET.on = true; NET.role = 'host'; NET.code = mpCode();
  mpStatus('Criando sala...'); $('#mpHostBox').hidden = true;
  let peer;
  try { peer = new Peer(MP_PREFIX + NET.code, mpOpts()); } catch (e) { mpStatus('Não foi possível iniciar a conexão.'); return; }
  NET.peer = peer;
  peer.on('open', () => { $('#mpCode').textContent = NET.code; $('#mpHostBox').hidden = false; mpStatus('Sala criada. Envie o código para o seu amigo e aguarde.'); });
  peer.on('connection', (c) => {
    if (NET.conn && NET.conn.open) { c.on('open', () => { try { c.send({ t: 'full' }); } catch (e) { /* ignorado */ } setTimeout(() => c.close(), 300); }); return; }
    c.on('open', () => mpBind(c));
  });
  peer.on('error', (err) => {
    if (err && err.type === 'unavailable-id' && (tries || 0) < 4) { mpHost((tries || 0) + 1); return; }
    mpStatus('Erro de conexão (' + (err && err.type ? err.type : 'desconhecido') + '). Verifique a internet e tente de novo.');
  });
  peer.on('disconnected', () => { if (NET.peer === peer && !NET.conn) { try { peer.reconnect(); } catch (e) { /* ignorado */ } } });
}
function mpJoin(code) {
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length < 4) { mpStatus('Digite o código da sala.'); return; }
  mpTeardown(); NET.on = true; NET.role = 'guest'; NET.code = code;
  mpStatus('Procurando a sala ' + code + '...');
  let peer;
  try { peer = new Peer(undefined, mpOpts()); } catch (e) { mpStatus('Não foi possível iniciar a conexão.'); return; }
  NET.peer = peer;
  let done = false;
  const fail = (t) => { if (done) return; done = true; mpStatus(t); mpTeardown(); };
  const to = setTimeout(() => fail('Não encontrei a sala. Confira o código e se o anfitrião ainda está com a sala aberta.'), 20000);
  peer.on('open', () => {
    const c = peer.connect(MP_PREFIX + code, { reliable: true, serialization: 'json' });
    c.on('open', () => { clearTimeout(to); done = true; mpBind(c); mpSend({ t: 'hello', v: NET_VER, hero: ui.hero, deck: mpDeckOf(ui.hero) }); mpStatus('Conectado! Entrando na sala...'); });
    c.on('error', () => fail('Erro ao conectar.'));
  });
  peer.on('error', (err) => { clearTimeout(to); fail(err && err.type === 'peer-unavailable' ? 'Sala não encontrada. Confira o código.' : 'Erro de conexão (' + (err && err.type ? err.type : 'desconhecido') + ').'); });
}
function mpLobbyReset() { $('#mpHostBox').hidden = true; }
function openMp() {
  SFX.init(); SFX.play('click');
  const ok = mpCan();
  $('#mpNo').hidden = ok; $('#mpHostBtn').disabled = !ok; $('#mpJoinBtn').disabled = !ok; $('#mpCodeIn').disabled = !ok;
  $('#mpWho').textContent = HEROES[ui.hero].name + (chosenDeck() ? ' · ' + chosenDeck().name : ' · baralho automático');
  mpStatus(''); mpLobbyReset(); $('#mp').hidden = false;
}
function closeMp() { $('#mp').hidden = true; if (!ui.inGame) mpTeardown(); }
$('#btnMp').onclick = openMp;
$('#mpClose').onclick = closeMp;
$('#mpHostBtn').onclick = () => mpHost(0);
$('#mpJoinBtn').onclick = () => mpJoin($('#mpCodeIn').value);
$('#mpCodeIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') mpJoin($('#mpCodeIn').value); });
$('#mpCopy').onclick = () => {
  const link = location.origin + location.pathname + '?sala=' + NET.code;
  const done = () => toast('Link copiado. Envie para o seu amigo.', true);
  try { navigator.clipboard.writeText(link).then(done, () => toast(link)); } catch (e) { toast(link); }
};
(function autoJoin() { try { const c = new URLSearchParams(location.search).get('sala'); if (c) { setTimeout(() => { openMp(); $('#mpCodeIn').value = c.toUpperCase(); }, 300); } } catch (e) { /* sem URL */ } })();

showMenu();
window.__cronicas = { MUS, ui, CE, canAct, render, flush, SV, grantAll, persist, NET, mpSync };
})();
