/* ============================================================
 *  EMBERFOX · 守夜小狐 — a tiny pixel campfire tale
 *  Everything below is self-contained: art, audio, game and UI.
 * ============================================================ */
const W = 480;
const H = 270;
const TAU = Math.PI * 2;
const FIRE_X = 240;
const FIRE_Y = 147;

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const invLerp = (a, b, v) => clamp((v - a) / (b - a), 0, 1);
const easeOutCubic = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const easeOutQuad = t => 1 - (1 - clamp(t, 0, 1)) * (1 - clamp(t, 0, 1));
const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const randInt = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const choice = arr => arr[Math.floor(Math.random() * arr.length)];
const formatScore = n => Math.floor(n).toLocaleString('en-US');

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  return c;
}

const _rgbCache = Object.create(null);
function hexToRgb(hex) {
  if (_rgbCache[hex]) return _rgbCache[hex];
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const val = { r: parseInt(full.slice(0, 2), 16), g: parseInt(full.slice(2, 4), 16), b: parseInt(full.slice(4, 6), 16) };
  _rgbCache[hex] = val;
  return val;
}
function rgba(hex, a) {
  const c = hexToRgb(hex);
  return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + a + ')';
}
function mixHex(a, b, t) {
  const ca = hexToRgb(a), cb = hexToRgb(b);
  const r = Math.round(lerp(ca.r, cb.r, t));
  const g = Math.round(lerp(ca.g, cb.g, t));
  const bl = Math.round(lerp(ca.b, cb.b, t));
  return '#' + [r, g, bl].map(v => clamp(v, 0, 255).toString(16).padStart(2, '0')).join('');
}

/* ---------- 5x7 bitmap font (used for the logo & floating numbers) ---------- */
const FONT_SRC = {
  A: '01110/10001/10001/11111/10001/10001/10001', B: '11110/10001/10001/11110/10001/10001/11110',
  C: '01110/10001/10000/10000/10000/10001/01110', D: '11110/10001/10001/10001/10001/10001/11110',
  E: '11111/10000/10000/11110/10000/10000/11111', F: '11111/10000/10000/11110/10000/10000/10000',
  G: '01110/10001/10000/10111/10001/10001/01110', H: '10001/10001/10001/11111/10001/10001/10001',
  I: '11111/00100/00100/00100/00100/00100/11111', J: '00111/00010/00010/00010/10010/10010/01100',
  K: '10001/10010/10100/11000/10100/10010/10001', L: '10000/10000/10000/10000/10000/10000/11111',
  M: '10001/11011/10101/10101/10001/10001/10001', N: '10001/11001/10101/10011/10001/10001/10001',
  O: '01110/10001/10001/10001/10001/10001/01110', P: '11110/10001/10001/11110/10000/10000/10000',
  Q: '01110/10001/10001/10001/10101/10010/01101', R: '11110/10001/10001/11110/10100/10010/10001',
  S: '01111/10000/10000/01110/00001/00001/11110', T: '11111/00100/00100/00100/00100/00100/00100',
  U: '10001/10001/10001/10001/10001/10001/01110', V: '10001/10001/10001/10001/10001/01010/00100',
  W: '10001/10001/10001/10101/10101/11011/10001', X: '10001/10001/01010/00100/01010/10001/10001',
  Y: '10001/10001/01010/00100/00100/00100/00100', Z: '11111/00001/00010/00100/01000/10000/11111',
  '0': '01110/10011/10011/10101/11001/11001/01110', '1': '00100/01100/00100/00100/00100/00100/01110',
  '2': '01110/10001/00001/00010/00100/01000/11111', '3': '11110/00001/00001/01110/00001/00001/11110',
  '4': '00010/00110/01010/10010/11111/00010/00010', '5': '11111/10000/10000/11110/00001/00001/11110',
  '6': '01110/10000/10000/11110/10001/10001/01110', '7': '11111/00001/00010/00100/01000/01000/01000',
  '8': '01110/10001/10001/01110/10001/10001/01110', '9': '01110/10001/10001/01111/00001/00001/01110',
  '+': '00000/00100/00100/11111/00100/00100/00000', '-': '00000/00000/00000/11111/00000/00000/00000',
  '!': '00100/00100/00100/00100/00100/00000/00100', '?': '01110/10001/00001/00010/00100/00000/00100',
  '.': '00000/00000/00000/00000/00000/00000/00100', ':': '00000/00100/00000/00000/00000/00100/00000',
  '/': '00001/00010/00010/00100/01000/01000/10000', ' ': '00000/00000/00000/00000/00000/00000/00000'
};
const FONT = {};
for (const key of Object.keys(FONT_SRC)) FONT[key] = FONT_SRC[key].split('/');

function textWidth(text, scale = 1) {
  return Math.max(0, [...String(text)].length * 6 * scale - scale);
}

/* Draw tiny bitmap text. opts: {align:'left'|'center'|'right', shadow, shadowAlpha} */
function drawText(g, text, x, y, scale = 1, color = '#fff3d6', opts = {}) {
  const str = String(text).toUpperCase();
  const w = textWidth(str, scale);
  let sx = x;
  if (opts.align === 'center') sx = Math.round(x - w / 2);
  else if (opts.align === 'right') sx = Math.round(x - w);
  sx = Math.round(sx);
  y = Math.round(y);
  const paint = (ox, oy, col) => {
    g.fillStyle = col;
    let cx = sx + ox;
    for (const ch of str) {
      const glyph = FONT[ch] || FONT[' '];
      for (let r = 0; r < 7; r++) {
        const row = glyph[r];
        for (let c = 0; c < 5; c++) {
          if (row[c] === '1') g.fillRect(cx + c * scale, y + oy + r * scale, scale, scale);
        }
      }
      cx += 6 * scale;
    }
  };
  if (opts.shadow) {
    const d = opts.shadowOffset || Math.max(1, scale);
    paint(d, d, opts.shadow);
  }
  paint(0, 0, color);
}

function padNumber(n, len) {
  return String(Math.max(0, Math.floor(n))).padStart(len, '0');
}
function formatTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}
function pointInEllipse(x, y, cx, cy, rx, ry) {
  const dx = (x - cx) / rx, dy = (y - cy) / ry;
  return dx * dx + dy * dy <= 1;
}
function safeGetStorage(key) {
  try { return window.localStorage.getItem(key); } catch (e) { return null; }
}
function safeSetStorage(key, value) {
  try { window.localStorage.setItem(key, value); } catch (e) { /* storage can be unavailable under file:// */ }
}
