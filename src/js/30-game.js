/* ============================================================
 *  GAME — state, rules, balance and the whole simulation
 * ============================================================ */
const NIGHTS = [
  { num: 1, cn: '第一夜', name: '林雾初醒', en: 'THE FIRST NIGHT', sub: '守住篝火，直到破晓', duration: 34, spawn: [1.65, 1.02], cap: 11, speedMul: 1.0 },
  { num: 2, cn: '第二夜', name: '群影环伺', en: 'THE SECOND NIGHT', sub: '暗影学会了远方的诅咒', duration: 42, spawn: [1.22, 0.78], cap: 15, speedMul: 1.03 },
  { num: 3, cn: '第三夜', name: '夜魇将临', en: 'THE FINAL NIGHT', sub: '天快亮了，再坚持一下', duration: 46, spawn: [1.05, 0.66], cap: 17, speedMul: 1.06, bossAt: 9.0 }
];

const ENEMY_DEFS = {
  shade: { sprite: 'shade', hp: [2, 2, 3], speed: [29, 35], r: 5.4, score: 12, drop: 0.82, dropValue: 8, colors: ['#8d70e8', '#6549b8', '#32245e', '#6fe9d5'] },
  thorn: { sprite: 'thorn', hp: [2, 2, 3], speed: [42, 51], r: 5.6, score: 18, drop: 0.9, dropValue: 10, colors: ['#a17be8', '#7452c2', '#36225f', '#ff86cd'] },
  wisp:  { sprite: 'wisp',  hp: [2, 3, 3], speed: [25, 30], r: 5.8, score: 24, drop: 1.0, dropValue: 12, colors: ['#ff78bb', '#a474f2', '#5de7e0', '#ffe6f7'] },
  boss:  { sprite: 'boss',  hp: [0, 0, 28], speed: [24, 24], r: 14.0, score: 260, drop: 0, dropValue: 0, colors: ['#c199ff', '#7359c7', '#ff6aa9', '#2c1c5b', '#ffe6f7'] }
};

const BOON_DEFS = [
  { id: 'rapid', name: '连珠', tag: '攻势', accent: '#ffb85c', desc: '火弹连射更快，出手间隔缩短 22%。', max: 3 },
  { id: 'twin', name: '双生火星', tag: '攻势', accent: '#ff9f6e', desc: '每次多射出一枚火弹，自动追向附近的暗影。', max: 2 },
  { id: 'power', name: '烈烬', tag: '攻势', accent: '#ff7d5c', desc: '每枚火弹的伤害 +1，一击更见成效。', max: 2 },
  { id: 'pierce', name: '穿林', tag: '攻势', accent: '#ffd36e', desc: '火弹可以多穿透一个暗影，继续向前飞行。', max: 2 },
  { id: 'reach', name: '远照', tag: '感知', accent: '#ffe08a', desc: '自动索敌范围扩大 22%，火弹的飞行速度更快。', max: 2 },
  { id: 'dash', name: '焰尾', tag: '机动', accent: '#4de2cb', desc: '冲刺化作焰尾灼烧敌人：伤害 +2，冷却缩短 22%。', max: 2 },
  { id: 'fleet', name: '疾风', tag: '机动', accent: '#7de8e0', desc: '四足生风，移动速度提高 13%。', max: 2 },
  { id: 'vita', name: '不灭薪火', tag: '生存', accent: '#ff9e82', desc: '灵火上限 +1，并立刻恢复 1 点灵火。', max: 4 },
  { id: 'orbit', name: '流萤', tag: '守护', accent: '#59e6d0', desc: '召来一只绕身飞行的流萤，灼伤靠近的暗影。', max: 2 },
  { id: 'heal', name: '回燃', tag: '生存', accent: '#8df0a6', desc: '拾起一枚温热的火种，立刻恢复 2 点灵火。', max: 99 }
];
const BOON_BY_ID = {};
for (const b of BOON_DEFS) BOON_BY_ID[b.id] = b;

const SAVE_KEY = 'emberfox_save_v1';
const MUTE_KEY = 'emberfox_muted_v1';
const BOSS_SPAWN = { x: 400, y: 96 };
const RANKS = {
  S: { title: '破晓的传说', line: '晨光漫过树梢，连风都在为小狐轻声欢呼。' },
  A: { title: '长夜守望者', line: '第一缕晨光落在小狐的鼻尖，夜魇化作林间的薄雾。' },
  B: { title: '林间守夜人', line: '篝火噼啪作响，小狐抖了抖耳朵——天终于亮了。' },
  C: { title: '初燃的星火', line: '虽然跌跌撞撞，但晨光还是如约而至。' }
};

function createStats() {
  return { moveSpeed: 78, fireInterval: 0.56, range: 148, shotSpeed: 232, damage: 1, shots: 1, pierce: 0, dashBurn: 0, dashCd: 0.82, orbiters: 0, magnet: 32 };
}

function loadRecords() {
  const fallback = { bestScore: 0, bestNight: 0, wins: 0, bestRank: '', runs: 0 };
  try {
    const raw = safeGetStorage(SAVE_KEY);
    if (!raw) return fallback;
    const obj = JSON.parse(raw);
    return {
      bestScore: Number(obj.bestScore) || 0, bestNight: Number(obj.bestNight) || 0,
      wins: Number(obj.wins) || 0, bestRank: typeof obj.bestRank === 'string' ? obj.bestRank : '', runs: Number(obj.runs) || 0
    };
  } catch (e) { return fallback; }
}
function saveRecords() { safeSetStorage(SAVE_KEY, JSON.stringify(records)); }
let records = loadRecords();
AudioEngine.muted = safeGetStorage(MUTE_KEY) === '1';

const input = { keys: new Set(), joyX: 0, joyY: 0, joyActive: false };

let state = {
  mode: 'title', night: 1, timeLeft: 0, nightTotal: 1, hp: 5, maxHp: 5, score: 0, displayScore: 0,
  kills: 0, pickups: 0, combo: 0, maxCombo: 0, comboTimer: 0, boons: [], boonCounts: {},
  stats: createStats(), worldTime: 0, runTime: 0, bannerTimer: 0, shake: 0, hurtFlash: 0,
  spawnTimer: 0, bossSpawned: false, bossKilled: false, boss: null, boonChoices: [],
  dawnT: 0, dawnBonus: 0, victoryT: 0, finalScore: 0, rank: '', rankTitle: '', rankLine: '',
  newRecord: false, damageTaken: 0, nextId: 1, fireAcc: 0, orbitAngle: 0, orbitHitCd: 0,
  orbiterPositions: [], lastTime: 0, titleGlow: 0, victoryFlash: 0, damageLog: []
};

let player = {
  x: 240, y: 187, r: 5, dir: 1, anim: 0, dashTimer: 0, dashCd: 0, dashDx: 1, dashDy: 0,
  dashSerial: 0, iframe: 0, shootCd: 0, kx: 0, ky: 0, moving: false, afterTimer: 0, hurtBlink: false,
  lastDx: 1, lastDy: 0
};
let enemies = [];
let shots = [];
let enemyShots = [];
let pickups = [];
let rifts = [];
let particles = [];
let floaters = [];
let afterimages = [];
let shockwaves = [];

const maxHp = () => state.maxHp;

