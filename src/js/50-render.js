/* ============================================================
 *  RENDER — every pixel the player sees, painted in real time
 * ============================================================ */
let ctx = null;
let arenaBg = null;
let vignette = null;
let titleBg = null;
let titleVignette = null;

const PICKUP_SPR = makeSpriteFromRows([
  '...m...',
  '..mMm..',
  '.mMWMm.',
  'mMWTWMm',
  '.mMWMm.',
  '..mMm..',
  '...m...'
], { m: '#ffb64d', M: '#ffe792', W: '#fff8d8', T: '#9dfff0' });

function drawSpriteAt(g, spr, x, y, flip, alpha) {
  x = Math.round(x); y = Math.round(y);
  g.save();
  if (alpha !== undefined) g.globalAlpha *= alpha;
  if (flip) {
    g.translate(x + spr.w, y);
    g.scale(-1, 1);
    g.drawImage(spr.canvas, 0, 0);
  } else {
    g.drawImage(spr.canvas, x, y);
  }
  g.restore();
}

function drawPixelRing(g, cx, cy, rx, ry, color, thick, alpha) {
  if (rx <= 0 || ry <= 0) return;
  g.save();
  g.globalAlpha *= alpha === undefined ? 1 : alpha;
  g.fillStyle = color;
  thick = thick || 1;
  const steps = Math.max(18, Math.ceil(rx * 4.5));
  for (let i = 0; i < steps; i++) {
    const a = i / steps * TAU;
    const x = Math.round(cx + Math.cos(a) * rx), y = Math.round(cy + Math.sin(a) * ry);
    for (let j = 0; j < thick; j++) g.fillRect(x - Math.floor(thick / 2), y - Math.floor(thick / 2) + j, thick, 1);
  }
  g.restore();
}

