/* ============================================================
 *  ART — hand-built pixel sprites, painted backgrounds & fire
 * ============================================================ */

const PAL_FOX = {
  K: '#2e182d', D: '#a33f2a', O: '#e46c2d', H: '#ff9c45', L: '#ffd27d', W: '#fff3d6',
  C: '#e5b784', T: '#37d6b0', t: '#168b8e', E: '#1b132b', G: '#ffffff', N: '#34172a', P: '#552237', R: '#ff7d7a'
};
const FOX_ROWS = [
  '.............KK....KK...',
  '............KOOK..KOOK..',
  '............KODK..KODK..',
  '...........KOOOOKKOOOOK.',
  '...........KOHOOOOOOOOK.',
  '..........KOHHHOOOOHHOK.',
  '....KKK...KOHWEEOOOEEOK.',
  '...KOOOKK.KOHGEHOOOHEOK.',
  '..KOOLLOOKKOHHHHHHHHHK..',
  '.KOOLLLLLOKOOOWWWHHHK...',
  '.KOLWWWLLLKOOWWNNWHHK...',
  '.KOLLWWWLLOOOKWCCWHK....',
  '..KOOLLLLOOOKTWWWWK.....',
  '...KKOOOOKKOOOOOKK......',
  '.....KOOOKKTTTTTK.......',
  '.....KOOOOHTTTTKK.......',
  '......KOOOOKKTTK........',
  '......KOKOK.KOOK........',
  '......KPKPK.KPPK........'
];

const PAL_SHADE = { x: '#342360', y: '#533a91', z: '#7653bf', c: '#7df6dc' };
const SHADE_ROWS = [
  '....xxxxxx....',
  '..xxyyyyyyxx..',
  '.xyyyzzzzyyyx.',
  '.xyyzzzzzzyyx.',
  'xyyzzzzzzzzyyx',
  'xyzzzcczzcczyx',
  'xyzzccczzcccyx',
  'xyyzzzzzzzzyyx',
  '.xyyzzzzzzyyx.',
  '..xxyyyyyyxx..',
  '...x.x..x.x...'
];
const PAL_THORN = { x: '#271a50', y: '#50378c', z: '#7c58c9', p: '#ff7cc8' };
const THORN_ROWS = [
  '.....x....x.....',
  '....xzx..xzx....',
  '...xzzx..xzzx...',
  '...xzzxxxxzzx...',
  '..xxzyyyyyyzxx..',
  '.xzyyzyyyyyyyyx.',
  'xzyyyyyyyyyyyyyx',
  'xyyyppyyyyppyyyx',
  'xyyyyzyyyyyzyyx.',
  '.xxyyyyyyyyyyx..',
  '..xxxyyyyyyxx...',
  '...xpx....xpx...',
  '..xxpxx..xxpxx..'
];
const PAL_WISP = { p: '#ff6fb4', z: '#5d3fb0', y: '#9b7bef', c: '#5de7e0', G: '#f3fffb' };
const WISP_ROWS = [
  '....pppp....',
  '..ppzzzzpp..',
  '.pzzzzyyzzp.',
  '.pzzyccyzzp.',
  'pzzycGGcyzzp',
  'pzzycGGcyzzp',
  'pzzzyccyzzp.',
  '.pzzzyyzzzp.',
  '.pzzpzzpzzp.',
  '..pp.pp.pp..',
  '...p..p..p..'
];
const PAL_BOSS = {
  K: '#140b29', d: '#1d1642', y: '#302366', z: '#533b98', l: '#8266ce', p: '#ff5da6',
  P: '#ffe0ef', t: '#f6e7d0', a: '#b9a8e4', s: '#6d58a6', b: '#30225c', m: '#b83783'
};
const BOSS_ROWS = [
  '............................................',
  '..................s......s..................',
  '........s........s........s........s........',
  '......s.a......as..........sa......a.s......',
  '...sssssa....s.a............a.s....asssss...',
  '....aaa.a.....sa............as.....a.aaa....',
  '....sa.s.a.....a............a.....a.s.as....',
  '.assssa.saa...a.s.s......s.s.a...aas.assssa.',
  '..s...sa.aa..a...s........s...a..aa.as...s..',
  '.......s..aaa...s..........s...aaa..s.......',
  '....as..s..aa..s............s..aa..s..sa....',
  '.....as..s..sas..KzzzzzzzzK..sas..s..sa.....',
  '....s.as..s..sKKzzzzzzzzzzzzKKs..s..sa.s....',
  '...s...as..KKyddddddddddddddddyKK..sa...s...',
  '..s......KKddddddddddddddddddddddKK......s..',
  '........KKddddddddddddddddddddddddKK........',
  '.......KzydddddddddddzzdddddddddddyzK.......',
  '......KzydddddddddddzlzzdddddddddddyzK......',
  '.....KzydddddddyyyyyyzzyyyyyydddddddyzK.....',
  '.....KzyddddKKKddddddzpddddddKKKddddyzK.....',
  '....KzyddddKKKKKKddddppddddKKKKKKddddyzK....',
  '....KzydddKKPpKpKddddmmddddKpKpPKKdddyzK....',
  '....KzydddKKpKPpddddddddddddpPKpKKdddyzK....',
  '.....KzlzdddKKKddddddddddddddKKKdddzlzK.....',
  '......KzzzddddddddddddddddddddddddzzzK......',
  '.......zyyddddddddddddddddddddddddyyz.......',
  '......zyKzddddddddddddddddddddddddzKyz......',
  '.....y..KzyyydKKKKyKdyydKyKKKKdyyyzK..y.....',
  '.........KzyyKmmmKmKddddKmKmmmKyyzK.........',
  '..........KyyKmKmKtKyddyKtKmKmKyyK..........',
  '...........KyKdyddyddyyddyddydKyK...........',
  '............KyyyyddyddddyddyyyyK............',
  '.............KKyyyKzyKKyzKyyyKK.............',
  '..............KyyyKdzzzzdKyyyK..............',
  '..............yKKyKzdyydzKyKKy..............',
  '..............yK..Kz.pp.zK..Ky..............',
  '.............yK....KzyyzK....Ky.............',
  '.............K....Kz.zz.zK....K.............',
  '............yK....Kz.dd.zK....Ky............',
  '............y.....z......z.....y............'
];