/* ---------- particles & feedback ---------- */
function addParticle(p) {
  if (particles.length > 560) particles.shift();
  particles.push(p);
}
function spawnBurst(x, y, count, colors, speedMin, speedMax, lifeMin, lifeMax, opts) {
  opts = opts || {};
  for (let i = 0; i < count; i++) {
    const a = opts.angle !== undefined ? opts.angle + rand(-(opts.spread || 0), opts.spread || 0) : rand(TAU);
    const sp = rand(speedMin, speedMax);
    const life = rand(lifeMin, lifeMax);
    addParticle({
      x: x + rand(-1, 1), y: y + rand(-1, 1), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp + (opts.upBias || 0),
      life, maxLife: life, size: opts.size ? opts.size : (opts.sizeVar && Math.random() < 0.35 ? 2 : 1),
      color: colors[Math.floor(Math.random() * colors.length)], gravity: opts.gravity || 0, drag: opts.drag || 0,
      glow: !!opts.glow, shrink: opts.shrink !== false
    });
  }
}
function addRing(x, y, startR, endR, life, color, width, oval) {
  if (shockwaves.length > 24) shockwaves.shift();
  shockwaves.push({ x, y, startR, endR, life, maxLife: life, color, width: width || 1, oval: !!oval });
}
function addFloater(x, y, text, color, size) {
  if (floaters.length > 38) floaters.shift();
  floaters.push({ x, y, text, color: color || '#ffe08a', size: size || 1, life: 0.85, maxLife: 0.85, vy: -19, vx: rand(-3, 3) });
}
function cleanupWorldArrays() {
  enemies = enemies.filter(e => !e.dead);
  shots = shots.filter(s => !s.dead);
  enemyShots = enemyShots.filter(s => !s.dead);
  pickups = pickups.filter(p => !p.dead);
  rifts = rifts.filter(r => !r.dead);
  particles = particles.filter(p => !p.dead);
  floaters = floaters.filter(f => !f.dead);
  afterimages = afterimages.filter(a => !a.dead);
  shockwaves = shockwaves.filter(r => !r.dead);
}

function updateCosmetics(dt) {
  for (const p of particles) {
    p.life -= dt;
    if (p.life <= 0) { p.dead = true; continue; }
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy += p.gravity * dt;
    if (p.drag) { const f = Math.exp(-p.drag * dt); p.vx *= f; p.vy *= f; }
  }
  for (const f of floaters) {
    f.life -= dt; if (f.life <= 0) { f.dead = true; continue; }
    f.y += f.vy * dt; f.x += f.vx * dt; f.vy *= Math.exp(-1.5 * dt);
  }
  for (const a of afterimages) { a.life -= dt; if (a.life <= 0) a.dead = true; }
  for (const r of shockwaves) { r.life -= dt; if (r.life <= 0) r.dead = true; }
  particles = particles.filter(p => !p.dead);
  floaters = floaters.filter(f => !f.dead);
  afterimages = afterimages.filter(a => !a.dead);
  shockwaves = shockwaves.filter(r => !r.dead);
}

/* ---------- run lifecycle ---------- */
function getDayTotalScore() {
  return state.score + state.dawnBonus;
}
function beginRun() {
  AudioEngine.ensure();
  AudioEngine.sfx('start');
  state.night = 1; state.hp = 5; state.maxHp = 5; state.score = 0; state.displayScore = 0;
  state.kills = 0; state.pickups = 0; state.combo = 0; state.maxCombo = 0; state.comboTimer = 0;
  state.damageTaken = 0; state.boons = []; state.boonCounts = {}; state.stats = createStats();
  state.runTime = 0; state.worldTime = 0; state.bossSpawned = false; state.bossKilled = false; state.boss = null;
  state.dawnT = 0; state.dawnBonus = 0; state.finalScore = 0; state.rank = ''; state.rankTitle = ''; state.newRecord = false;
  state.nextId = 1; state.fireAcc = 0; state.shake = 0; state.hurtFlash = 0; state.boonChoices = [];
  state.damageLog = [];
  enemies = []; shots = []; enemyShots = []; pickups = []; rifts = []; particles = []; floaters = []; afterimages = []; shockwaves = [];
  resetPlayerForNight();
  startNight(1);
}
function resetPlayerForNight() {
  player.x = 240; player.y = 187; player.dir = 1; player.anim = 0; player.dashTimer = 0; player.dashCd = 0;
  player.dashDx = 1; player.dashDy = 0; player.iframe = 1.25; player.shootCd = 0; player.kx = 0; player.ky = 0;
  player.moving = false; player.afterTimer = 0; player.hurtBlink = false;
  player.lastDx = 1; player.lastDy = 0;
  state.orbitAngle = 0; state.orbitHitCd = 0; state.orbiterPositions = [];
}
function startNight(num) {
  state.night = num;
  const cfg = NIGHTS[num - 1];
  state.nightTotal = cfg.duration; state.timeLeft = cfg.duration;
  state.spawnTimer = 0.65; state.bossSpawned = false; state.bossKilled = false; state.boss = null;
  state.combo = 0; state.comboTimer = 0; state.shake = 0; state.hurtFlash = 0; state.fireAcc = 0;
  enemies = []; shots = []; enemyShots = []; pickups = []; rifts = []; particles = []; floaters = []; afterimages = []; shockwaves = [];
  resetPlayerForNight();
  state.mode = 'playing';
  AudioEngine.resumeMusic();
  AudioEngine.setMusic('night' + num);
  showBanner(cfg.en, cfg.cn + ' · ' + cfg.name, cfg.sub, false, 2.35);
  applyModeUI();
  // little ignition burst at the start of every night
  spawnBurst(FIRE_X, FIRE_Y - 10, 10, ['#ffd77b', '#ffad4f', '#fff1b0'], 12, 34, 0.4, 0.9, { angle: -Math.PI / 2, spread: 0.9, glow: true, gravity: -12 });
}
function hideOverlaysForRun() { /* handled by applyModeUI */ }

function rollBoons() {
  const pool = BOON_DEFS.filter(b => (state.boonCounts[b.id] || 0) < b.max && (b.id !== 'heal' || state.hp < state.maxHp));
  const picks = [];
  while (picks.length < 3 && pool.length > 0) {
    let total = 0;
    const weights = pool.map(b => {
      let w = 1;
      if (b.id === 'heal') w = state.hp <= 2 ? 1.2 : 0.65;
      if (b.id === 'vita' && state.hp <= 2) w = 1.25;
      if (b.id === 'dash' && state.stats.dashBurn > 0) w = 1.1;
      total += w; return w;
    });
    let roll = Math.random() * total, idx = 0;
    for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) { idx = i; break; } }
    picks.push(pool[idx].id);
    pool.splice(idx, 1);
  }
  return picks;
}
function applyBoon(id) {
  const def = BOON_BY_ID[id];
  if (!def) return false;
  state.boons.push(id);
  state.boonCounts[id] = (state.boonCounts[id] || 0) + 1;
  const s = state.stats;
  switch (id) {
    case 'rapid': s.fireInterval *= 0.78; break;
    case 'twin': s.shots = Math.min(3, s.shots + 1); break;
    case 'power': s.damage += 1; break;
    case 'pierce': s.pierce += 1; break;
    case 'reach': s.range *= 1.22; s.shotSpeed *= 1.15; break;
    case 'dash': s.dashBurn += 2; s.dashCd *= 0.78; break;
    case 'fleet': s.moveSpeed *= 1.13; break;
    case 'vita': state.maxHp += 1; state.hp = Math.min(state.maxHp, state.hp + 1); break;
    case 'orbit': s.orbiters = Math.min(2, s.orbiters + 1); break;
    case 'heal': state.hp = Math.min(state.maxHp, state.hp + 2); break;
    default: break;
  }
  return true;
}
function chooseBoon(id) {
  if (state.mode !== 'boon' || !state.boonChoices.includes(id)) return;
  AudioEngine.ensure();
  if (!applyBoon(id)) return;
  AudioEngine.sfx('boon');
  addFloater(240, 142, '+1 BOON', '#ffe08a', 1);
  state.boonChoices = [];
  state.night += 1;
  startNight(state.night);
}