function buildTitleVignette() {
  const c = makeCanvas(W, H), g = c.getContext('2d');
  const gr = g.createRadialGradient(332, 158, 125, 332, 158, 352);
  gr.addColorStop(0, 'rgba(3,7,18,0)');
  gr.addColorStop(0.6, 'rgba(3,7,18,.10)');
  gr.addColorStop(0.86, 'rgba(3,7,18,.36)');
  gr.addColorStop(1, 'rgba(3,7,18,.7)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const bottom = g.createLinearGradient(0, 232, 0, H);
  bottom.addColorStop(0, 'rgba(3,7,18,0)'); bottom.addColorStop(1, 'rgba(3,7,18,.6)');
  g.fillStyle = bottom; g.fillRect(0, 232, W, H - 232);
  return c;
}

/* ---------- title ---------- */
function drawTitle(g, t) {
  g.imageSmoothingEnabled = false;
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.drawImage(titleBg, 0, 0);

  // twinkling stars
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const s of TITLE_STARS) {
    if (!s.big) {
      const a = 0.2 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(t * s.speed + s.phase), 2);
      g.globalAlpha = a;
      g.fillStyle = '#e8f1ff';
      g.fillRect(s.x, s.y, 1, 1);
    } else {
      const a = Math.pow(0.5 + 0.5 * Math.sin(t * s.speed + s.phase), 2);
      g.globalAlpha = 0.35 + 0.65 * a;
      g.fillStyle = '#fff3cd';
      g.fillRect(s.x - 1, s.y, 3, 1);
      g.fillRect(s.x, s.y - 1, 1, 3);
      g.fillRect(s.x - 2, s.y, 5, 1);
      g.fillRect(s.x, s.y, 1, 1);
    }
  }
  g.restore();
  g.globalAlpha = 1;

  // a quiet shooting star every dozen seconds or so
  const cycle = (t + 4.5) % 14;
  if (cycle < 0.9) {
    const p = cycle / 0.9;
    const sx = 262 + p * 58, sy = 24 + p * 23;
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 15; i++) {
      const q = i / 15;
      g.globalAlpha = (1 - p) * (1 - q) * 0.85;
      g.fillStyle = i < 3 ? '#fffbe8' : '#bfe1ff';
      g.fillRect(Math.round(sx - q * 27), Math.round(sy - q * 10.7), i < 2 ? 2 : 1, i < 2 ? 2 : 1);
    }
    g.restore();
  }

  // moon halo
  drawEmberGlow(g, 411, 62, 82 + Math.sin(t * 0.7) * 2, 82 + Math.sin(t * 0.7) * 2, '#ffe9bd', 0.16 + 0.02 * Math.sin(t * 0.8));
  drawEmberGlow(g, 411, 62, 39, 39, '#fff4d2', 0.16);

  // hearth glow warming the glade
  const pulse = 0.5 + 0.5 * Math.sin(t * 6.1) * 0.08 + 0.5 + 0.5 * Math.sin(t * 9.7) * 0.05;
  drawEmberGlow(g, TITLE.fireX, TITLE.fireBase - 20, 146 + pulse * 8, 96 + pulse * 5, '#ff9850', 0.29 + pulse * 0.035);
  drawEmberGlow(g, TITLE.fireX, TITLE.fireBase - 24, 62, 58, '#ffd277', 0.2 + pulse * 0.035);
  for (const fm of TITLE.mushrooms) {
    drawEmberGlow(g, fm[0], fm[1] - 7, 18, 15, '#3be0c7', 0.09 + 0.035 * Math.sin(t * 1.4 + fm[0]));
  }

  // floating pollen motes
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const s of TITLE.spores) {
    const x = s.x + Math.sin(t * s.speed + s.phase) * s.sway;
    const y = s.y + Math.cos(t * s.speed * 0.7 + s.phase) * 6 - ((t * 2.2 + s.phase * 10) % 22);
    const a = 0.16 + 0.24 * (0.5 + 0.5 * Math.sin(t * 1.3 + s.phase));
    g.globalAlpha = a;
    g.fillStyle = s.phase > 3.9 ? '#ffe6a4' : '#b9f5da';
    g.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  g.restore();

  // fireflies
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const f of TITLE.flies) {
    const x = f.x + Math.cos(t * f.speed + f.phase) * f.range;
    const y = f.y + Math.sin(t * f.speed * 0.83 + f.phase * 1.7) * f.range * 0.58;
    const a = Math.pow(0.5 + 0.5 * Math.sin(t * f.blink + f.phase * 2.1), 2);
    if (a < 0.05) continue;
    const col = f.warm ? '#ffe7a0' : '#c4ffcd';
    g.globalAlpha = a * 0.28;
    g.fillStyle = col;
    g.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4);
    g.globalAlpha = 0.25 + 0.75 * a;
    g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
  }
  g.restore();
  g.globalAlpha = 1;

  // bonfire hero
  drawBonfire(g, TITLE.fireX, TITLE.fireBase, t, 1.32, 2);

  // embers rising from the title fire
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 24; i++) {
    const p = (t * (0.11 + (i % 5) * 0.022) + i * 0.137) % 1;
    const ex = TITLE.fireX + Math.sin(t * 0.9 + i * 2.2) * (3 + p * 14) * 2 + (i % 3 - 1) * 5;
    const ey = TITLE.fireBase - 20 - p * 98;
    g.globalAlpha = (1 - p) * (0.45 + 0.45 * Math.sin(i * 2.7 + 1) ** 2);
    g.fillStyle = i % 3 === 0 ? '#fff0a8' : i % 3 === 1 ? '#ffd06c' : '#ff9d52';
    const sz = i % 4 === 0 ? 4 : 2;
    g.fillRect(Math.round(ex), Math.round(ey), sz, sz);
  }
  g.restore();
  g.globalAlpha = 1;

  // the little fox, in close-up
  const bob = Math.round(Math.sin(t * 1.65) * 0.9);
  pixelEllipse(g, TITLE.foxX + 24, TITLE.foxY + 37, 18, 4, 'rgba(3,8,19,.48)');
  g.drawImage(SPR.fox.canvas, Math.round(TITLE.foxX), Math.round(TITLE.foxY + bob), SPR.fox.w * 2, SPR.fox.h * 2);
  // warm firelight rim on the fox: a soft overlay just near its back
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.06 + 0.03 * Math.sin(t * 6.2);
  g.fillStyle = '#ffb866';
  g.fillRect(TITLE.foxX + 39, TITLE.foxY + 11 + bob, 9, 21);
  g.restore();

  drawEmberGlow(g, TITLE.foxX + 42, 190, 60, 60, '#ff8c4a', 0.035);

  // final vignette on the illustration
  g.globalAlpha = 1;
  g.drawImage(titleVignette, 0, 0);
}