function makeSpriteFromRows(rows, palette) {
  const w = Math.max(...rows.map(r => r.length));
  const h = rows.length;
  const c = makeCanvas(w, h);
  const g = c.getContext('2d');
  for (let y = 0; y < h; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const col = palette[ch];
      if (!col) continue;
      g.fillStyle = col;
      g.fillRect(x, y, 1, 1);
    }
  }
  const flash = makeCanvas(w, h);
  const fg = flash.getContext('2d');
  fg.drawImage(c, 0, 0);
  fg.globalCompositeOperation = 'source-in';
  fg.fillStyle = '#fff8e8';
  fg.fillRect(0, 0, w, h);
  return { canvas: c, flash, w, h };
}

const SPR = {
  fox: makeSpriteFromRows(FOX_ROWS, PAL_FOX),
  shade: makeSpriteFromRows(SHADE_ROWS, PAL_SHADE),
  thorn: makeSpriteFromRows(THORN_ROWS, PAL_THORN),
  wisp: makeSpriteFromRows(WISP_ROWS, PAL_WISP),
  boss: makeSpriteFromRows(BOSS_ROWS, PAL_BOSS)
};

/* ---------- crisp pixel primitives ---------- */
function pixelEllipse(g, cx, cy, rx, ry, color) {
  rx = Math.max(0, Math.floor(rx));
  ry = Math.max(0, Math.floor(ry));
  g.fillStyle = color;
  for (let dy = -ry; dy <= ry; dy++) {
    const k = ry === 0 ? 0 : dy / ry;
    const wx = Math.floor(rx * Math.sqrt(Math.max(0, 1 - k * k)));
    g.fillRect(Math.round(cx - wx), Math.round(cy + dy), wx * 2 + 1, 1);
  }
}
function pixelRect(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function pixelLine(g, x0, y0, x1, y1, size, color) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  g.fillStyle = color;
  let guard = 0;
  while (guard++ < 800) {
    g.fillRect(x0 - Math.floor(size / 2), y0 - Math.floor(size / 2), size, size);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x0 += sx; }
    if (e2 < dx) { err += dx; y0 += sy; }
  }
}

function drawMushroom(g, x, y, s) {
  s = s || 1;
  // soft ground shadow
  pixelEllipse(g, x + s, y + 1, 4 * s, s, 'rgba(4,12,22,.45)');
  // stem
  pixelRect(g, x, y - 4 * s, s, 4 * s, '#a8d1c3');
  pixelRect(g, x + s, y - 4 * s, s, 4 * s, '#6d9b98');
  // cap underside
  pixelRect(g, x - 3 * s, y - 5 * s, 7 * s, 1 * s, '#165a61');
  // dome
  pixelRect(g, x - 3 * s, y - 6 * s, 7 * s, 1 * s, '#28b9aa');
  pixelRect(g, x - 2 * s, y - 7 * s, 5 * s, 1 * s, '#45d9c1');
  pixelRect(g, x - s, y - 8 * s, 3 * s, 1 * s, '#57e5cd');
  // spots & highlight
  pixelRect(g, x - s, y - 7 * s, s, s, '#c5fff1');
  pixelRect(g, x + 2 * s, y - 6 * s, s, s, '#9df4e3');
  pixelRect(g, x - 3 * s, y - 5 * s, s, s, '#1f978f');
}

function drawMushroomCluster(g, x, y, s, n) {
  drawMushroom(g, x, y, s);
  if (n > 1) drawMushroom(g, x - 6 * s, y + 3 * s, Math.max(1, Math.round(s * 0.72)));
  if (n > 2) drawMushroom(g, x + 6 * s, y + 2 * s, Math.max(1, Math.round(s * 0.6)));
}

function drawTinyFlower(g, x, y, color, rnd) {
  // a tiny four-pixel blossom rather than a tall stem, so it sits softly in the grass
  const prevAlpha = g.globalAlpha;
  g.fillStyle = color;
  g.globalAlpha = prevAlpha * 0.88;
  g.fillRect(x, y, 2, 2);
  g.fillStyle = rnd() > 0.45 ? '#fff1c2' : '#e7fff9';
  g.fillRect(x, y, 1, 1);
  if (rnd() > 0.7) {
    g.fillStyle = color;
    g.fillRect(x + 2, y + 1, 1, 1);
    g.fillRect(x + 1, y - 1, 1, 1);
  }
  g.globalAlpha = prevAlpha;
}

function drawLeafClump(g, cx, cy, r, baseColors, hiColors, rnd) {
  pixelEllipse(g, cx, cy, r, Math.max(2, Math.round(r * 0.82)), baseColors[0]);
  if (r >= 8) pixelEllipse(g, cx - Math.floor(r * 0.22), cy - 1, Math.max(2, Math.round(r * 0.62)), Math.max(2, Math.round(r * 0.5)), baseColors[1] || baseColors[0]);
  if (r >= 13) pixelEllipse(g, cx - Math.floor(r * 0.35), cy - Math.floor(r * 0.2), Math.max(2, Math.round(r * 0.3)), Math.max(1, Math.round(r * 0.24)), baseColors[2] || baseColors[1] || baseColors[0]);
  const n = Math.round(r * (hiColors ? 0.95 : 0.55));
  for (let i = 0; i < n; i++) {
    const a = rnd() * TAU, d = Math.sqrt(rnd()) * r * 0.85;
    const x = Math.round(cx + Math.cos(a) * d);
    const y = Math.round(cy + Math.sin(a) * d * 0.72);
    if (hiColors) {
      g.fillStyle = hiColors[Math.floor(rnd() * hiColors.length)];
      g.fillRect(x, y, rnd() > 0.7 ? 2 : 1, 1);
      if (rnd() > 0.78) g.fillRect(x + 1, y + 1, 1, 1);
    } else {
      g.fillStyle = baseColors[Math.min(baseColors.length - 1, 1 + Math.floor(rnd() * (baseColors.length - 1)))];
      g.fillRect(x, y, 1, 1);
    }
  }
}