function finishNight() {
  const finished = state.night;
  state.timeLeft = 0;
  // collect everything still glowing on the field
  for (const pk of pickups) {
    if (pk.dead) continue;
    state.score += pk.value; state.pickups++;
    spawnBurst(pk.x, pk.y, 3, ['#ffe38a', '#8df5dd', '#ffffff'], 15, 55, 0.25, 0.6, { glow: true, gravity: -15 });
    spawnBurst(pk.x, pk.y, 1, ['#ffe38a', '#fff4c4'], 10, 35, 0.5, 0.9, { glow: true });
  }
  pickups = [];
  for (const e of enemies) {
    if (e.dead) continue;
    const cols = ENEMY_DEFS[e.type].colors;
    spawnBurst(e.x, e.y, e.type === 'boss' ? 42 : 11, cols.concat('#ffe6a3', '#fff3d0'), 24, e.type === 'boss' ? 125 : 76, 0.35, 1.05, { glow: e.type === 'boss', gravity: -22, drag: 1.4 });
    e.dead = true;
  }
  enemies = []; enemyShots = []; shots = []; rifts = []; afterimages = [];
  state.shake = 0; state.hurtFlash = 0;
  if (finished < 3) {
    // the dying hearth soothes the fox: recover a little flame between nights
    if (state.hp < state.maxHp) state.hp = Math.min(state.maxHp, state.hp + 1);
    state.mode = 'boon';
    state.boonChoices = rollBoons();
    AudioEngine.setMusic('boon');
    AudioEngine.sfx('nightClear');
    hideBanner();
    applyModeUI();
  } else {
    beginDawn();
  }
}

function beginDawn() {
  state.mode = 'dawn';
  state.dawnT = 0;
  state.boss = null;
  enemyShots = []; shots = []; pickups = []; rifts = [];
  player.iframe = 0; player.hurtBlink = false; player.dashTimer = 0; player.kx = 0; player.ky = 0; player.moving = false;
  AudioEngine.setMusic('off');
  AudioEngine.sfx('victory');
  hideBanner();
  // golden release as the first sunrays break through
  spawnBurst(FIRE_X, FIRE_Y - 18, 32, ['#ffe89a', '#ffd178', '#fff5d1', '#ffbb63'], 30, 115, 0.8, 2.1, { glow: true, gravity: -24, drag: 0.9 });
  applyModeUI();
}

function computeVictory() {
  state.dawnBonus = 260 + state.hp * 45;
  state.finalScore = state.score + state.dawnBonus;
  state.score = state.finalScore;
  state.displayScore = state.score;
  const s = state.finalScore;
  let rank = 'C';
  if (s >= 4600) rank = 'S'; else if (s >= 3700) rank = 'A'; else if (s >= 2800) rank = 'B';
  state.rank = rank;
  state.rankTitle = RANKS[rank].title;
  state.rankLine = RANKS[rank].line;
  state.newRecord = state.finalScore > (records.bestScore || 0);
  recordRun(true);
  state.mode = 'victory';
  state.victoryT = 0;
  applyModeUI();
}

function enterVictory() {
  if (state.mode !== 'dawn') return;
  computeVictory();
}

function recordRun(won) {
  records.bestScore = Math.max(records.bestScore || 0, Math.floor(state.score));
  records.bestNight = Math.max(records.bestNight || 0, state.night);
  records.runs = (records.runs || 0) + 1;
  if (won) {
    records.wins = (records.wins || 0) + 1;
    const order = { '': 0, C: 1, B: 2, A: 3, S: 4 };
    if ((order[state.rank] || 0) > (order[records.bestRank] || 0)) records.bestRank = state.rank;
  }
  saveRecords();
}

function endRunDefeat() {
  if (state.mode !== 'playing') return;
  state.mode = 'gameover';
  state.hp = 0;
  state.gameoverT = 0;
  state.combo = 0;
  state.newRecord = state.score > (records.bestScore || 0);
  recordRun(false);
  enemies = []; shots = []; enemyShots = []; rifts = []; pickups = []; afterimages = [];
  // embers scatter one last time
  spawnBurst(FIRE_X, FIRE_Y - 8, 26, ['#ff9e62', '#e35f48', '#8a3c5d', '#48506c'], 14, 72, 0.5, 1.6, { gravity: 32, drag: 0.8 });
  spawnBurst(FIRE_X, FIRE_Y - 14, 12, ['#65718e', '#8291a8', '#3d4560'], 8, 25, 0.7, 1.7, { gravity: -18, drag: 0.5 });
  floaters = []; shockwaves = [];
  AudioEngine.setMusic('off');
  AudioEngine.sfx('gameover');
  hideBanner();
  applyModeUI();
}

function returnToTitle() {
  state.mode = 'title';
  state.boss = null; state.shake = 0; state.hurtFlash = 0; state.combo = 0; state.comboTimer = 0;
  enemies = []; shots = []; enemyShots = []; pickups = []; rifts = []; floaters = []; afterimages = []; shockwaves = [];
  input.keys.clear(); input.joyActive = false; input.joyX = 0; input.joyY = 0;
  resetJoystickUI();
  AudioEngine.resumeMusic();
  AudioEngine.setMusic('title');
  hideBanner();
  applyModeUI();
}

function pauseGame() {
  if (state.mode !== 'playing') return;
  state.mode = 'paused';
  input.keys.clear(); input.joyActive = false; input.joyX = 0; input.joyY = 0; resetJoystickUI();
  AudioEngine.pauseMusic();
  applyModeUI();
}
function resumeGame() {
  if (state.mode !== 'paused') return;
  state.mode = 'playing';
  AudioEngine.resumeMusic();
  applyModeUI();
}

/* ---------- player actions ---------- */
function getInputVector() {
  let ix = 0, iy = 0;
  const k = input.keys;
  if (k.has('KeyA') || k.has('ArrowLeft')) ix -= 1;
  if (k.has('KeyD') || k.has('ArrowRight')) ix += 1;
  if (k.has('KeyW') || k.has('ArrowUp')) iy -= 1;
  if (k.has('KeyS') || k.has('ArrowDown')) iy += 1;
  if (input.joyActive) { ix += input.joyX; iy += input.joyY; }
  const len = Math.hypot(ix, iy);
  if (len > 1) { ix /= len; iy /= len; }
  return { x: ix, y: iy, len: Math.min(1, len) };
}