/* ---------- entities ---------- */
function drawFireflies(g, t) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const f of AMBIENT_FLIES) {
    const x = f.x + Math.cos(t * f.speed + f.phase) * f.range;
    const y = f.y + Math.sin(t * f.speed * 0.8 + f.phase * 1.7) * f.range * 0.58;
    const a = Math.pow(0.5 + 0.5 * Math.sin(t * f.blink + f.phase * 2.3), 2);
    if (a < 0.07) continue;
    const col = f.warm ? '#ffe2a0' : '#bdffd0';
    g.globalAlpha = a * 0.21;
    g.fillStyle = col;
    g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
    g.globalAlpha = 0.22 + 0.68 * a;
    g.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
  g.restore();
  g.globalAlpha = 1;
}

function drawRifts(g, t) {
  for (const r of rifts) {
    if (r.dead) continue;
    const prog = clamp(1 - r.timer / r.maxTimer, 0, 1);
    const boss = r.type === 'boss';
    const main = boss ? '#ff69b0' : '#9878ef';
    const soft = boss ? '#ffd0e7' : '#d2c2ff';
    const rx = r.r * (boss ? 1.5 : 1.1) * (0.65 + 0.35 * prog);
    const ry = rx * 0.52;
    drawEmberGlow(g, r.x, r.y, rx * 2.1, rx * 1.25, main, 0.1 + 0.16 * prog);
    pixelEllipse(g, r.x, r.y, rx * 0.8, ry * 0.8, 'rgba(9,6,24,.58)');
    for (let k = 0; k < 3; k++) {
      const ph = (prog * 1.35 + k * 0.34) % 1;
      const rr = (1 - ph) * rx;
      drawPixelRing(g, r.x, r.y, rr, rr * 0.52, k % 2 === 0 ? soft : main, boss ? 2 : 1, (0.25 + 0.75 * ph) * (0.35 + 0.65 * prog));
    }
    // dark little spikes licking upward
    const spikes = boss ? 7 : 4;
    g.fillStyle = main;
    g.globalAlpha = 0.55 + 0.35 * Math.sin(t * 15 + r.x);
    for (let i = 0; i < spikes; i++) {
      const a = i / spikes * TAU + prog * 1.8;
      const sx = Math.round(r.x + Math.cos(a) * rx * 0.55);
      const sy = Math.round(r.y + Math.sin(a) * ry * 0.55 - 2 - prog * (boss ? 10 : 5));
      g.fillRect(sx, sy, 1, 2 + Math.round(prog * 2));
    }
    g.globalAlpha = 1;
    if (boss) {
      // dark pillar of gathering omen
      g.save();
      g.globalCompositeOperation = 'lighter';
      const colW = 2 + Math.round(prog * 4);
      g.globalAlpha = 0.16 + 0.22 * prog;
      g.fillStyle = '#ff6fae';
      g.fillRect(r.x - colW, r.y - 76, colW * 2, 70);
      g.globalAlpha = 0.1 + 0.13 * prog;
      g.fillStyle = '#8f6ae8';
      g.fillRect(r.x - colW * 2, r.y - 54, colW * 4, 46);
      g.restore();
      pixelRect(g, r.x - 1, r.y - 5, 2, 10, '#ffe2f0');
    }
  }
}

function drawBossTelegraph(g, e, t) {
  if (e.chargeState !== 'tele') return;
  const k = clamp(1 - e.chargeLeft / 0.82, 0, 1);
  const pulse = 0.45 + 0.55 * Math.sin(t * 26) ** 2;
  g.save();
  g.globalAlpha = 0.28 + 0.45 * pulse;
  for (let d = 19; d < 136; d += 12) {
    const tx = e.x + e.aimDx * d, ty = e.y + e.aimDy * d;
    g.fillStyle = '#ff78b4';
    g.fillRect(Math.round(tx - 2), Math.round(ty - 2), 4, 4);
    g.fillStyle = '#ffe0ed';
    g.fillRect(Math.round(tx - 1), Math.round(ty - 1), 2, 2);
  }
  g.globalAlpha = 0.35 + 0.4 * pulse;
  drawPixelRing(g, e.x, e.y + 2, 23 + k * 5, 19 + k * 4, '#ff7dbb', 2, 0.9);
  g.restore();
}