function drawPine(g, x, baseY, h, color) {
  g.fillStyle = color;
  const steps = 4;
  for (let r = 0; r < h; r++) {
    const frac = r / h;
    let half = Math.floor(frac * h * 0.35 + 1);
    // tier gaps for a classic pine silhouette
    const tier = (r / h * steps) % 1;
    half = Math.floor(half * (0.65 + 0.35 * tier));
    g.fillRect(Math.round(x - half), baseY - h + r, half * 2 + 1, 1);
  }
  g.fillRect(Math.round(x - 1), baseY - 2, 3, 5);
}

function drawHill(g, baseY, amp, freq, phase, color) {
  g.fillStyle = color;
  for (let x = 0; x < W; x++) {
    const y = Math.round(baseY + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.37 + phase * 1.7) * amp * 0.36);
    g.fillRect(x, y, 1, H - y);
  }
}

/* ---------- wordmark ---------- */
const WORDMARK = 'EMBERFOX';
const WORDMARK_COLORS = ['#fff5c4', '#ffedaa', '#ffe08a', '#ffd374', '#ffc060', '#ffa54c', '#f88a42'];
function drawWordmark(g, t) {
  const scale = 5, x0 = 28, y0 = 50;
  const pixels = [];
  let cx = x0;
  for (const ch of WORDMARK) {
    const glyph = FONT[ch] || FONT[' '];
    for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) {
      if (glyph[r][c] === '1') pixels.push([cx + c * scale, y0 + r * scale, r]);
    }
    cx += 6 * scale;
  }
  // soft ember wash behind the logo
  g.save();
  g.globalCompositeOperation = 'lighter';
  const gr = g.createRadialGradient(x0 + 118, y0 + 20, 6, x0 + 118, y0 + 20, 170);
  gr.addColorStop(0, 'rgba(255,150,66,.16)');
  gr.addColorStop(0.55, 'rgba(255,125,55,.06)');
  gr.addColorStop(1, 'rgba(255,125,55,0)');
  g.fillStyle = gr;
  g.fillRect(x0 - 30, y0 - 36, 300, 125);
  g.restore();
  // chunky extruded shadow
  g.fillStyle = '#431b3a';
  for (const [x, y] of pixels) g.fillRect(x + 3, y + 3, scale, scale);
  // dark outline
  g.fillStyle = '#2c122c';
  for (const [x, y] of pixels) g.fillRect(x - 1, y - 1, scale + 2, scale + 2);
  // gradient fill
  for (const [x, y, r] of pixels) {
    g.fillStyle = WORDMARK_COLORS[r];
    g.fillRect(x, y, scale, scale);
    if (r <= 1) {
      g.fillStyle = 'rgba(255,255,255,.24)';
      g.fillRect(x, y, scale, 1);
    }
  }
  // tiny pixel sparkles orbiting the wordmark
  const spark = (sx, sy, phase, col) => {
    const a = Math.pow(0.5 + 0.5 * Math.sin(t * 2.2 + phase), 3);
    if (a < 0.15) return;
    g.save();
    g.globalAlpha = 0.35 + 0.65 * a;
    g.fillStyle = col;
    g.fillRect(Math.round(sx) - 1, Math.round(sy) - 3, 2, 2);
    g.fillRect(Math.round(sx) - 1, Math.round(sy) + 2, 2, 2);
    g.fillRect(Math.round(sx) - 3, Math.round(sy), 2, 2);
    g.fillRect(Math.round(sx) + 2, Math.round(sy), 2, 2);
    g.fillRect(Math.round(sx) - 1, Math.round(sy) - 1, 2, 2);
    g.restore();
  };
  spark(276, 44, 0.2, '#fff1b0');
  spark(17, 64, 1.8, '#ffd577');
  spark(248, 95, 3.1, '#ffc472');
  // a few rising ember pixels near the logo
  for (let i = 0; i < 7; i++) {
    const p = (t * 0.16 + i * 0.183) % 1;
    const ex = 40 + i * 34 + Math.sin(t * 1.1 + i * 2.3) * 5;
    const ey = 103 - p * 62;
    g.globalAlpha = (1 - p) * (0.35 + 0.3 * Math.sin(i * 3.2) ** 2);
    g.fillStyle = i % 2 ? '#ffd477' : '#ff9b4a';
    g.fillRect(Math.round(ex), Math.round(ey), 2, 2);
  }
  g.globalAlpha = 1;
}

/* ---------- fire ---------- */
function drawEmberGlow(g, cx, cy, rx, ry, color, alpha) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.translate(cx, cy);
  g.scale(1, ry / rx);
  const gr = g.createRadialGradient(0, 0, 1, 0, 0, rx);
  gr.addColorStop(0, rgba(color, alpha));
  gr.addColorStop(0.35, rgba(color, alpha * 0.52));
  gr.addColorStop(0.7, rgba(color, alpha * 0.16));
  gr.addColorStop(1, rgba(color, 0));
  g.fillStyle = gr;
  g.fillRect(-rx, -rx, rx * 2, rx * 2);
  g.restore();
}

function drawFlame(g, cx, baseY, t, power, px) {
  px = px || 1;
  const hUnits = Math.max(4, Math.round(9 + 15 * power + Math.sin(t * 17.3) * 1.05 + Math.sin(t * 29.1 + 1.3) * 0.6));
  const maxW = 5 + 6 * power;
  for (let iy = 0; iy < hUnits; iy++) {
    const v = iy / (hUnits - 1);
    const env = Math.pow(Math.max(0, 1 - v), 0.72);
    const sway = (Math.sin(t * 5.2 - v * 5.4) * (0.8 + v * 4.2) + Math.sin(t * 11.2 + v * 11) * v * 1.1) * (maxW / 11);
    const wiggle = 0.84 + 0.16 * Math.sin(t * 12.3 + v * 15);
    const halfW = maxW * env * wiggle + 0.35;
    const xmin = Math.floor(-halfW + sway), xmax = Math.ceil(halfW + sway);
    for (let ix = xmin; ix <= xmax; ix++) {
      const dx = ix - sway;
      const q = Math.abs(dx) / (halfW + 0.001);
      if (q > 1) continue;
      // stylized missing chunks near the tip create playful tongues
      if (v > 0.86 && q > 0.52 && Math.sin(t * 9.5 + ix * 2.1) > 0.25) continue;
      const temp = (1 - q) * 1.02 - v * 0.57 + 0.1 * Math.sin(t * 15 + iy * 0.85 + ix * 0.6);
      let col;
      if (temp > 0.56) col = '#fff5b8';
      else if (temp > 0.34) col = '#ffd45c';
      else if (temp > 0.11) col = '#ffa23e';
      else if (temp > -0.17) col = '#f56a2e';
      else col = '#cd3a28';
      g.fillStyle = col;
      g.fillRect(Math.round(cx + ix * px), Math.round(baseY - (iy + 1) * px), px, px);
    }
  }
  // bright embers tucked at the heart
  for (let i = 0; i < 3; i++) {
    const fl = Math.sin(t * 10 + i * 2.4);
    if (fl > 0) {
      g.fillStyle = i === 1 ? '#ffe985' : '#fff5b8';
      g.fillRect(Math.round(cx + (i - 1) * 3 * px), Math.round(baseY - (2 + fl * 2) * px), px, px);
    }
  }
}