function tryDash() {
  if (state.mode !== 'playing') return;
  const p = player;
  if (p.dashTimer > 0 || p.dashCd > 0) return;
  let d = getInputVector();
  let dx = d.x, dy = d.y;
  if (Math.hypot(dx, dy) < 0.18) {
    // with no direction held, dash follows the last way the fox was moving
    dx = p.lastDx; dy = p.lastDy;
    if (Math.hypot(dx, dy) < 0.01) { dx = p.dir; dy = 0; }
  }
  const len = Math.hypot(dx, dy) || 1;
  p.dashDx = dx / len; p.dashDy = dy / len;
  p.dashTimer = 0.155;
  p.dashCd = state.stats.dashCd;
  p.dashSerial++;
  p.iframe = Math.max(p.iframe, 0.32);
  p.shootCd = Math.min(p.shootCd, 0.06);
  p.afterTimer = 0;
  if (Math.abs(p.dashDx) > 0.12) p.dir = p.dashDx > 0 ? 1 : -1;
  AudioEngine.sfx('dash');
  state.shake = Math.max(state.shake, 1.15);
  spawnBurst(p.x - p.dashDx * 5, p.y - p.dashDy * 5 + 2, 7, ['#72f5dd', '#ffe08a', '#ffb85c', '#b3fff0'], 18, 68, 0.2, 0.48, { angle: Math.atan2(-p.dashDy, -p.dashDx), spread: 0.7, glow: true, drag: 2.2 });
}

function updatePlayer(dt) {
  const p = player, s = state.stats;
  p.iframe = Math.max(0, p.iframe - dt);
  p.dashCd = Math.max(0, p.dashCd - dt);
  p.shootCd = Math.max(p.shootCd - dt, -0.25);
  if (p.iframe <= 0) p.hurtBlink = false;
  const v = getInputVector();
  p.moving = v.len > 0.12;
  if (p.moving) { p.lastDx = v.x; p.lastDy = v.y; }
  if (!p.moving) { p.anim += dt * 2.4; }
  else {
    p.anim += dt * (p.dashTimer > 0 ? 21 : 10.5);
    if (Math.abs(v.x) > 0.15) p.dir = v.x > 0 ? 1 : -1;
  }
  if (p.dashTimer > 0) {
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    p.x += p.dashDx * 545 * dt;
    p.y += p.dashDy * 545 * dt;
    p.afterTimer -= dt;
    if (p.afterTimer <= 0) {
      p.afterTimer = 0.034;
      afterimages.push({ x: p.x, y: p.y, dir: p.dir, life: 0.23, maxLife: 0.23 });
    }
    if (s.dashBurn > 0) {
      for (const e of enemies) {
        if (e.dead || e.dashMark === p.dashSerial) continue;
        const dx = e.x - p.x, dy = e.y - p.y;
        if (dx * dx + dy * dy < Math.pow(e.r + 10, 2)) {
          e.dashMark = p.dashSerial;
          const len = Math.hypot(dx, dy) || 1;
          e.kx += dx / len * 80; e.ky += dy / len * 80;
          damageEnemy(e, s.dashBurn, { flash: 0.13 });
        }
      }
    }
  } else {
    p.x += (v.x * s.moveSpeed + p.kx) * dt;
    p.y += (v.y * s.moveSpeed + p.ky) * dt;
  }
  // knockback decays quickly
  const decay = Math.exp(-7.5 * dt);
  p.kx *= decay; p.ky *= decay;
  p.x = clamp(p.x, ARENA.left + 2, ARENA.right - 2);
  p.y = clamp(p.y, ARENA.top + 2, ARENA.bottom - 2);
  // the bonfire is solid: slide around it
  const fx = p.x - FIRE_X, fy = p.y - (FIRE_Y + 2), fd = Math.hypot(fx, fy) || 0.001, min = 21.5;
  if (fd < min) { p.x = FIRE_X + fx / fd * min; p.y = FIRE_Y + 2 + fy / fd * min; }
  p.x = clamp(p.x, ARENA.left + 2, ARENA.right - 2);
  p.y = clamp(p.y, ARENA.top + 2, ARENA.bottom - 2);
}

function updateOrbiters(dt) {
  const s = state.stats, p = player;
  state.orbitHitCd = Math.max(0, state.orbitHitCd - dt);
  state.orbiterPositions = [];
  if (s.orbiters <= 0) return;
  state.orbitAngle += dt * 2.75;
  for (let i = 0; i < s.orbiters; i++) {
    const a = state.orbitAngle + i * TAU / s.orbiters;
    state.orbiterPositions.push({ x: p.x + Math.cos(a) * 28, y: p.y - 1 + Math.sin(a) * 23, a });
  }
  if (state.orbitHitCd > 0) return;
  let best = null, bestD = Infinity;
  for (const e of enemies) {
    if (e.dead) continue;
    for (const o of state.orbiterPositions) {
      const d = Math.hypot(e.x - o.x, e.y - o.y);
      if (d < e.r + 5 && d < bestD) { best = e; bestD = d; }
    }
  }
  if (best) {
    state.orbitHitCd = 0.34;
    const len = Math.hypot(best.x - p.x, best.y - p.y) || 1;
    best.kx += (best.x - p.x) / len * 36; best.ky += (best.y - p.y) / len * 36;
    damageEnemy(best, 1, { flash: 0.1, orbit: true });
    spawnBurst(best.x, best.y, 4, ['#5ff3dc', '#d5fff8', '#fff0a7'], 18, 56, 0.18, 0.42, { glow: true });
  }
}

function updateRifts(dt) {
  for (const r of rifts) {
    if (r.dead) continue;
    r.timer -= dt;
    if (Math.random() < dt * (r.type === 'boss' ? 22 : 8)) {
      spawnBurst(r.x + rand(-r.r, r.r), r.y + rand(-r.r * 0.5, r.r * 0.5), 1, r.type === 'boss' ? ['#ff6fb4', '#9564e8', '#ffd0e5'] : ['#8d70e8', '#6d4cc4', '#70e8d6'], 6, 18, 0.25, 0.55, { glow: true, gravity: -14 });
    }
    if (r.timer <= 0) {
      r.dead = true;
      const e = makeEnemy(r.type, r.x, r.y);
      spawnBurst(r.x, r.y, r.type === 'boss' ? 34 : 10, r.type === 'boss' ? ENEMY_DEFS.boss.colors : ENEMY_DEFS[r.type].colors, 24, r.type === 'boss' ? 110 : 62, 0.25, 0.7, { glow: true, drag: 1.8 });
      if (r.type === 'boss') {
        state.shake = Math.max(state.shake, 7);
        addRing(r.x, r.y, 8, 92, 0.8, '#ff7dba', 2);
        AudioEngine.sfx('bossRoar');
        showBanner('THE NIGHTMARE AWAKENS', '夜魇苏醒', '避开暗影冲锋与魂火，撑到破晓', true, 2.5);
      }
    }
  }
  rifts = rifts.filter(r => !r.dead);
}