function drawEnemyEntity(g, e, t) {
  if (e.dead) return;
  const def = ENEMY_DEFS[e.type];
  const spr = SPR[def.sprite];
  let bob = 0;
  if (e.type === 'shade') bob = Math.sin(e.anim * 3.6 + e.phase) * 1.25;
  else if (e.type === 'thorn') bob = Math.sin(e.anim * 4.4 + e.phase) * 0.65;
  else if (e.type === 'wisp') bob = Math.sin(e.anim * 2.6 + e.phase) * 2.3;
  else if (e.type === 'boss') bob = Math.sin(e.anim * 1.7) * 1.2;
  const sw = e.type === 'boss' ? 20 : e.r * 1.25;
  pixelEllipse(g, e.x, e.y + e.r * 0.95 + (e.type === 'wisp' ? 3 : 0), sw, e.type === 'boss' ? 5 : 2, 'rgba(3,7,18,.42)');

  if (e.type === 'boss') {
    drawEmberGlow(g, e.x, e.y - 2 + bob, 52, 50, '#7757da', 0.2 + 0.04 * Math.sin(t * 2.2));
    if (e.chargeState === 'tele') drawEmberGlow(g, e.x, e.y, 40, 40, '#ff70b0', 0.12 + 0.13 * Math.sin(t * 24) ** 2);
  } else if (e.type === 'wisp') {
    drawEmberGlow(g, e.x, e.y - 1 + bob, 17, 17, '#ff6fb4', 0.17 + 0.04 * Math.sin(t * 4 + e.phase));
  } else if (e.type === 'shade') {
    drawEmberGlow(g, e.x, e.y + 1 + bob, 12, 12, '#7255d1', 0.08);
  }

  const x = Math.round(e.x - spr.w / 2);
  const y = Math.round(e.y - spr.h / 2 + bob);
  const flip = e.type === 'thorn' && e.dir < 0;
  drawSpriteAt(g, spr, x, y, flip, 1);
  if (e.hitFlash > 0) {
    drawSpriteAt(g, { canvas: spr.flash, w: spr.w, h: spr.h }, x, y, flip, clamp(e.hitFlash / 0.09, 0, 1) * 0.82);
  }
  if (e.type === 'wisp' && e.castAnim > 0) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = (e.castAnim / 0.28) * 0.38;
    g.drawImage(spr.flash, x, y);
    g.restore();
  }
  if (e.type === 'boss') {
    // glowing eyes
    drawEmberGlow(g, e.x - 10, e.y + 1 + bob, 7, 6, '#ff69b4', 0.28);
    drawEmberGlow(g, e.x + 10, e.y + 1 + bob, 7, 6, '#ff69b4', 0.28);
    if (e.chargeState === 'tele' || e.castAnim > 0 || e.chargeState === 'dash') {
      const a = e.chargeState === 'tele' ? 0.16 + 0.24 * (0.5 + 0.5 * Math.sin(t * 25)) : (e.chargeState === 'dash' ? 0.17 : e.castAnim * 0.55);
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = a;
      g.drawImage(spr.flash, x, y);
      g.restore();
    }
  }
}

function drawAfterimages(g) {
  const spr = SPR.fox;
  for (const a of afterimages) {
    if (a.dead) continue;
    const alpha = clamp(a.life / a.maxLife, 0, 1) * 0.36;
    const x = Math.round(a.x - spr.w / 2), y = Math.round(a.y - spr.h / 2) - 1;
    g.save();
    g.globalAlpha = alpha;
    if (a.dir < 0) {
      g.translate(x + spr.w, y); g.scale(-1, 1); g.drawImage(spr.flash, 0, 0);
    } else {
      g.drawImage(spr.flash, x, y);
    }
    g.restore();
  }
}

function drawPlayerEntity(g, p, t) {
  const spr = SPR.fox;
  const dead = state.mode === 'gameover';
  const dashing = p.dashTimer > 0;
  const bob = (!dead && p.moving && !dashing) ? Math.round(Math.sin(p.anim) * 1.0) : 0;
  pixelEllipse(g, p.x, p.y + 9, 7, 2, 'rgba(3,7,18,.46)');
  let alpha = 1;
  if (dead) alpha = 0.42;
  else if (p.iframe > 0 && p.hurtBlink && Math.floor(t * 25) % 2 === 0) alpha = 0.4;
  const x = Math.round(p.x - spr.w / 2);
  const y = Math.round(p.y - spr.h / 2) + bob;
  drawSpriteAt(g, spr, x, y, p.dir < 0, alpha);
  if (dashing) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.22 + 0.1 * Math.sin(t * 42);
    g.drawImage(spr.flash, x, y);
    g.restore();
  }
  if (state.mode === 'playing' && state.hp === 1) {
    // tiny worried sweat drop? keep the fox readable; the flame pip already pulses
  }
}

