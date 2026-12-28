/* ============================================================
 *  MAIN — boot, frame loop, and a small QA hook
 * ============================================================ */
let lastFrame = 0;
let debugGod = false;

function advanceWorldForTest(dt) {
  const mode = state.mode;
  if (mode === 'playing') updatePlaying(dt);
  else if (mode === 'dawn') updateDawn(dt);
  else if (mode === 'boon' || mode === 'gameover') {
    state.worldTime += dt;
    if (mode === 'gameover') {
      state.shake *= Math.pow(0.002, dt);
      if (state.shake < 0.05) state.shake = 0;
      state.hurtFlash = Math.max(0, state.hurtFlash - dt);
    }
    updateCosmetics(dt);
  } else if (mode === 'victory') {
    state.worldTime += dt; state.victoryT += dt;
  } else if (mode === 'title') {
    state.worldTime += dt;
  }
}

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
  lastFrame = now;
  advanceWorldForTest(dt);
  AudioEngine.update();
  updateHudDOM();
  render();
  requestAnimationFrame(frame);
}

function boot() {
  ctx = ui.canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  arenaBg = buildArenaBackground();
  vignette = buildVignette();
  titleBg = buildTitleBackground();
  titleVignette = buildTitleVignette();
  fitStage();
  AudioEngine.setMusic('title');
  updateMuteUI();
  applyModeUI();
  lastFrame = performance.now();
  requestAnimationFrame(frame);
}

/* A deliberately small debug surface used by the automated play-test. */
window.EmberfoxDebug = {
  version: '1.2.0',
  layout: () => Object.assign({}, view, { fullscreen: isFullscreen(), arena: Object.assign({}, ARENA), innerW: window.innerWidth, innerH: window.innerHeight }),
  controls: () => ({ open: controlsOpen, layout: copyControlLayout(controlLayout), defaults: copyControlLayout(DEFAULT_CONTROL_LAYOUT), view: view.controls }),
  state: () => ({
    mode: state.mode, night: state.night, timeLeft: state.timeLeft, hp: state.hp, maxHp: state.maxHp,
    score: state.score, kills: state.kills, pickups: state.pickups, combo: state.combo, maxCombo: state.maxCombo,
    boons: state.boons.slice(), volley: state.stats.shots, fireInterval: state.stats.fireInterval,
    damage: state.stats.damage, dashBurn: state.stats.dashBurn, dashCd: state.stats.dashCd,
    orbiters: state.stats.orbiters, range: state.stats.range, moveSpeed: state.stats.moveSpeed,
    enemies: enemies.filter(e => !e.dead).map(e => ({ id: e.id, type: e.type, x: e.x, y: e.y, r: e.r, hp: e.hp, maxHp: e.maxHp, chargeState: e.chargeState, aimDx: e.aimDx, aimDy: e.aimDy })),
    hazards: enemyShots.filter(s => !s.dead).map(s => ({ x: s.x, y: s.y, vx: s.vx, vy: s.vy, r: s.r, type: s.type })),
    shots: shots.length, enemyShots: enemyShots.length, pickupsOnGround: pickups.length, rifts: rifts.length,
    player: { x: player.x, y: player.y, dashCd: player.dashCd, dashTimer: player.dashTimer, iframe: player.iframe, dir: player.dir },
    rank: state.rank, finalScore: state.finalScore, boonChoices: state.boonChoices.slice(),
    bossSpawned: state.bossSpawned, bossKilled: state.bossKilled, records: Object.assign({}, records),
    audio: AudioEngine.ready ? AudioEngine.ctx.state : 'uninitialised', music: AudioEngine.mode,
    damageLog: state.damageLog.slice(-30)
  }),
  step: (seconds, dt) => {
    dt = dt || 1 / 60;
    let left = Math.max(0, seconds);
    let guard = 0;
    while (left > 0.00001 && guard++ < 100000) {
      const m = state.mode;
      if (!(m === 'playing' || m === 'dawn' || m === 'boon' || m === 'gameover' || m === 'victory' || m === 'title')) break;
      const d = Math.min(dt, left);
      advanceWorldForTest(d);
      left -= d;
      if (m === 'playing' && state.mode !== 'playing') break;
      if (m === 'dawn' && state.mode === 'victory') break;
    }
    return window.EmberfoxDebug.state();
  },
  setGod: v => { debugGod = !!v; },
  setTimeLeft: sec => { state.timeLeft = Math.max(0, sec); },
  spawnEnemy: (type, x, y) => { const e = makeEnemy(type, x === undefined ? player.x + 90 : x, y === undefined ? player.y : y); return e.id; },
  summonRift: (type) => { spawnRift(type || 'shade'); },
  clearEnemies: () => { enemies = []; enemyShots = []; state.boss = null; },
  clearProjectiles: () => { enemyShots = []; shots = []; },
  hurtPlayer: (amount) => {
    if (state.mode !== 'playing') return false;
    const n = amount || 1;
    for (let i = 0; i < n; i++) { player.iframe = 0; hurtPlayer({ x: player.x + 8, y: player.y, type: 'shade' }); if (state.mode !== 'playing') break; }
    return state.mode;
  },
  collectBoon: id => chooseBoon(id),
  dismissBanner: () => { state.bannerTimer = 0; hideBanner(); },
  forceFinishNight: () => { if (state.mode === 'playing') finishNight(); },
  maxOutTestBoons: () => {
    // QA only: quickly verify stacked upgrades still behave
    ['rapid', 'twin', 'pierce', 'orbit', 'dash', 'vita'].forEach(id => { if ((state.boonCounts[id] || 0) < BOON_BY_ID[id].max) applyBoon(id); });
    return true;
  }
};

boot();