function makeEnemy(type, x, y) {
  const def = ENEMY_DEFS[type];
  const idx = state.night - 1;
  const nightCfg = NIGHTS[idx];
  const e = {
    id: state.nextId++, type, x, y, r: def.r, w: SPR[def.sprite].w, h: SPR[def.sprite].h,
    hp: def.hp[idx], maxHp: def.hp[idx], speed: rand(def.speed[0], def.speed[1]) * nightCfg.speedMul,
    hitFlash: 0, attackCd: 0, dead: false, kx: 0, ky: 0, anim: rand(TAU), phase: rand(TAU),
    fireTimer: rand(0.9, 2.0), dir: 1, burnFx: 0, flash: 0, castAnim: 0, dashMark: -1,
    volleyTimer: 1.6, chargeTimer: 5.0, chargeState: 'walk', chargeLeft: 0, dashTime: 0, aimDx: 0, aimDy: 0
  };
  if (type === 'boss') {
    state.boss = e;
    e.speed = def.speed[0];
    e.anim = 0; e.volleyTimer = 2.2; e.chargeTimer = 5.8;
    state.bossSpawned = true;
  }
  enemies.push(e);
  return e;
}

function enemyTypeForProgress(p) {
  const roll = Math.random();
  if (state.night === 1) {
    const wisp = p < 0.5 ? 0 : lerp(0.03, 0.14, invLerp(0.5, 1, p));
    const thorn = p < 0.22 ? 0 : lerp(0.08, 0.3, invLerp(0.22, 1, p));
    if (roll < wisp) return 'wisp';
    if (roll < wisp + thorn) return 'thorn';
    return 'shade';
  }
  if (state.night === 2) {
    const wisp = lerp(0.12, 0.3, p), thorn = lerp(0.22, 0.36, p);
    if (roll < wisp) return 'wisp';
    if (roll < wisp + thorn) return 'thorn';
    return 'shade';
  }
  const wisp = lerp(0.2, 0.36, p), thorn = lerp(0.3, 0.38, p);
  if (roll < wisp) return 'wisp';
  if (roll < wisp + thorn) return 'thorn';
  return 'shade';
}

function findRiftSpot() {
  for (let attempt = 0; attempt < 14; attempt++) {
    let x, y;
    const side = Math.floor(Math.random() * 4);
    if (side === 0) { x = rand(ARENA.left + 10, ARENA.right - 10); y = ARENA.top + 4; }
    else if (side === 1) { x = rand(ARENA.left + 10, ARENA.right - 10); y = ARENA.bottom - 3; }
    else if (side === 2) { x = ARENA.left + 3; y = rand(ARENA.top + 12, ARENA.bottom - 10); }
    else { x = ARENA.right - 3; y = rand(ARENA.top + 12, ARENA.bottom - 10); }
    if (Math.hypot(x - player.x, y - player.y) < 62) continue;
    if (Math.hypot(x - FIRE_X, y - FIRE_Y) < 34) continue;
    return { x, y };
  }
  return { x: rand(ARENA.left + 20, ARENA.right - 20), y: ARENA.top + 5 };
}

function spawnRift(type) {
  if (type === 'boss') {
    rifts.push({ x: BOSS_SPAWN.x, y: BOSS_SPAWN.y, type: 'boss', timer: 1.45, maxTimer: 1.45, r: 23, dead: false });
    return;
  }
  const pos = findRiftSpot();
  const t = 0.72;
  rifts.push({ x: pos.x, y: pos.y, type, timer: t, maxTimer: t, r: 8, dead: false });
}

function updateSpawner(dt) {
  const cfg = NIGHTS[state.night - 1];
  const elapsed = state.nightTotal - state.timeLeft;
  if (cfg.bossAt !== undefined && !state.bossSpawned && elapsed >= cfg.bossAt) {
    state.bossSpawned = true;
    spawnRift('boss');
    state.spawnTimer = Math.max(state.spawnTimer, 1.15);
    state.shake = Math.max(state.shake, 2.2);
    spawnBurst(BOSS_SPAWN.x, BOSS_SPAWN.y + 4, 18, ['#8d5cf0', '#ff6fb4', '#c6a6ff'], 22, 74, 0.4, 0.9, { glow: true, gravity: -12 });
  }
  state.spawnTimer -= dt;
  if (state.spawnTimer > 0) return;
  const p = clamp(elapsed / cfg.duration, 0, 1);
  const interval = lerp(cfg.spawn[0], cfg.spawn[1], easeOutQuad(p));
  state.spawnTimer = interval * rand(0.84, 1.18);
  const bossAlive = !!state.boss && !state.boss.dead;
  const cap = cfg.cap - (bossAlive ? 3 : 0);
  const live = enemies.reduce((n, e) => n + (e.dead ? 0 : 1), 0) + rifts.length;
  if (live < cap) spawnRift(enemyTypeForProgress(p));
  else state.spawnTimer = Math.min(state.spawnTimer, 0.18);
}

/* ---------- damage & drops ---------- */
function damageEnemy(e, amount, opts) {
  if (e.dead) return;
  opts = opts || {};
  e.hp -= amount;
  if (!opts.silent) {
    e.hitFlash = Math.max(e.hitFlash, opts.flash || 0.085);
    if (!opts.orbit) AudioEngine.sfx('hit');
  }
  if (e.hp <= 0) killEnemy(e, opts.source || 'fire');
}

function killEnemy(e) {
  if (e.dead) return;
  e.dead = true;
  const def = ENEMY_DEFS[e.type];
  state.kills++;
  state.combo++;
  state.comboTimer = 2.75;
  state.maxCombo = Math.max(state.maxCombo, state.combo);
  const mult = 1 + Math.min(20, state.combo - 1) * 0.05;
  const pts = Math.round(def.score * mult);
  state.score += pts;
  addFloater(e.x, e.y - (e.type === 'boss' ? 23 : 9), '+' + pts, e.type === 'boss' ? '#ffe8a3' : '#ffd77d', e.type === 'boss' ? 2 : 1);
  if (e.type === 'boss') {
    state.boss = null; state.bossKilled = true;
    state.shake = Math.max(state.shake, 12);
    addRing(e.x, e.y, 14, 170, 0.95, '#ffb7db', 3);
    addRing(e.x, e.y, 6, 110, 0.7, '#fff3c4', 2);
    spawnBurst(e.x, e.y, 68, def.colors.concat('#ffe6a3', '#ffffff', '#f7b9ff'), 30, 175, 0.45, 1.35, { glow: true, gravity: 18, drag: 0.8, sizeVar: true });
    spawnBurst(e.x, e.y, 24, ['#48327f', '#2d2154', '#7157b9'], 16, 78, 0.55, 1.25, { gravity: -20, drag: 0.7 });
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + 0.2;
      spawnPickup(e.x + Math.cos(a) * 10, e.y + Math.sin(a) * 8, 14, Math.cos(a) * 58, Math.sin(a) * 50);
    }
    addFloater(e.x, e.y - 40, 'NIGHTMARE DOWN', '#ffd9e8', 2);
    AudioEngine.sfx('bossDown');
    state.shake = Math.max(state.shake, 11);
    // a brief lull in the horde
    spawnTimerBump(1.3);
    return;
  }
  const cols = def.colors.concat(['#fff3d4', '#ffd378']);
  spawnBurst(e.x, e.y, 12, cols, 26, 92, 0.22, 0.62, { gravity: 32, drag: 1.3, sizeVar: true });
  spawnBurst(e.x, e.y, 4, [def.colors[1], '#261a47'], 6, 24, 0.4, 0.8, { gravity: -16, drag: 0.7, glow: true });
  addRing(e.x, e.y, 2, 18, 0.24, def.colors[0], 1);
  state.shake = Math.max(state.shake, 0.55);
  AudioEngine.sfx('kill');
  if (Math.random() < def.drop) spawnPickup(e.x, e.y, def.dropValue);
}
function spawnTimerBump(t) { state.spawnTimer = Math.max(state.spawnTimer, t); }