function drawOrbiters(g, t) {
  const orbs = state.orbiterPositions;
  if (!orbs || orbs.length === 0) return;
  const p = player;
  for (const o of orbs) {
    // soft comet trail
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let k = 3; k >= 1; k--) {
      const a = o.a - k * 0.16;
      const tx = p.x + Math.cos(a) * 28, ty = p.y - 1 + Math.sin(a) * 23;
      g.globalAlpha = 0.22 - k * 0.045;
      g.fillStyle = k % 2 ? '#5ff3dc' : '#ffd865';
      g.fillRect(Math.round(tx), Math.round(ty + Math.sin(t * 2 + k)), 2, 2);
    }
    g.restore();
    drawEmberGlow(g, o.x, o.y, 12, 12, '#5ff0d8', 0.32);
    const ox = Math.round(o.x), oy = Math.round(o.y + Math.sin(t * 5 + o.a) * 1.2);
    pixelRect(g, ox - 2, oy, 5, 1, '#1b8e9e');
    pixelRect(g, ox, oy - 2, 1, 5, '#1b8e9e');
    pixelRect(g, ox - 1, oy - 1, 3, 3, '#5ff3dc');
    pixelRect(g, ox - 1, oy - 1, 1, 1, '#f1fffb');
    pixelRect(g, ox + 1, oy + 1, 1, 1, '#ffd865');
  }
}

function drawShots(g) {
  if (shots.length === 0) return;
  // glows first
  for (const s of shots) drawEmberGlow(g, s.x, s.y, 12, 12, '#ffad55', 0.3);
  for (const s of shots) {
    const tx = s.x - s.vx * 0.048, ty = s.y - s.vy * 0.048;
    g.save();
    g.globalAlpha = 0.6;
    pixelLine(g, tx, ty, s.x, s.y, 2, '#ff7f43');
    g.globalAlpha = 0.95;
    pixelLine(g, (tx + s.x) / 2, (ty + s.y) / 2, s.x, s.y, 1, '#ffd96c');
    g.restore();
    pixelRect(g, Math.round(s.x) - 1, Math.round(s.y) - 1, 3, 3, '#fff4bd');
    if (Math.random() < 0.35) g.fillStyle = 'rgba(255,236,156,.6)', g.fillRect(Math.round(tx + rand(-2, 2)), Math.round(ty + rand(-2, 2)), 1, 1);
  }
}

function drawEnemyShots(g, t) {
  if (enemyShots.length === 0) return;
  for (const s of enemyShots) {
    if (s.dead) continue;
    const r = s.r + Math.sin(t * 9 + s.phase) * 0.35;
    drawEmberGlow(g, s.x, s.y, s.type === 'bossOrb' ? 18 : 15, s.type === 'bossOrb' ? 18 : 15, s.color, 0.32);
  }
  for (const s of enemyShots) {
    if (s.dead) continue;
    const r = s.r + Math.sin(t * 9 + s.phase) * 0.35;
    const x = Math.round(s.x), y = Math.round(s.y);
    // trail motes
    g.save();
    g.globalAlpha = 0.42;
    g.fillStyle = s.color;
    g.fillRect(Math.round(s.x - s.vx * 0.04), Math.round(s.y - s.vy * 0.04), s.type === 'bossOrb' ? 3 : 2, s.type === 'bossOrb' ? 3 : 2);
    g.globalAlpha = 0.24;
    g.fillRect(Math.round(s.x - s.vx * 0.075), Math.round(s.y - s.vy * 0.075), 2, 2);
    g.restore();
    pixelEllipse(g, x, y, r + 1.2, r + 1.2, s.type === 'bossOrb' ? '#40154f' : '#311850');
    pixelEllipse(g, x, y, r, r, s.color);
    pixelEllipse(g, x - (r > 4 ? 1 : 0), y - (r > 4 ? 1 : 0), Math.max(1, r - 2), Math.max(1, r - 2), s.type === 'bossOrb' ? '#ffe1ee' : '#ffd8ef');
    g.fillStyle = '#ffffff';
    g.fillRect(x - 1, y - 1, r > 4 ? 2 : 1, r > 4 ? 2 : 1);
  }
}