function drawLogStack(g, cx, baseY, px) {
  px = px || 1;
  pixelEllipse(g, cx, baseY + 1 * px, 13 * px, 3 * px, 'rgba(5,10,19,.5)');
  // crossed charred logs
  pixelLine(g, cx - 12 * px, baseY + 0 * px, cx + 9 * px, baseY - 5 * px, 3 * px, '#321b2d');
  pixelLine(g, cx + 12 * px, baseY + 0 * px, cx - 9 * px, baseY - 5 * px, 3 * px, '#2c182c');
  pixelLine(g, cx - 11 * px, baseY - 1 * px, cx + 8 * px, baseY - 6 * px, 1 * px, '#7e3e36');
  pixelLine(g, cx + 11 * px, baseY - 1 * px, cx - 8 * px, baseY - 6 * px, 1 * px, '#693334');
  pixelLine(g, cx - 5 * px, baseY - 2 * px, cx + 2 * px, baseY - 4 * px, 1 * px, '#e2783e');
  pixelRect(g, cx - 3 * px, baseY - 5 * px, 6 * px, 2 * px, '#ff9e45');
  pixelRect(g, cx - 1 * px, baseY - 5 * px, 2 * px, 1 * px, '#ffe38a');
}

function drawBonfire(g, cx, baseY, t, power, px) {
  px = px || 1;
  if (power <= 0) {
    drawLogStack(g, cx, baseY, px);
    // a last little curl of smoke
    for (let i = 0; i < 4; i++) {
      g.globalAlpha = 0.26 - i * 0.05;
      pixelRect(g, cx + Math.sin(t * 0.8 + i) * (2 + i * 2) * px + (i - 1) * px, baseY - (10 + i * 8) * px, 2 * px, 2 * px, '#8291a8');
    }
    g.globalAlpha = 1;
    return;
  }
  drawLogStack(g, cx, baseY, px);
  drawFlame(g, cx, baseY - 1 * px, t, power, px);
}

/* ---------- arena background ---------- */
const ARENA_DESKTOP = { left: 28, right: 452, top: 48, bottom: 246 };
const ARENA_WIDE = { left: 28, right: 452, top: 60, bottom: 231 };
const ARENA = Object.assign({}, ARENA_DESKTOP);
const AMBIENT_FLIES = [];
const GAME_GLOWS = [];