function hurtPlayer(source) {
  if (state.mode !== 'playing' || player.iframe > 0 || debugGod) return;
  const p = player;
  state.hp -= 1;
  state.damageTaken++;
  state.damageLog.push({ night: state.night, at: Math.round((state.nightTotal - state.timeLeft) * 10) / 10, source: source.type || 'orb', hp: state.hp, x: Math.round(p.x), y: Math.round(p.y) });
  state.combo = 0; state.comboTimer = 0;
  p.iframe = 1.5;
  p.hurtBlink = true;
  state.shake = Math.max(state.shake, 6.8);
  state.hurtFlash = 0.36;
  const dx = p.x - source.x, dy = p.y - source.y, len = Math.hypot(dx, dy) || 1;
  const force = source.type === 'boss' ? 215 : 160;
  p.kx += dx / len * force; p.ky += dy / len * force;
  spawnBurst(p.x, p.y, 13, ['#ffcf88', '#ff805f', '#ffe9bb', '#e3554e'], 26, 98, 0.25, 0.6, { gravity: 46, drag: 1.1 });
  addRing(p.x, p.y, 3, 27, 0.32, '#ffb38a', 2);
  addFloater(p.x, p.y - 16, '-1', '#ffad9e', 2);
  AudioEngine.sfx('hurt');
  if (state.hp <= 0) endRunDefeat();
}

function spawnPickup(x, y, value, vx, vy) {
  if (pickups.length > 80) return;
  const a = Math.random() * TAU, sp = rand(14, 48);
  pickups.push({
    x, y, vx: vx !== undefined ? vx : Math.cos(a) * sp, vy: vy !== undefined ? vy : Math.sin(a) * sp - 8,
    value: value || 8, age: 0, seed: rand(TAU), life: 0, dead: false
  });
}

function updatePickups(dt) {
  const p = player;
  const magnet = state.stats.magnet + (state.mode === 'dawn' ? 500 : 0);
  for (const pk of pickups) {
    if (pk.dead) continue;
    pk.age += dt;
    const dx = p.x - pk.x, dy = p.y - pk.y, d = Math.hypot(dx, dy) || 0.001;
    if (d < magnet) {
      const pull = lerp(90, 360, 1 - d / magnet);
      pk.vx += dx / d * pull * dt * 5.2;
      pk.vy += dy / d * pull * dt * 5.2;
      pk.vx *= Math.exp(-2.2 * dt); pk.vy *= Math.exp(-2.2 * dt);
    } else {
      pk.vx *= Math.exp(-3.2 * dt); pk.vy *= Math.exp(-3.2 * dt);
    }
    pk.x += pk.vx * dt; pk.y += pk.vy * dt;
    pk.x = clamp(pk.x, ARENA.left, ARENA.right); pk.y = clamp(pk.y, ARENA.top, ARENA.bottom);
    if (d < 10) {
      pk.dead = true;
      state.score += pk.value; state.pickups++;
      addFloater(pk.x, pk.y - 7, '+' + pk.value, '#9ff6df', 1);
      spawnBurst(pk.x, pk.y, 4, ['#7df5c1', '#ffe28a', '#fff7d6'], 16, 54, 0.18, 0.48, { glow: true, gravity: -20, drag: 1.4 });
      AudioEngine.sfx('pickup');
    }
  }
  pickups = pickups.filter(pk => !pk.dead);
}

/* ---------- projectile & enemy simulation ---------- */
function fireEnemyOrb(x, y, ang, speed, r, type, color) {
  enemyShots.push({ x, y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed, r, life: 4.6, type, color, dead: false, phase: rand(TAU) });
}
function updateEnemyShots(dt) {
  const p = player;
  for (const s of enemyShots) {
    if (s.dead) continue;
    s.life -= dt;
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.life <= 0 || s.x < ARENA.left - 12 || s.x > ARENA.right + 12 || s.y < ARENA.top - 12 || s.y > ARENA.bottom + 14) { s.dead = true; continue; }
    if (Math.random() < dt * 10) {
      addParticle({ x: s.x + rand(-1, 1), y: s.y + rand(-1, 1), vx: -s.vx * 0.08 + rand(-4, 4), vy: -s.vy * 0.08 + rand(-4, 4), life: 0.28, maxLife: 0.28, size: 1, color: s.type === 'bossOrb' ? '#ff7bb5' : '#a98af2', gravity: 0, drag: 0, glow: true, shrink: true });
    }
    if (p.iframe <= 0 && Math.hypot(s.x - p.x, s.y - p.y) < s.r + p.r - 0.5) {
      s.dead = true;
      addRing(s.x, s.y, 2, 16, 0.22, s.color, 1);
      spawnBurst(s.x, s.y, 8, [s.color, '#fff0c9', '#b28aff'], 18, 60, 0.2, 0.5, { glow: true, gravity: 20 });
      hurtPlayer(s);
      if (state.mode !== 'playing') return;
    }
  }
  enemyShots = enemyShots.filter(s => !s.dead);
}

function updateAutoFire() {
  const p = player, s = state.stats;
  if (p.shootCd > 0) return;
  const targets = enemies.filter(e => !e.dead && Math.hypot(e.x - p.x, e.y - p.y) <= s.range + e.r)
    .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
  if (targets.length === 0) { p.shootCd = 0; return; }
  const count = s.shots;
  for (let i = 0; i < count; i++) {
    const target = targets[Math.min(i, targets.length - 1)];
    let ang = Math.atan2(target.y - p.y, target.x - p.x);
    if (i >= targets.length) ang += (i % 2 === 1 ? -1 : 1) * 0.085 * Math.ceil(i / 2);
    const ox = p.x + Math.cos(ang) * 6, oy = p.y - 1 + Math.sin(ang) * 6;
    shots.push({
      x: ox, y: oy, vx: Math.cos(ang) * s.shotSpeed, vy: Math.sin(ang) * s.shotSpeed,
      life: s.range / s.shotSpeed + 0.12, damage: s.damage, pierce: s.pierce, hits: new Set(), dead: false, age: 0
    });
  }
  p.shootCd = s.fireInterval;
  p.dir = targets[0].x >= p.x ? 1 : -1;
  spawnBurst(p.x + Math.cos(Math.atan2(targets[0].y - p.y, targets[0].x - p.x)) * 7, p.y - 1 + Math.sin(Math.atan2(targets[0].y - p.y, targets[0].x - p.x)) * 7, 2, ['#ffe28a', '#ffb45d', '#fff4c4'], 8, 26, 0.12, 0.28, { glow: true, drag: 2 });
  AudioEngine.sfx('shoot');
}