function drawPickups(g, t) {
  for (const pk of pickups) {
    if (pk.dead) continue;
    const bob = Math.sin(t * 4.6 + pk.seed) * 1.3;
    const x = Math.round(pk.x), y = Math.round(pk.y + bob);
    drawEmberGlow(g, pk.x, pk.y, 10.5 + Math.sin(t * 5 + pk.seed) * 1.2, 10.5, '#ffc65f', 0.32);
    // tiny twinkle
    const tw = (t * 2.7 + pk.seed) % 3;
    if (tw < 0.45) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 1 - tw / 0.45;
      g.fillStyle = '#fff7d1';
      g.fillRect(x + 4, y - 4, 3, 1);
      g.fillRect(x + 5, y - 5, 1, 3);
      g.restore();
    }
    g.drawImage(PICKUP_SPR.canvas, x - 3, y - 3);
  }
}

function drawRings(g) {
  if (shockwaves.length === 0) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const r of shockwaves) {
    const k = clamp(1 - r.life / r.maxLife, 0, 1);
    const rad = lerp(r.startR, r.endR, easeOutCubic(k));
    g.globalAlpha = (1 - k) * 0.82;
    drawPixelRing(g, r.x, r.y, rad, rad * (r.oval ? 0.55 : 1), r.color, r.width, 1);
  }
  g.restore();
}

function drawParticles(g) {
  // physical sparks & dust
  for (const p of particles) {
    if (p.dead || p.glow) continue;
    g.globalAlpha = clamp(p.life / p.maxLife * 1.35, 0, 1);
    g.fillStyle = p.color;
    const s = p.shrink && p.life / p.maxLife < 0.4 ? Math.max(1, p.size - 1) : p.size;
    g.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s);
  }
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const p of particles) {
    if (p.dead || !p.glow) continue;
    const a = clamp(p.life / p.maxLife * 1.25, 0, 1);
    g.fillStyle = p.color;
    g.globalAlpha = a * 0.22;
    g.fillRect(Math.round(p.x) - p.size, Math.round(p.y) - p.size, p.size * 2 + 1, p.size * 2 + 1);
    g.globalAlpha = a;
    g.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), p.size, p.size);
    if (p.size > 1) {
      g.globalAlpha = a * 0.75;
      g.fillStyle = '#fff5cb';
      g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
    }
  }
  g.restore();
  g.globalAlpha = 1;
}

function drawFloaters(g) {
  for (const f of floaters) {
    if (f.dead) continue;
    g.save();
    g.globalAlpha = clamp(f.life / f.maxLife * 2.2, 0, 1);
    drawText(g, f.text, f.x, f.y, f.size, f.color, { align: 'center', shadow: '#1b1026' });
    g.restore();
  }
  g.globalAlpha = 1;
}

/* ---------- sunrise ---------- */
function drawDawnLight(g, progress, t) {
  const p = easeOutCubic(clamp(progress, 0, 1));
  // warm veil over the whole forest
  g.save();
  g.fillStyle = 'rgba(255,176,105,' + (0.16 * p).toFixed(3) + ')';
  g.fillRect(0, 0, W, H);
  drawEmberGlow(g, 240, 10, 340, 260, '#ffbf69', 0.5 * p);
  drawEmberGlow(g, 240, -8, 150 + 35 * p, 110 + 24 * p, '#fff4c9', 0.86 * p);
  drawEmberGlow(g, 240, 20, 95, 80, '#ffe6a2', 0.38 * p);
  // god rays fanning through the canopy
  g.globalCompositeOperation = 'lighter';
  const rays = 8;
  for (let i = 0; i < rays; i++) {
    const a = lerp(-1.05, 1.05, i / (rays - 1)) + Math.sin(t * 0.22 + i * 1.7) * 0.035;
    const alpha = (0.032 + 0.018 * Math.sin(t * 0.8 + i * 1.9)) * p;
    g.globalAlpha = Math.max(0, alpha);
    g.fillStyle = i % 2 ? '#ffe9a8' : '#ffd28a';
    g.beginPath();
    g.moveTo(236 + i * 0.6, -8);
    g.lineTo(243 + i * 0.6, -8);
    const ex = 240 + Math.sin(a) * 380, ey = 270;
    g.lineTo(ex + 34, ey + 20);
    g.lineTo(ex - 28, ey + 20);
    g.closePath();
    g.fill();
  }
  g.restore();
  g.globalAlpha = 1;
}