function buildArenaBackground() {
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  const rnd = mulberry32(0xE0BE12);
  g.fillStyle = '#070d1b';
  g.fillRect(0, 0, W, H);

  // deep forest floor, then a moonlit mossy clearing
  pixelEllipse(g, 240, 149, 246, 156, '#081522');
  pixelEllipse(g, 240, 150, 240, 144, '#0c1d29');
  pixelEllipse(g, 240, 150, 231, 137, '#0e262d');
  pixelEllipse(g, 240, 151, 221, 127, '#113030');
  pixelEllipse(g, 240, 152, 205, 116, '#153837');
  pixelEllipse(g, 240, 153, 185, 104, '#1b403c');
  pixelEllipse(g, 240, 154, 160, 91, '#21473f');
  pixelEllipse(g, 240, 155, 133, 79, '#274e43');
  pixelEllipse(g, 240, 156, 107, 68, '#2c5546');
  // warm trodden earth around the hearth
  pixelEllipse(g, 240, 154, 82, 52, '#2e5345');
  pixelEllipse(g, 240, 154, 67, 44, '#375a49');
  pixelEllipse(g, 240, 153, 53, 36, '#40614c');
  pixelEllipse(g, 240, 152, 39, 27, '#47674f');
  // dappled moonbeams baked into the moss
  for (let i = 0; i < 18; i++) {
    const a = rnd() * TAU, d = 95 + rnd() * 95;
    const x = 240 + Math.cos(a) * d, y = 150 + Math.sin(a) * d * 0.57;
    g.save();
    g.globalAlpha = 0.035 + rnd() * 0.045;
    pixelEllipse(g, x, y, 12 + rnd() * 18, 4 + rnd() * 5, '#a8e6c9');
    g.restore();
  }

  // grass & moss details
  const grassCols = ['#356b59', '#417a63', '#4d8b70', '#2e6254', '#28574e', '#5c9a7d'];
  for (let i = 0; i < 1450; i++) {
    const x = Math.floor(rnd() * W), y = Math.floor(24 + rnd() * (H - 24));
    if (!pointInEllipse(x, y, 240, 151, 236, 135)) continue;
    if (pointInEllipse(x, y, FIRE_X, 153, 47, 29)) continue;
    const dist = Math.hypot(x - 240, (y - 152) * 1.65);
    const shade = clamp(dist / 220, 0, 1);
    g.fillStyle = grassCols[Math.floor(rnd() * (grassCols.length - (shade < 0.3 ? 2 : 0)))];
    g.globalAlpha = 0.44 + rnd() * 0.4;
    if (rnd() < 0.56) {
      g.fillStyle = grassCols[Math.floor(rnd() * 4)];
      g.fillRect(x, y, 1, 2);
    } else {
      g.fillRect(x, y, 1, 2);
      g.fillRect(x - 1, y + 1, 1, 1);
      if (rnd() > 0.45) g.fillRect(x + 1, y + 1, 1, 1);
    }
  }
  g.globalAlpha = 1;
  // small moss spots & pebbles
  for (let i = 0; i < 85; i++) {
    const a = rnd() * TAU, d = 56 + rnd() * 170;
    const x = Math.round(240 + Math.cos(a) * d), y = Math.round(151 + Math.sin(a) * d * 0.56);
    if (x < 30 || x > 450 || y < 48 || y > 252) continue;
    g.fillStyle = ['#3f7a66', '#4e8d75', '#2e6759'][Math.floor(rnd() * 3)];
    g.globalAlpha = 0.55 + rnd() * 0.3;
    g.fillRect(x, y, 2, 1);
    if (rnd() > 0.5) g.fillRect(x + 1, y - 1, 1, 1);
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 34; i++) {
    const a = rnd() * TAU, d = 50 + rnd() * 185;
    const x = Math.round(240 + Math.cos(a) * d), y = Math.round(152 + Math.sin(a) * d * 0.56);
    if (x < 32 || x > 448 || y < 55 || y > 248) continue;
    g.fillStyle = rnd() > 0.5 ? '#47646a' : '#3a555d';
    g.fillRect(x, y, 2 + Math.floor(rnd() * 2), 1);
    g.fillStyle = '#6a898a';
    g.fillRect(x, y - 1, 1, 1);
  }
  // fallen autumn leaves
  const leafCols = ['#9b5b36', '#b7713d', '#7e4633', '#d38b46', '#c97c3b'];
  for (let i = 0; i < 28; i++) {
    const a = rnd() * TAU, d = 64 + rnd() * 170;
    const x = Math.round(240 + Math.cos(a) * d), y = Math.round(152 + Math.sin(a) * d * 0.56);
    if (x < 31 || x > 449 || y < 52 || y > 250) continue;
    g.fillStyle = leafCols[Math.floor(rnd() * leafCols.length)];
    g.globalAlpha = 0.8;
    g.fillRect(x, y, 2 + Math.floor(rnd() * 2), 1);
    g.fillRect(x + 1, y - 1, 1, 1);
  }
  g.globalAlpha = 1;

  // hearth ring — worn rune stones around the bonfire
  const ring = [
    [-35, -2, 6], [-29, -11, 5], [-17, -18, 5], [0, -21, 6], [17, -18, 5], [29, -11, 5],
    [35, -2, 6], [31, 8, 5], [18, 15, 6], [4, 19, 5], [-11, 18, 6], [-25, 13, 5]
  ];
  for (const [dx, dy, sw] of ring) {
    const x = Math.round(FIRE_X + dx), y = Math.round(154 + dy);
    pixelEllipse(g, x + 1, y + 2, sw + 1, 2, 'rgba(4,11,17,.55)');
    pixelRect(g, x - sw, y - 2, sw * 2, 5, '#335158');
    pixelRect(g, x - sw + 1, y - 3, sw * 2 - 2, 2, '#577779');
    pixelRect(g, x - sw + 2, y - 3, 3, 1, '#92aba2');
    pixelRect(g, x - sw, y + 2, sw * 2, 1, '#243f48');
    if (dx % 2 === 0) pixelRect(g, x - 2, y - 1, 1, 1, '#4fd2b3');
  }
  // tiny rune carvings in the earth
  g.globalAlpha = 0.5;
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + 0.22;
    const x = Math.round(FIRE_X + Math.cos(a) * 89), y = Math.round(152 + Math.sin(a) * 46);
    g.fillStyle = '#5e9a80';
    g.fillRect(x, y, 1, 3); g.fillRect(x - 1, y + 1, 3, 1);
  }
  g.globalAlpha = 1;

  // flowers
  const flowerCols = ['#b6e5da', '#8acfc9', '#e8da9c', '#d8b4e8', '#9ccfe8'];
  for (let i = 0; i < 25; i++) {
    const a = rnd() * TAU, d = 96 + rnd() * 118;
    const x = Math.round(240 + Math.cos(a) * d), y = Math.round(152 + Math.sin(a) * d * 0.56);
    if (x < 35 || x > 445 || y < 55 || y > 243) continue;
    drawTinyFlower(g, x, y, flowerCols[Math.floor(rnd() * flowerCols.length)], rnd);
  }

  // glowing mushrooms around the clearing's edge
  const mushrooms = [
    [57, 105, 1, 2], [43, 185, 1, 1], [84, 82, 1, 2], [118, 72, 1, 1],
    [421, 101, 1, 2], [438, 193, 1, 2], [403, 229, 1, 2], [71, 230, 1, 2],
    [352, 238, 1, 1], [148, 60, 1, 1], [301, 61, 1, 1], [372, 79, 1, 1]
  ];
  for (const [x, y, s, n] of mushrooms) {
    drawMushroomCluster(g, x, y, s, n);
    GAME_GLOWS.push({ x, y: y - 5, r: 15 + n * 2, phase: rnd() * TAU });
  }

  // foreground tree trunks hugging the edges
  for (let y = 18; y < H; y++) {
    const wl = 9 + Math.round(Math.sin(y * 0.055) * 2 + Math.sin(y * 0.13) * 1.2);
    g.fillStyle = '#091323';
    g.fillRect(0, y, wl + 5, 1);
    g.fillStyle = '#0f1d30';
    if ((y + Math.floor(Math.sin(y * 0.21) * 2)) % 17 < 9) g.fillRect(wl - 1, y, 2, 1);
    if (y % 23 === 4) { g.fillStyle = '#1a4b48'; g.fillRect(wl - 3, y, 2, 2); }
    const wr = 9 + Math.round(Math.cos(y * 0.06) * 2 + Math.sin(y * 0.17) * 1.3);
    g.fillStyle = '#091323';
    g.fillRect(W - wr - 5, y, wr + 5, 1);
    g.fillStyle = '#0f1d30';
    if ((y + Math.floor(Math.cos(y * 0.19) * 2)) % 19 < 8) g.fillRect(W - wr, y, 2, 1);
    if (y % 29 === 7) { g.fillStyle = '#1a4b48'; g.fillRect(W - wr + 2, y, 2, 2); }
  }

  // canopy — layered pixel leaf clusters framing the clearing
  const topBack = ['#061120', '#091727', '#0c1c2e'];
  const topFront = ['#0c1f30', '#10273a', '#143044'];
  const topHi = ['#1b4051', '#21505d', '#19384a', '#2b6164'];
  // back row
  let x = -12;
  while (x < W + 20) {
    const r = 18 + rnd() * 11;
    drawLeafClump(g, x, -3 + rnd() * 10, r, topBack, null, rnd);
    x += 15 + rnd() * 11;
  }
  // side columns, back
  for (let y = 28; y < 246; y += 19 + rnd() * 9) {
    drawLeafClump(g, -3 + rnd() * 9, y, 15 + rnd() * 8, topBack, null, rnd);
    drawLeafClump(g, W + 2 - rnd() * 9, y + 5, 15 + rnd() * 8, topBack, null, rnd);
  }
  // front row & little leaf highlights
  x = -9;
  while (x < W + 16) {
    const y = 1 + rnd() * 11, r = 8 + rnd() * 7;
    drawLeafClump(g, x, y, r, topFront, topHi, rnd);
    x += 13 + rnd() * 11;
  }
  for (let y = 33; y < 242; y += 22 + rnd() * 9) {
    drawLeafClump(g, 3 + rnd() * 7, y, 7 + rnd() * 5, topFront, topHi, rnd);
    drawLeafClump(g, W - 4 - rnd() * 7, y + 9, 7 + rnd() * 5, topFront, topHi, rnd);
  }
  // bottom corners
  drawLeafClump(g, 0, 268, 22, topBack, topHi, rnd);
  drawLeafClump(g, 18, 272, 18, topFront, topHi, rnd);
  drawLeafClump(g, 43, 276, 13, topBack, topHi, rnd);
  drawLeafClump(g, 480, 268, 22, topBack, topHi, rnd);
  drawLeafClump(g, 462, 272, 18, topFront, topHi, rnd);
  drawLeafClump(g, 436, 276, 13, topBack, topHi, rnd);

  // hanging vines
  for (let i = 0; i < 11; i++) {
    const vx = 22 + Math.floor(rnd() * 436);
    const len = 8 + Math.floor(rnd() * 17);
    const startY = 10 + Math.floor(rnd() * 4);
    g.fillStyle = i % 3 === 0 ? '#164241' : '#103235';
    for (let k = 0; k < len; k++) {
      g.fillRect(vx + (k > len * 0.55 && i % 2 ? 1 : 0), startY + k, 1, 1);
      if (k % 4 === 2) {
        g.fillStyle = '#1d514d';
        g.fillRect(vx - 1, startY + k, 2, 1);
        g.fillStyle = i % 3 === 0 ? '#164241' : '#103235';
      }
    }
  }

  // fireflies drifting over the glade
  for (let i = 0; i < 28; i++) {
    AMBIENT_FLIES.push({
      x: 38 + rnd() * 404, y: 53 + rnd() * 190, phase: rnd() * TAU, speed: 0.35 + rnd() * 0.85,
      range: 4 + rnd() * 10, blink: 0.7 + rnd() * 1.8, warm: rnd() > 0.72
    });
  }
  return c;
}