function updateShots(dt) {
  for (const s of shots) {
    if (s.dead) continue;
    s.age += dt;
    s.life -= dt;
    const px = s.x, py = s.y;
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (s.life <= 0) { s.dead = true; continue; }
    for (const e of enemies) {
      if (e.dead || s.dead || s.hits.has(e.id)) continue;
      // segment check keeps fast bolts reliable even on slow machines
      const ex = e.x - px, ey = e.y - py, sx = s.x - px, sy = s.y - py;
      const segLen2 = sx * sx + sy * sy || 1;
      const t = clamp((ex * sx + ey * sy) / segLen2, 0, 1);
      const cx = px + sx * t, cy = py + sy * t;
      if (Math.hypot(e.x - cx, e.y - cy) > e.r + 2.3) continue;
      s.hits.add(e.id);
      e.kx += s.vx * 0.06; e.ky += s.vy * 0.06;
      damageEnemy(e, s.damage, { flash: 0.095 });
      spawnBurst(cx, cy, 4, ['#ffe9a3', '#ffbe61', '#ff934c', '#fff7d8'], 18, 68, 0.15, 0.4, { glow: true, gravity: 24, drag: 2.1 });
      if (s.pierce > 0) { s.pierce--; } else { s.dead = true; break; }
    }
  }
  shots = shots.filter(s => !s.dead);
}

function updateEnemies(dt) {
  const p = player;
  for (const e of enemies) {
    if (e.dead) continue;
    e.anim += dt;
    e.hitFlash = Math.max(0, e.hitFlash - dt);
    e.attackCd = Math.max(0, e.attackCd - dt);
    e.castAnim = Math.max(0, e.castAnim - dt);
    e.burnFx = Math.max(0, e.burnFx - dt);
    const dx = p.x - e.x, dy = p.y - e.y;
    const dist = Math.hypot(dx, dy) || 0.001;
    const ux = dx / dist, uy = dy / dist;
    if (Math.abs(dx) > 2) e.dir = dx > 0 ? 1 : -1;
    if (e.type === 'shade') {
      const sp = e.speed * (1 + 0.1 * Math.sin(e.anim * 2.1 + e.phase));
      e.x += ux * sp * dt + Math.cos(e.anim * 1.3 + e.phase) * 7 * dt;
      e.y += uy * sp * dt + Math.sin(e.anim * 1.1 + e.phase) * 7 * dt;
    } else if (e.type === 'thorn') {
      const zig = Math.sin(e.anim * 4.1 + e.phase);
      e.x += (ux * e.speed - uy * zig * e.speed * 0.52) * dt;
      e.y += (uy * e.speed + ux * zig * e.speed * 0.52) * dt;
    } else if (e.type === 'wisp') {
      e.fireTimer -= dt;
      let mx = 0, my = 0;
      const want = 88;
      if (dist > want + 9) { mx = ux * e.speed; my = uy * e.speed; }
      else if (dist < want - 18) { mx = -ux * e.speed * 0.72; my = -uy * e.speed * 0.72; }
      else { mx = -uy * e.speed * 0.46; my = ux * e.speed * 0.46; }
      e.x += mx * dt; e.y += my * dt;
      if (e.fireTimer <= 0 && dist < 190) {
        e.fireTimer = rand(2.35, 3.15);
        e.castAnim = 0.28;
        const aim = Math.atan2(p.y - e.y, p.x - e.x);
        fireEnemyOrb(e.x + Math.cos(aim) * 5, e.y + Math.sin(aim) * 5 - 1, aim, 64, 3.9, 'orb', '#ff70b6');
        AudioEngine.sfx('enemyShoot');
        addRing(e.x, e.y, 1, 11, 0.22, '#ff8fc5', 1);
      }
    } else if (e.type === 'boss') {
      updateBoss(e, dt, dx, dy, dist, ux, uy);
    }
    // knockback
    e.x += e.kx * dt; e.y += e.ky * dt;
    const kd = Math.exp(-6.5 * dt); e.kx *= kd; e.ky *= kd;
    // the hearth's flames scorch lesser shadows
    if (e.type !== 'boss') {
      const fd = Math.hypot(e.x - FIRE_X, e.y - (FIRE_Y + 1));
      if (fd < 27) {
        damageEnemy(e, 1.7 * dt, { silent: true, source: 'fire' });
        if (e.dead) continue;
        if (Math.random() < dt * 7) {
          addParticle({ x: e.x + rand(-3, 3), y: e.y + rand(-3, 2), vx: rand(-6, 6), vy: rand(-24, -10), life: rand(0.25, 0.55), maxLife: 0.55, size: 1, color: choice(['#ffcf72', '#ff964b', '#ffe9a3']), gravity: -12, drag: 0.7, glow: true, shrink: true });
        }
      }
    }
    // keep everyone from walking straight through the bonfire
    const fx = e.x - FIRE_X, fy = e.y - (FIRE_Y + 1), fdist = Math.hypot(fx, fy) || 0.001;
    const minFire = e.r + (e.type === 'boss' ? 11 : 11);
    if (fdist < minFire) { e.x = FIRE_X + fx / fdist * minFire; e.y = FIRE_Y + 1 + fy / fdist * minFire; }
    // arena bounds
    e.x = clamp(e.x, ARENA.left + e.r * 0.35, ARENA.right - e.r * 0.35);
    e.y = clamp(e.y, ARENA.top + e.r * 0.35, ARENA.bottom - e.r * 0.3);
    // touch damage
    if (p.iframe <= 0 && e.attackCd <= 0) {
      const pd = Math.hypot(p.x - e.x, p.y - e.y);
      if (pd < e.r + p.r - 0.8) {
        hurtPlayer(e);
        e.attackCd = 0.7;
        if (e.type !== 'boss') {
          const pl = Math.hypot(p.x - e.x, p.y - e.y) || 1;
          e.kx -= (p.x - e.x) / pl * 95; e.ky -= (p.y - e.y) / pl * 95;
        }
        if (state.mode !== 'playing') return;
      }
    }
  }
  // soft separation so the horde flows around itself
  for (let i = 0; i < enemies.length; i++) {
    const a = enemies[i];
    if (a.dead) continue;
    for (let j = i + 1; j < enemies.length; j++) {
      const b = enemies[j];
      if (b.dead) continue;
      let dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 0.01;
      const minD = a.r + b.r - 1.2;
      if (d >= minD) continue;
      dx /= d; dy /= d;
      const overlap = minD - d;
      if (a.type === 'boss' && b.type !== 'boss') { b.x += dx * overlap; b.y += dy * overlap; }
      else if (b.type === 'boss' && a.type !== 'boss') { a.x -= dx * overlap; a.y -= dy * overlap; }
      else { a.x -= dx * overlap * 0.5; a.y -= dy * overlap * 0.5; b.x += dx * overlap * 0.5; b.y += dy * overlap * 0.5; }
    }
  }
  // anything that died from burn/contact falls away quietly
  for (const e of enemies) {
    if (e.dead) continue;
    e.x = clamp(e.x, ARENA.left + e.r * 0.3, ARENA.right - e.r * 0.3);
    e.y = clamp(e.y, ARENA.top + e.r * 0.3, ARENA.bottom - e.r * 0.25);
  }
}