/* ---------- arena world ---------- */
function drawWorld(g, t) {
  const mode = state.mode;
  g.save();
  if (state.shake > 0.02 && mode !== 'paused') {
    g.translate(Math.round(rand(-state.shake, state.shake) * 0.65), Math.round(rand(-state.shake, state.shake) * 0.65));
  }
  g.fillStyle = '#070d1b';
  g.fillRect(-8, -8, W + 16, H + 16);
  g.drawImage(arenaBg, 0, 0);

  // warm hearth light and bioluminescent accents
  const power = mode === 'gameover' ? 0 : clamp(state.hp / state.maxHp, 0.05, 1);
  const flick = 0.5 + 0.5 * Math.sin(t * 6.2) * 0.085 + 0.5 * Math.sin(t * 9.7 + 0.4) * 0.05;
  if (power > 0) {
    drawEmberGlow(g, FIRE_X, FIRE_Y + 1, 104 + 24 * power + flick * 8, 75 + 16 * power + flick * 5, '#ff964f', 0.16 + 0.15 * power + flick * 0.025);
    drawEmberGlow(g, FIRE_X, FIRE_Y - 4, 38 + 12 * power, 32 + 10 * power, '#ffcf75', 0.11 + 0.11 * power);
  }
  for (const mg of GAME_GLOWS) {
    drawEmberGlow(g, mg.x, mg.y - 3, mg.r + 3, mg.r * 0.8, '#38dfc4', 0.065 + 0.035 * Math.sin(t * 1.25 + mg.phase));
  }
  drawRifts(g, t);

  // boss attack telegraph sits on the ground
  const bossForTele = enemies.find(e => e.type === 'boss' && !e.dead);
  if (bossForTele) drawBossTelegraph(g, bossForTele, t);

  drawAfterimages(g);

  // depth-sorted actors: bonfire, shadows, little fox
  const actors = [];
  actors.push({ y: FIRE_Y + 8, kind: 'fire' });
  for (const e of enemies) if (!e.dead) actors.push({ y: e.y + e.r * 0.85, kind: 'enemy', ref: e });
  actors.push({ y: player.y + 9, kind: 'fox', ref: player });
  actors.sort((a, b) => a.y - b.y);
  for (const a of actors) {
    if (a.kind === 'fire') drawBonfire(g, FIRE_X, FIRE_Y + 7, t, power, 1);
    else if (a.kind === 'enemy') drawEnemyEntity(g, a.ref, t);
    else drawPlayerEntity(g, a.ref, t);
  }

  drawOrbiters(g, t);
  drawShots(g);
  drawEnemyShots(g, t);
  drawPickups(g, t);
  drawRings(g);
  drawParticles(g);
  drawFloaters(g);
  drawFireflies(g, t);
  g.restore();

  // screen-space finishing touches
  g.drawImage(vignette, 0, 0);
  if (mode === 'dawn') drawDawnLight(g, state.dawnT / 2.75, t);
  else if (mode === 'victory') drawDawnLight(g, 1, t);
  if (state.hurtFlash > 0.01 && mode !== 'paused') {
    g.fillStyle = 'rgba(255,68,72,' + (Math.min(0.28, state.hurtFlash * 0.62)).toFixed(3) + ')';
    g.fillRect(0, 0, W, H);
  }
  // low flame warning: a gentle ember pulse at the screen edges
  if ((mode === 'playing' || mode === 'paused') && state.hp === 1) {
    const a = 0.09 + 0.05 * Math.sin(t * 6);
    const gr = g.createRadialGradient(240, 148, 105, 240, 148, 310);
    gr.addColorStop(0, 'rgba(220,60,45,0)');
    gr.addColorStop(0.72, 'rgba(220,60,45,0)');
    gr.addColorStop(1, 'rgba(220,55,48,' + a.toFixed(3) + ')');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
  }
}

function render() {
  const g = ctx;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.imageSmoothingEnabled = false;
  if (state.mode === 'title') {
    drawTitle(g, state.worldTime);
    drawWordmark(g, state.worldTime);
    return;
  }
  g.fillStyle = '#080f20';
  g.fillRect(0, 0, W, H);
  drawWorld(g, state.worldTime);
}