/* ---------- vignette ---------- */
function buildVignette() {
  const c = makeCanvas(W, H), g = c.getContext('2d');
  const gr = g.createRadialGradient(240, 149, 95, 240, 149, 318);
  gr.addColorStop(0, 'rgba(3,7,18,0)');
  gr.addColorStop(0.56, 'rgba(3,7,18,.08)');
  gr.addColorStop(0.82, 'rgba(3,7,18,.32)');
  gr.addColorStop(1, 'rgba(3,7,18,.65)');
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  // top & bottom cinematic falloff
  const top = g.createLinearGradient(0, 0, 0, 44);
  top.addColorStop(0, 'rgba(3,7,17,.36)'); top.addColorStop(1, 'rgba(3,7,17,0)');
  g.fillStyle = top; g.fillRect(0, 0, W, 44);
  const bot = g.createLinearGradient(0, H - 46, 0, H);
  bot.addColorStop(0, 'rgba(3,7,17,0)'); bot.addColorStop(1, 'rgba(3,7,17,.5)');
  g.fillStyle = bot; g.fillRect(0, H - 46, W, 46);
  return c;
}

/* ---------- title illustration ---------- */
const TITLE = {
  fireX: 386, fireBase: 218, foxX: 302, foxY: 182, foxScale: 2,
  flies: [], spores: [], mushrooms: []
};