function updateBoss(e, dt, dx, dy, dist, ux, uy) {
  const p = player;
  if (e.chargeState === 'tele') {
    e.chargeLeft -= dt;
    // crackle around the gathering darkness
    if (Math.random() < dt * 26) {
      const a = rand(TAU), r = e.r + rand(2, 10);
      addParticle({ x: e.x + Math.cos(a) * r, y: e.y + Math.sin(a) * r, vx: -Math.cos(a) * 28, vy: -Math.sin(a) * 28, life: 0.26, maxLife: 0.26, size: 1, color: choice(['#ff7bb5', '#ffc1e2', '#a380ff']), gravity: 0, drag: 0, glow: true, shrink: true });
    }
    if (e.chargeLeft <= 0) {
      e.chargeState = 'dash';
      e.dashTime = 0.5;
      e.chargeTimer = 6.4;
      // aim at the fox's current position as the charge launches
      const ang = Math.atan2(p.y - e.y, p.x - e.x);
      e.aimDx = Math.cos(ang); e.aimDy = Math.sin(ang);
      AudioEngine.sfx('dash');
      addRing(e.x, e.y, 8, 34, 0.3, '#ff85b8', 2);
    }
    return;
  }
  if (e.chargeState === 'dash') {
    e.dashTime -= dt;
    e.x += e.aimDx * 176 * dt; e.y += e.aimDy * 176 * dt;
    if (Math.random() < dt * 38) {
      addParticle({ x: e.x + rand(-9, 9), y: e.y + rand(-4, 12), vx: -e.aimDx * rand(8, 26) + rand(-8, 8), vy: -e.aimDy * rand(8, 26) + rand(-8, 8), life: rand(0.25, 0.55), maxLife: 0.55, size: Math.random() < 0.35 ? 2 : 1, color: choice(['#805ee0', '#ff6ba9', '#3e297a', '#c6a5ff']), gravity: 0, drag: 1.2, glow: true, shrink: true });
    }
    if (e.dashTime <= 0) {
      e.chargeState = 'walk';
      addRing(e.x, e.y, 6, 28, 0.25, '#8f6ae0', 1);
    }
    return;
  }
  if (e.chargeLeft > 0) {
    e.chargeLeft -= dt;
    if (e.chargeLeft <= 0) {
      e.chargeState = 'dash';
      e.dashTime = 0.5;
    }
    return;
  }
  e.x += ux * e.speed * dt;
  e.y += uy * e.speed * dt;
  e.volleyTimer -= dt;
  e.chargeTimer -= dt;
  if (e.volleyTimer <= 0) {
    e.volleyTimer = 2.65;
    e.castAnim = 0.36;
    const base = Math.atan2(dy, dx);
    for (let i = -2; i <= 2; i++) {
      const a = base + i * 0.22;
      fireEnemyOrb(e.x + Math.cos(a) * 12, e.y + Math.sin(a) * 11 - 2, a, 66, 4.4, 'bossOrb', '#ff629f');
    }
    AudioEngine.sfx('bossShoot');
    addRing(e.x, e.y, 10, 30, 0.3, '#ff6aa9', 1);
    spawnBurst(e.x, e.y + 4, 8, ['#ff70ae', '#a17bff', '#ffd4e9'], 18, 60, 0.22, 0.5, { glow: true, gravity: 0, drag: 1.5 });
  }
  if (e.chargeTimer <= 0 && e.chargeState === 'walk') {
    e.chargeState = 'tele';
    e.chargeLeft = 0.82;
    state.shake = Math.max(state.shake, 2.2);
    AudioEngine.sfx('bossRoar');
  }
}

function updateAmbientEmbers(dt) {
  const power = clamp(state.hp / state.maxHp, 0, 1);
  state.fireAcc += dt * (3.2 + 8.5 * power);
  while (state.fireAcc >= 1) {
    state.fireAcc -= 1;
    const life = rand(0.55, 1.35);
    addParticle({
      x: FIRE_X + rand(-5, 5), y: FIRE_Y - rand(5, 18), vx: rand(-5, 5), vy: -rand(14, 35),
      life, maxLife: life, size: Math.random() < 0.22 ? 2 : 1, color: choice(['#ffd56d', '#ffab4d', '#ff8543', '#ffe9a3']),
      gravity: -7, drag: 0.8, glow: true, shrink: true
    });
  }
}

/* ---------- fixed update ---------- */
function updatePlaying(dt) {
  const p = player;
  state.worldTime += dt;
  state.runTime += dt;
  state.timeLeft = Math.max(0, state.timeLeft - dt);
  state.shake *= Math.pow(0.002, dt);
  if (state.shake < 0.05) state.shake = 0;
  state.hurtFlash = Math.max(0, state.hurtFlash - dt);
  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) { state.comboTimer = 0; state.combo = 0; }
  }
  if (state.bannerTimer > 0) {
    state.bannerTimer -= dt;
    if (state.bannerTimer <= 0) hideBanner();
  }
  state.displayScore += (state.score - state.displayScore) * Math.min(1, dt * 12);
  if (Math.abs(state.score - state.displayScore) < 0.4) state.displayScore = state.score;

  updatePlayer(dt);
  if (state.mode !== 'playing') { cleanupWorldArrays(); return; }
  updateOrbiters(dt);
  updateRifts(dt);
  updateSpawner(dt);
  updateEnemies(dt);
  if (state.mode !== 'playing') { cleanupWorldArrays(); return; }
  updateAutoFire();
  updateShots(dt);
  updateEnemyShots(dt);
  if (state.mode !== 'playing') { cleanupWorldArrays(); return; }
  updatePickups(dt);
  updateAmbientEmbers(dt);
  updateCosmetics(dt);
  cleanupWorldArrays();
  if (state.timeLeft <= 0) finishNight();
}

function updateDawn(dt) {
  state.worldTime += dt;
  state.dawnT += dt;
  state.shake *= Math.pow(0.002, dt);
  if (state.shake < 0.05) state.shake = 0;
  state.hurtFlash = Math.max(0, state.hurtFlash - dt);
  // the fox pads gently over to sit beside the hearth
  const settle = 1 - Math.exp(-dt * 3.4);
  player.x += (204 - player.x) * settle;
  player.y += (181 - player.y) * settle;
  player.dir = 1;
  player.moving = false;
  player.anim += dt * 1.8;
  player.iframe = 0; player.dashTimer = 0;
  if (state.displayScore < state.score) {
    state.displayScore += (state.score - state.displayScore) * Math.min(1, dt * 6);
    if (Math.abs(state.score - state.displayScore) < 0.5) state.displayScore = state.score;
  }
  // golden motes and drifting petals
  state.fireAcc += dt * 16;
  while (state.fireAcc >= 1) {
    state.fireAcc -= 1;
    const life = rand(0.9, 2.1);
    addParticle({
      x: rand(60, 420), y: rand(60, 245), vx: rand(-12, 12), vy: rand(-32, -12), life, maxLife: life,
      size: Math.random() < 0.3 ? 2 : 1, color: choice(['#ffe9a3', '#ffd27e', '#fff6d4', '#ffc27b', '#ffb1a0']),
      gravity: -5, drag: 0.35, glow: true, shrink: true
    });
  }
  updateCosmetics(dt);
  if (state.dawnT >= 2.75) enterVictory();
}

function updateMenu(dt) {
  state.worldTime += dt;
  if (state.mode === 'victory') state.victoryT += dt;
}