function buildTitleBackground() {
  const c = makeCanvas(W, H);
  const g = c.getContext('2d');
  const rnd = mulberry32(0x5EEDF0);
  // night sky gradient
  const sky = g.createLinearGradient(0, 0, 0, 174);
  sky.addColorStop(0, '#050a1e');
  sky.addColorStop(0.3, '#0b1533');
  sky.addColorStop(0.58, '#152648');
  sky.addColorStop(0.82, '#263b5e');
  sky.addColorStop(1, '#3d4d6b');
  g.fillStyle = sky;
  g.fillRect(0, 0, W, 174);
  // subtle dithered horizon warmth
  for (let y = 132; y < 174; y += 2) {
    g.fillStyle = 'rgba(241,163,115,' + (0.012 + (y - 132) * 0.00075) + ')';
    for (let x = (y % 4 === 0 ? 0 : 3); x < W; x += 6) g.fillRect(x, y, 2, 1);
  }
  // stars
  TITLE_STARS.length = 0;
  for (let i = 0; i < 175; i++) {
    const x = Math.floor(rnd() * W), y = Math.floor(rnd() * 154);
    const d = Math.hypot(x - 411, y - 62);
    if (d < 35) continue;
    if (pointInEllipse(x, y, 384, 150, 220, 24)) continue;
    const big = rnd() > 0.87;
    const s = { x, y, big, phase: rnd() * TAU, speed: 0.5 + rnd() * 1.8 };
    TITLE_STARS.push(s);
    g.fillStyle = big ? '#fff1c9' : (rnd() > 0.6 ? '#c9dcf2' : '#91a9cb');
    g.globalAlpha = big ? 0.95 : 0.35 + rnd() * 0.45;
    g.fillRect(x, y, 1, 1);
    if (big) {
      g.globalAlpha = 0.5;
      g.fillRect(x - 1, y, 3, 1);
      g.fillRect(x, y - 1, 1, 3);
    }
  }
  g.globalAlpha = 1;

  // moon
  const mx = 411, my = 62;
  pixelEllipse(g, mx, my, 25, 25, '#f2dfae');
  pixelEllipse(g, mx, my, 24, 24, '#ffefc4');
  pixelEllipse(g, mx - 2, my - 2, 21, 21, '#fff5d6');
  // craters
  g.fillStyle = '#f0ddb0';
  pixelEllipse(g, mx - 10, my - 9, 5, 4, '#f0ddb0');
  pixelEllipse(g, mx + 7, my + 8, 6, 5, '#eedbad');
  pixelEllipse(g, mx - 7, my + 11, 3, 2, '#f0ddb0');
  pixelEllipse(g, mx + 12, my - 4, 2, 2, '#f2e0b4');
  pixelEllipse(g, mx + 2, my - 14, 3, 2, '#f3e3ba');
  pixelEllipse(g, mx - 16, my + 2, 2, 3, '#f2e0b4');
  g.fillStyle = '#e7d09f';
  g.fillRect(mx - 12, my - 9, 3, 1); g.fillRect(mx + 5, my + 10, 4, 1); g.fillRect(mx - 8, my + 11, 2, 1);
  // wispy cloud bands crossing the moon
  g.save();
  g.globalAlpha = 0.16;
  pixelEllipse(g, 423, 78, 34, 4, '#d8e5f3');
  pixelEllipse(g, 396, 80, 23, 3, '#d8e5f3');
  pixelEllipse(g, 372, 115, 45, 4, '#a7c0dd');
  g.restore();

  // distant hills
  drawHill(g, 151, 11, 0.020, 1.25, '#13243e');
  drawHill(g, 160, 8, 0.034, 0.6, '#0d1c33');
  // far pine ridge
  for (let i = 0; i < 48; i++) {
    const x = Math.floor(rnd() * (W + 20)) - 10;
    const h = 12 + rnd() * 21;
    drawPine(g, x, 170 + rnd() * 5, h, i % 3 === 0 ? '#0d1c31' : '#102138');
  }
  // near pines — a bit taller toward the edges
  for (let i = 0; i < 27; i++) {
    const x = Math.floor(rnd() * (W + 16)) - 8;
    const edge = Math.abs(x - 240) / 240;
    const h = 24 + rnd() * 20 + edge * 24;
    drawPine(g, x, 181 + rnd() * 5, h, rnd() > 0.45 ? '#081527' : '#0a1a2e');
  }

  // ground
  drawHill(g, 173, 4, 0.024, 0.3, '#0a1826');
  g.fillStyle = '#081522';
  g.fillRect(0, 177, W, H - 177);
  // clearing for the little hearth
  pixelEllipse(g, 384, 219, 152, 77, '#0a1d27');
  pixelEllipse(g, 384, 221, 143, 71, '#0e262b');
  pixelEllipse(g, 384, 222, 129, 64, '#143331');
  pixelEllipse(g, 384, 223, 112, 55, '#1c3e37');
  pixelEllipse(g, 384, 224, 93, 46, '#264a3d');
  pixelEllipse(g, 384, 225, 73, 36, '#305744');
  pixelEllipse(g, 384, 225, 52, 25, '#385f49');
  // dappled light pools
  for (let i = 0; i < 15; i++) {
    g.save();
    g.globalAlpha = 0.035 + rnd() * 0.04;
    pixelEllipse(g, 270 + rnd() * 190, 188 + rnd() * 68, 10 + rnd() * 18, 3 + rnd() * 4, '#b3ecd4');
    g.restore();
  }
  // grass texture across the foreground
  const gcols = ['#346c5b', '#3f7a64', '#4b896e', '#2e6053', '#27554c', '#589279', '#213f3c'];
  for (let i = 0; i < 1750; i++) {
    const x = Math.floor(rnd() * W), y = Math.floor(174 + rnd() * (H - 174));
    if (y < 181 && rnd() < 0.7) continue;
    const inClear = pointInEllipse(x, y, 384, 223, 150, 73);
    g.fillStyle = gcols[Math.floor(rnd() * (inClear ? 5 : 7))];
    g.globalAlpha = (inClear ? 0.36 : 0.5) + rnd() * 0.34;
    if (rnd() < 0.48) {
      g.fillRect(x, y, 1, 2);
      if (rnd() > 0.6) g.fillRect(x + 1, y + 1, 1, 1);
    } else {
      g.fillRect(x, y, 1, 2);
      g.fillRect(x - 1, y + 1, 1, 1);
      if (rnd() > 0.35) g.fillRect(x + 1, y + 1, 1, 1);
    }
  }
  g.globalAlpha = 1;
  // little star flowers in the grass
  const fcols = ['#a9ddd1', '#85c9c4', '#e8d898', '#c8b1e3', '#94c8e6'];
  for (let i = 0; i < 44; i++) {
    const x = Math.round(254 + rnd() * 215), y = Math.round(177 + rnd() * 86);
    if (x > 356 && x < 420 && y > 197 && y < 242) continue;
    drawTinyFlower(g, x, y, fcols[Math.floor(rnd() * fcols.length)], rnd);
  }
  // scattered fallen leaves
  for (let i = 0; i < 27; i++) {
    const x = Math.round(240 + rnd() * 230), y = Math.round(178 + rnd() * 88);
    if (x > 356 && x < 418 && y > 202 && y < 238) continue;
    g.fillStyle = ['#9b5b36', '#b7713d', '#7e4633', '#d38b46', '#bd7a3e'][Math.floor(rnd() * 5)];
    g.globalAlpha = 0.8;
    g.fillRect(x, y, 2, 1);
    if (x > 360 && x < 430 && y > 238) continue;
    g.fillRect(x + 1, y - 1, 1, 1);
  }
  g.globalAlpha = 1;

  // title mushrooms
  TITLE.mushrooms = [[438, 208, 1, 2], [272, 220, 1, 2], [427, 244, 1, 1], [291, 187, 1, 1], [445, 265, 1, 1]];
  for (const [x, y, s, n] of TITLE.mushrooms) drawMushroomCluster(g, x, y, s, n);
  // extra wild mushrooms (warm brown friends)
  for (const [x, y, s] of [[280, 239, 1], [446, 182, 1]]) {
    pixelRect(g, x, y - 3 * s, s, 3 * s, '#d7c19b');
    pixelRect(g, x - 2 * s, y - 5 * s, 5 * s, 2 * s, '#b9754c');
    pixelRect(g, x - s, y - 6 * s, 3 * s, s, '#d58d5a');
    pixelRect(g, x - s, y - 5 * s, s, s, '#f5d7a4');
  }

  // tree ring around the hearth (stone bowls for the fire)
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * TAU + 0.2;
    const sx = Math.round(TITLE.fireX + Math.cos(a) * 30);
    const sy = Math.round(TITLE.fireBase + Math.sin(a) * 11 - 1);
    const sw = 4 + Math.round(1 + Math.sin(i * 1.7));
    pixelEllipse(g, sx, sy + 2, sw + 1, 2, 'rgba(3,9,16,.55)');
    pixelRect(g, sx - sw, sy - 2, sw * 2, 5, '#3a5863');
    pixelRect(g, sx - sw + 1, sy - 3, sw * 2 - 2, 2, '#63838a');
    pixelRect(g, sx - sw + 2, sy - 3, 3, 1, '#9db4b2');
    pixelRect(g, sx - sw, sy + 2, sw * 2, 1, '#263f4a');
    if (i % 3 === 0) pixelRect(g, sx, sy - 1, 1, 1, '#65d8c1');
  }
  // stones & rune ring faintly around clearing
  g.globalAlpha = 0.3;
  for (let i = 0; i < 9; i++) {
    const a = i * TAU / 9 + 0.3;
    const x = Math.round(TITLE.fireX + Math.cos(a) * 115), y = Math.round(225 + Math.sin(a) * 48);
    g.fillStyle = '#7bb09c';
    g.fillRect(x, y, 1, 3); g.fillRect(x - 1, y + 1, 3, 1);
  }
  g.globalAlpha = 1;

  // frame foreground foliage & right-side ancient tree
  const back = ['#06111e', '#091724', '#0c1d2a'];
  const front = ['#0a1a26', '#0e2330', '#122d38'];
  const hi = ['#1b3e48', '#24515a', '#1c4451'];
  pixelEllipse(g, 0, 258, 27, 18, '#071320');
  drawLeafClump(g, 4, 252, 20, back, hi, rnd);
  drawLeafClump(g, 22, 266, 15, front, hi, rnd);
  drawLeafClump(g, 44, 276, 11, back, hi, rnd);
  // right tree trunk curving upward
  for (let y = 58; y < 252; y++) {
    const t = (y - 58) / 194;
    const center = 461 + Math.sin(t * 2.2 + 0.3) * 4 + t * 1.5;
    const w = Math.round(10 + t * 10 + Math.sin(y * 0.11) * 1.4);
    g.fillStyle = '#071120'; g.fillRect(Math.round(center - w / 2), y, w, 1);
    g.fillStyle = '#0d1d2d'; g.fillRect(Math.round(center - w / 2 + 2), y, Math.max(1, w - 5), 1);
    if ((y + 3) % 19 < 10) { g.fillStyle = '#183247'; g.fillRect(Math.round(center - w / 2 + 3 + Math.sin(y * 0.3)), y, 1, 1); }
    if (y > 112 && y % 17 < 6) { g.fillStyle = '#1d4a45'; g.fillRect(Math.round(center - w / 2 + 2), y, 2, 1); }
  }
  // root flare
  pixelEllipse(g, 451, 242, 16, 5, '#071120');
  pixelEllipse(g, 444, 247, 15, 4, '#091622');
  // top-right canopy
  drawLeafClump(g, 444, 3, 23, back, hi, rnd);
  drawLeafClump(g, 471, 16, 21, back, hi, rnd);
  drawLeafClump(g, 480, 43, 17, front, hi, rnd);
  drawLeafClump(g, 423, -3, 18, front, hi, rnd);
  drawLeafClump(g, 458, 44, 12, front, hi, rnd);
  // tiny top-left corner leaves
  drawLeafClump(g, 0, 2, 18, back, hi, rnd);
  drawLeafClump(g, 18, -4, 14, front, hi, rnd);
  // bottom-right foliage
  drawLeafClump(g, 480, 260, 22, back, hi, rnd);
  drawLeafClump(g, 463, 270, 14, front, hi, rnd);
  // hanging twigs from canopy
  for (let i = 0; i < 7; i++) {
    const vx = 428 + Math.floor(rnd() * 48);
    const len = 9 + Math.floor(rnd() * 17);
    g.fillStyle = '#0c2330';
    for (let k = 0; k < len; k++) {
      g.fillRect(vx + (k > len * 0.6 ? 1 : 0), 10 + k, 1, 1);
      if (k % 4 === 2) { g.fillStyle = '#18424a'; g.fillRect(vx - 1, 10 + k, 2, 1); g.fillStyle = '#0c2330'; }
    }
  }

  // fireflies around the title clearing
  TITLE.flies = [];
  for (let i = 0; i < 22; i++) {
    TITLE.flies.push({
      x: 232 + rnd() * 238, y: 158 + rnd() * 96, phase: rnd() * TAU, speed: 0.3 + rnd() * 0.7,
      range: 4 + rnd() * 11, blink: 0.8 + rnd() * 1.8, warm: rnd() > 0.62
    });
  }
  // floating spores & leaves
  TITLE.spores = [];
  for (let i = 0; i < 16; i++) {
    TITLE.spores.push({ x: 250 + rnd() * 210, y: 150 + rnd() * 70, phase: rnd() * TAU, speed: 0.15 + rnd() * 0.25, sway: 4 + rnd() * 8 });
  }
  return c;
}
const TITLE_STARS = [];
