/* ============================================================
 *  UI — DOM overlays, typed input, touch controls, scaling
 * ============================================================ */
const $ = sel => document.querySelector(sel);
const ui = {
  stage: $('#stage'), canvas: $('#game'),
  title: $('#screen-title'), boon: $('#screen-boon'), pause: $('#screen-pause'),
  over: $('#screen-over'), victory: $('#screen-victory'),
  hud: $('#hud'), banner: $('#banner'), bannerKicker: $('#banner-kicker'), bannerTitle: $('#banner-title'), bannerSub: $('#banner-sub'),
  btnPause: $('#btn-pause'), btnMute: $('#btn-mute'), soundOn: $('#svg-sound-on'), soundOff: $('#svg-sound-off'),
  btnFullscreen: $('#btn-fullscreen'), fsEnter: $('#svg-fs-enter'), fsExit: $('#svg-fs-exit'),
  btnControls: $('#btn-controls'), controlsScreen: $('#screen-controls'), controlsPanel: $('#controls-panel'),
  btnControlsReset: $('#btn-controls-reset'), btnControlsDone: $('#btn-controls-done'), btnControlsPause: $('#btn-controls-pause'),
  btnStart: $('#btn-start'), bestLine: $('#best-line'),
  hudNight: $('#hud-night'), hudNightName: $('#hud-night-name'), hudTimer: $('#hud-timer'), hudProgress: $('#hud-progress'),
  hudScore: $('#hud-score'), hudCombo: $('#hud-combo'), pips: $('#pips'), dashHud: $('#dash-hud'), dashFill: $('#dash-fill'), dashState: $('#dash-state'),
  bossBar: $('#boss-bar'), bossFill: $('#boss-fill'),
  boonKicker: $('#boon-kicker'), boonCards: $('#boon-cards'),
  overLine: $('#over-line'), overNight: $('#over-night'), overScore: $('#over-score'), overKills: $('#over-kills'), overBest: $('#over-best'),
  victoryModal: $('#victory-modal'), rankLetter: $('#rank-letter'), rankTitle: $('#rank-title'), victoryLine: $('#victory-line'),
  victoryKills: $('#victory-kills'), victoryPickups: $('#victory-pickups'), victoryCombo: $('#victory-combo'), victoryHp: $('#victory-hp'),
  victoryScore: $('#victory-score'), victoryRecord: $('#victory-record'),
  btnResume: $('#btn-resume'), btnPauseRestart: $('#btn-pause-restart'), btnPauseHome: $('#btn-pause-home'),
  btnRetry: $('#btn-retry'), btnHome: $('#btn-home'), btnAgain: $('#btn-again'), btnVictoryHome: $('#btn-victory-home'),
  touchUI: $('#touch-ui'), joyZone: $('#joystick-zone'), joyBase: $('#joystick-base'), joyKnob: $('#joystick-knob'), btnDashTouch: $('#btn-dash-touch')
};
let lastPipCount = -1;
let bannerToken = 0;
let bannerShowing = false;
let touchEnabled = false;
try {
  const coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  const hasTouch = ('ontouchstart' in window) && navigator.maxTouchPoints > 0;
  const hasFinePointer = !!(window.matchMedia && window.matchMedia('(any-pointer: fine)').matches);
  // Phones/tablets are coarse-only; hybrid laptops keep their mouse-first desktop layout until touched.
  touchEnabled = coarse || (hasTouch && !hasFinePointer);
} catch (e) { touchEnabled = false; }
let joyPointerId = null;
let controlsOpen = false;
let controlDrag = null;

/* A hidden probe lets us read notch / gesture-bar safe areas in real CSS pixels. */
const safeProbe = document.createElement('div');
safeProbe.id = 'safe-area-probe';
safeProbe.setAttribute('aria-hidden', 'true');
safeProbe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
  'padding-top:env(safe-area-inset-top,0px);padding-right:env(safe-area-inset-right,0px);padding-bottom:env(safe-area-inset-bottom,0px);padding-left:env(safe-area-inset-left,0px);';
document.body.appendChild(safeProbe);

const view = {
  scale: 1, zoom: 1, stageW: 960, stageH: 540, wide: false, fullscreen: false, canvasLeft: 0, canvasTop: 0,
  env: { top: 0, right: 0, bottom: 0, left: 0 }, controls: { joy: null, dash: null }
};
const fullscreenSupported = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);

function isFullscreen() {
  return !!(document.fullscreenElement || document.webkitFullscreenElement);
}

function readSafeInsets() {
  try {
    const cs = getComputedStyle(safeProbe);
    return {
      top: parseFloat(cs.paddingTop) || 0, right: parseFloat(cs.paddingRight) || 0,
      bottom: parseFloat(cs.paddingBottom) || 0, left: parseFloat(cs.paddingLeft) || 0
    };
  } catch (e) { return { top: 0, right: 0, bottom: 0, left: 0 }; }
}

function fitStage() {
  const vw = window.innerWidth || 960, vh = window.innerHeight || 540;
  const aspect = vw / Math.max(1, vh);
  const fs = isFullscreen();
  // On phones (and real fullscreen on wide monitors) the stage fills the whole viewport.
  // On screens wider than 16:9 the canvas zooms gently to cover the extra width; for
  // very wide 21:9+ panels the zoom is capped and the forest-toned backdrop takes over.
  const wide = (touchEnabled || fs) && vw > vh && aspect > (960 / 540) + 0.0015;
  const scale = wide ? vh / 540 : Math.min(vw / 960, vh / 540);
  const stageW = wide ? vw / scale : 960;
  const zoom = wide ? Math.min(stageW / 960, 1.25) : 1;
  const canvasW = 960 * zoom, canvasH = 540 * zoom;
  const canvasLeft = (stageW - canvasW) / 2, canvasTop = (540 - canvasH) / 2;
  ui.stage.style.width = stageW + 'px';
  ui.stage.style.height = '540px';
  ui.stage.style.transform = 'scale(' + scale + ')';
  ui.stage.classList.toggle('bleed', wide);
  ui.stage.style.setProperty('--title-zoom', String(zoom));
  // Keep the control hints comfortably inside the screen after the title layer zooms.
  const footBottom = Math.max(27, 270 - (270 - (20 / scale)) / zoom);
  ui.stage.style.setProperty('--title-foot-bottom', footBottom.toFixed(2) + 'px');
  ui.canvas.style.width = canvasW + 'px';
  ui.canvas.style.height = canvasH + 'px';
  ui.canvas.style.left = canvasLeft + 'px';
  ui.canvas.style.top = canvasTop + 'px';
  // safe-area insets are physical px, so convert to stage design px for DOM offsets
  const env = readSafeInsets();
  ui.stage.style.setProperty('--safe-t', (env.top / scale) + 'px');
  ui.stage.style.setProperty('--safe-r', (env.right / scale) + 'px');
  ui.stage.style.setProperty('--safe-b', (env.bottom / scale) + 'px');
  ui.stage.style.setProperty('--safe-l', (env.left / scale) + 'px');
  // On tall phones the gently zoomed canvas crops a few logical pixels at top and bottom;
  // keep the whole playable clearing inside the visible area.
  const bounds = (wide && zoom > 1.002) ? ARENA_WIDE : ARENA_DESKTOP;
  ARENA.left = bounds.left; ARENA.right = bounds.right; ARENA.top = bounds.top; ARENA.bottom = bounds.bottom;
  view.scale = scale; view.zoom = zoom; view.stageW = stageW; view.stageH = 540; view.wide = wide;
  view.fullscreen = fs; view.canvasLeft = canvasLeft; view.canvasTop = canvasTop;
  view.env = env;
  applyControlLayout();
}
window.addEventListener('resize', fitStage);
if (window.visualViewport) window.visualViewport.addEventListener('resize', fitStage);
window.addEventListener('orientationchange', () => setTimeout(fitStage, 120));
document.addEventListener('fullscreenchange', () => { updateFullscreenUI(); fitStage(); });
document.addEventListener('webkitfullscreenchange', () => { updateFullscreenUI(); fitStage(); });

/* ---------- fullscreen ---------- */
function updateFullscreenUI() {
  const active = isFullscreen();
  if (!ui.btnFullscreen) return;
  ui.btnFullscreen.setAttribute('aria-pressed', active ? 'true' : 'false');
  ui.btnFullscreen.setAttribute('aria-label', active ? '退出全屏' : '进入全屏');
  ui.btnFullscreen.title = active ? '退出全屏 (F)' : '进入全屏 (F)';
  ui.fsEnter.classList.toggle('hidden', active);
  ui.fsExit.classList.toggle('hidden', !active);
  if (!fullscreenSupported) ui.btnFullscreen.classList.add('hidden');
}
async function enterFullscreen() {
  if (isFullscreen()) return true;
  const el = document.documentElement;
  const fn = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!fn) return false;
  try {
    const result = fn.call(el, { navigationUI: 'hide' });
    if (result && typeof result.then === 'function') await result;
  } catch (err) {
    try {
      const result = fn.call(el);
      if (result && typeof result.then === 'function') await result;
    } catch (err2) { return false; }
  }
  return isFullscreen();
}
async function exitFullscreen() {
  const fn = document.exitFullscreen || document.webkitExitFullscreen;
  if (!fn) return;
  try {
    const result = fn.call(document);
    if (result && typeof result.then === 'function') await result;
  } catch (err) { /* no-op */ }
}
function toggleFullscreen() {
  if (isFullscreen()) exitFullscreen();
  else enterFullscreen();
}
function maybeAutoFullscreen() {
  // Called directly inside a tap/click handler, so mobile browsers accept the request.
  if (!touchEnabled || isFullscreen() || !fullscreenSupported) return;
  enterFullscreen();
}

/* ---------- custom touch layout (draggable joystick & dash) ---------- */
const CONTROL_LAYOUT_KEY = 'emberfox_controls_v1';
const DEFAULT_CONTROL_LAYOUT = { joy: { x: 0.13, y: 0.77 }, dash: { x: 0.87, y: 0.77 } };

function copyControlLayout(layout) {
  return { joy: { x: layout.joy.x, y: layout.joy.y }, dash: { x: layout.dash.x, y: layout.dash.y } };
}
function sanitizeControlLayout(raw) {
  if (!raw || typeof raw !== 'object') return copyControlLayout(DEFAULT_CONTROL_LAYOUT);
  const out = copyControlLayout(DEFAULT_CONTROL_LAYOUT);
  for (const kind of ['joy', 'dash']) {
    const src = raw[kind];
    if (!src || typeof src !== 'object') continue;
    const x = Number(src.x), y = Number(src.y);
    if (Number.isFinite(x) && Number.isFinite(y)) {
      out[kind] = { x: Math.round(clamp(x, 0, 1) * 10000) / 10000, y: Math.round(clamp(y, 0, 1) * 10000) / 10000 };
    }
  }
  return out;
}
function loadControlLayout() {
  try {
    const raw = safeGetStorage(CONTROL_LAYOUT_KEY);
    return raw ? sanitizeControlLayout(JSON.parse(raw)) : copyControlLayout(DEFAULT_CONTROL_LAYOUT);
  } catch (e) { return copyControlLayout(DEFAULT_CONTROL_LAYOUT); }
}
let controlLayout = loadControlLayout();
function saveControlLayout() {
  safeSetStorage(CONTROL_LAYOUT_KEY, JSON.stringify(controlLayout));
}

function getPlacementInfo() {
  const sr = ui.stage.getBoundingClientRect();
  const vw = window.innerWidth || 960, vh = window.innerHeight || 540;
  const env = view.env || { top: 0, right: 0, bottom: 0, left: 0 };
  const left = Math.max(env.left, sr.left), right = Math.min(vw - env.right, sr.right);
  const top = Math.max(env.top, sr.top), bottom = Math.min(vh - env.bottom, sr.bottom);
  return { sr, vw, vh, env, left, top, right, bottom, width: Math.max(1, right - left), height: Math.max(1, bottom - top) };
}

/* Convert a normalized thumb-friendly position to physical px, keeping the whole control on-screen. */
function clampControlPosition(kind, nx, ny, avoidPanel) {
  const info = getPlacementInfo();
  const half = (kind === 'joy' ? 69 : 56) * view.scale;
  const pad = 6;
  let minX = info.left + half + pad, maxX = info.right - half - pad;
  let minY = info.top + half + pad, maxY = info.bottom - half - pad;
  if (avoidPanel && ui.controlsPanel) {
    const pr = ui.controlsPanel.getBoundingClientRect();
    if (pr.height > 0) minY = Math.max(minY, pr.bottom + half + 10);
  }
  if (minX > maxX) minX = maxX = (info.left + info.right) / 2;
  if (minY > maxY) minY = maxY = Math.max(info.top + half + pad, info.bottom - half - pad);
  let cx = info.left + clamp(nx, 0, 1) * info.width;
  let cy = info.top + clamp(ny, 0, 1) * info.height;
  cx = clamp(cx, minX, maxX);
  cy = clamp(cy, minY, maxY);
  return { cx, cy, nx: clamp((cx - info.left) / info.width, 0, 1), ny: clamp((cy - info.top) / info.height, 0, 1), info };
}

function applyControlLayout() {
  if (!ui.stage || !ui.joyBase || !ui.btnDashTouch || !view.scale) return;
  for (const kind of ['joy', 'dash']) {
    const desired = controlLayout[kind];
    const pos = clampControlPosition(kind, desired.x, desired.y, false);
    const info = pos.info, scale = view.scale;
    const xDesign = (pos.cx - info.sr.left) / scale;
    const yDesign = (pos.cy - info.sr.top) / scale;
    if (kind === 'joy') {
      ui.stage.style.setProperty('--joy-left', (xDesign - 69).toFixed(2) + 'px');
      ui.stage.style.setProperty('--joy-top', (yDesign - 69).toFixed(2) + 'px');
    } else {
      ui.stage.style.setProperty('--dash-left', (xDesign - 56).toFixed(2) + 'px');
      ui.stage.style.setProperty('--dash-top', (yDesign - 56).toFixed(2) + 'px');
    }
    view.controls[kind] = { cx: pos.cx, cy: pos.cy, nx: pos.nx, ny: pos.ny };
  }
}

function cancelControlDrag() {
  if (!controlDrag) return;
  const el = controlDrag.element;
  try { if (el && el.releasePointerCapture && controlDrag.pointerId !== undefined) el.releasePointerCapture(controlDrag.pointerId); } catch (e) { /* no-op */ }
  if (el) el.classList.remove('dragging');
  controlDrag = null;
}
function startControlDrag(kind, e) {
  if (!controlsOpen || controlDrag) return;
  e.preventDefault();
  e.stopPropagation();
  const el = kind === 'joy' ? ui.joyBase : ui.btnDashTouch;
  controlDrag = { kind, pointerId: e.pointerId, element: el };
  try { el.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
  el.classList.add('dragging');
  AudioEngine.ensure();
  moveControlDrag(e);
}
function moveControlDrag(e) {
  if (!controlDrag || e.pointerId !== controlDrag.pointerId) return;
  e.preventDefault();
  const info = getPlacementInfo();
  const nx = (e.clientX - info.left) / info.width;
  const ny = (e.clientY - info.top) / info.height;
  const snapped = clampControlPosition(controlDrag.kind, nx, ny, true);
  controlLayout[controlDrag.kind] = {
    x: Math.round(snapped.nx * 10000) / 10000,
    y: Math.round(snapped.ny * 10000) / 10000
  };
  applyControlLayout();
}
function endControlDrag(e) {
  if (!controlDrag || e.pointerId !== controlDrag.pointerId) return;
  const el = controlDrag.element, pid = controlDrag.pointerId;
  try { if (el && el.releasePointerCapture) el.releasePointerCapture(pid); } catch (err) { /* no-op */ }
  el.classList.remove('dragging');
  controlDrag = null;
  saveControlLayout();
  if (AudioEngine.ready && AudioEngine.ctx && AudioEngine.ctx.state === 'running') AudioEngine.sfx('click');
}
window.addEventListener('pointermove', e => { if (controlDrag && e.pointerId === controlDrag.pointerId) moveControlDrag(e); }, { passive: false });
window.addEventListener('pointerup', endControlDrag);
window.addEventListener('pointercancel', endControlDrag);

function openControls() {
  if (controlsOpen || !(state.mode === 'title' || state.mode === 'paused')) return;
  controlsOpen = true;
  controlDrag = null;
  resetJoystickUI();
  applyModeUI();
  applyControlLayout();
}
function closeControls() {
  if (!controlsOpen) return;
  cancelControlDrag();
  controlsOpen = false;
  saveControlLayout();
  applyModeUI();
  applyControlLayout();
}
function resetControlLayout() {
  cancelControlDrag();
  controlLayout = copyControlLayout(DEFAULT_CONTROL_LAYOUT);
  saveControlLayout();
  applyControlLayout();
  if (AudioEngine.ready && AudioEngine.ctx && AudioEngine.ctx.state === 'running') AudioEngine.sfx('click');
}

/* ---------- mute ---------- */
function updateMuteUI() {
  const muted = !!AudioEngine.muted;
  ui.btnMute.setAttribute('aria-pressed', muted ? 'true' : 'false');
  ui.btnMute.setAttribute('aria-label', muted ? '开启声音' : '静音');
  ui.btnMute.title = muted ? '开启声音 (M)' : '静音 (M)';
  ui.soundOn.classList.toggle('hidden', muted);
  ui.soundOff.classList.toggle('hidden', !muted);
}
function toggleMute() {
  AudioEngine.ensure();
  AudioEngine.setMuted(!AudioEngine.muted);
  safeSetStorage(MUTE_KEY, AudioEngine.muted ? '1' : '0');
  updateMuteUI();
  if (!AudioEngine.muted) AudioEngine.sfx('click');
}

/* ---------- banner ---------- */
function showBanner(kicker, title, sub, isBoss, duration) {
  state.bannerTimer = duration || 2.4;
  bannerToken++;
  bannerShowing = true;
  ui.bannerKicker.textContent = kicker;
  ui.bannerTitle.textContent = title;
  ui.bannerSub.textContent = sub;
  ui.banner.className = 'banner' + (isBoss ? ' boss' : '');
  // force the entrance animation to replay
  void ui.banner.offsetWidth;
  ui.banner.classList.remove('hidden');
}
function hideBanner() {
  if (!bannerShowing) return;
  bannerShowing = false;
  bannerToken++;
  const token = bannerToken;
  ui.banner.classList.add('out');
  setTimeout(() => {
    if (token === bannerToken && !bannerShowing) {
      ui.banner.classList.add('hidden');
      ui.banner.classList.remove('out');
    }
  }, 460);
}

/* ---------- title ---------- */
function refreshTitleRecords() {
  const r = records;
  if (!r.bestScore) {
    ui.bestLine.innerHTML = '最佳守夜记录 · 尚未启程';
    return;
  }
  let extra = '';
  if (r.wins > 0) extra = '已迎来黎明 ' + r.wins + ' 次';
  else if (r.bestNight > 0) extra = '曾抵达' + NIGHTS[clamp(r.bestNight, 1, 3) - 1].cn;
  const rank = r.bestRank ? ' · 最高评级 ' + r.bestRank : '';
  ui.bestLine.innerHTML = '最佳守夜 <b>' + formatScore(r.bestScore) + '</b> 荧火' + (extra ? '<span class="best-sep">·</span>' + extra : '') + rank;
}

/* ---------- HUD ---------- */
function renderPips() {
  const n = Math.max(1, state.maxHp);
  if (lastPipCount !== n) {
    lastPipCount = n;
    ui.pips.innerHTML = '';
    for (let i = 0; i < n; i++) {
      const el = document.createElement('span');
      el.className = 'pip';
      ui.pips.appendChild(el);
    }
  }
  const children = ui.pips.children;
  for (let i = 0; i < children.length; i++) {
    children[i].classList.toggle('empty', i >= state.hp);
    children[i].classList.toggle('low', i < state.hp && state.hp <= 2);
  }
  ui.pips.setAttribute('aria-label', '剩余灵火 ' + state.hp + ' / ' + state.maxHp);
}
function updateHudDOM() {
  const cfg = NIGHTS[state.night - 1] || NIGHTS[0];
  ui.hudNight.textContent = cfg.cn;
  ui.hudNightName.textContent = cfg.name;
  ui.hudTimer.textContent = formatTime(state.timeLeft);
  ui.hudTimer.classList.toggle('final-minute', state.night === 3 && state.timeLeft <= 10);
  const progress = clamp(1 - state.timeLeft / state.nightTotal, 0, 1);
  ui.hudProgress.style.width = (progress * 100).toFixed(1) + '%';
  ui.hudScore.textContent = padNumber(Math.round(state.displayScore), 6);
  if (state.combo >= 2) {
    const mult = (1 + Math.min(20, state.combo - 1) * 0.05).toFixed(2);
    ui.hudCombo.textContent = '连击 ×' + state.combo + ' · ' + mult + 'x';
    ui.hudCombo.classList.add('on');
  } else {
    ui.hudCombo.textContent = '';
    ui.hudCombo.classList.remove('on');
  }
  const cdMax = state.stats.dashCd || 0.95;
  const ready = clamp(1 - player.dashCd / cdMax, 0, 1);
  ui.dashFill.style.width = (ready * 100).toFixed(0) + '%';
  const cooling = player.dashCd > 0.02;
  ui.dashHud.classList.toggle('cooling', cooling);
  ui.dashState.textContent = cooling ? '蓄力' : '就绪';
  ui.btnDashTouch.classList.toggle('cooling', cooling && !controlsOpen);
  // boss bar
  const boss = enemies.find(e => e.type === 'boss' && !e.dead);
  if (boss && (state.mode === 'playing' || state.mode === 'paused')) {
    ui.bossBar.classList.remove('hidden');
    ui.bossFill.style.width = clamp(boss.hp / boss.maxHp, 0, 1) * 100 + '%';
  } else {
    ui.bossBar.classList.add('hidden');
  }
}

/* ---------- screens ---------- */
function renderBoonScreen() {
  const finished = state.night;
  const cn = ['', '一', '二', '三'][finished] || String(finished);
  ui.boonKicker.textContent = '第 ' + cn + ' 夜 · 已 渡 过';
  ui.boonCards.innerHTML = '';
  state.boonChoices.forEach((id, i) => {
    const def = BOON_BY_ID[id];
    const stacks = state.boonCounts[id] || 0;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'boon-card';
    btn.dataset.id = id;
    btn.style.setProperty('--accent', def.accent);
    btn.style.animationDelay = (i * 0.07) + 's';
    btn.setAttribute('aria-label', (i + 1) + '：' + def.name + '，' + def.desc);
    const iconWrap = document.createElement('span');
    iconWrap.className = 'boon-icon-wrap';
    const cv = document.createElement('canvas');
    cv.width = 16; cv.height = 16;
    cv.setAttribute('aria-hidden', 'true');
    drawBoonIcon(cv, id);
    iconWrap.appendChild(cv);
    const key = document.createElement('span');
    key.className = 'boon-key'; key.textContent = String(i + 1);
    const tag = document.createElement('span');
    tag.className = 'boon-tag'; tag.textContent = def.tag;
    const name = document.createElement('span');
    name.className = 'boon-name'; name.textContent = def.name;
    const desc = document.createElement('span');
    desc.className = 'boon-desc'; desc.textContent = def.desc;
    btn.append(key, iconWrap, tag, name, desc);
    btn.addEventListener('click', () => {
      btn.blur();
      chooseBoon(id);
    });
    ui.boonCards.appendChild(btn);
  });
}
function fillGameOverScreen() {
  const lines = {
    1: '夜还很深，但小狐已经记住了火的温度。',
    2: '黎明只差一步之遥，再试一次吧。',
    3: '晨光就在不远处，这次先把灵火守得更旺些。'
  };
  ui.overLine.textContent = lines[state.night] || lines[1];
  ui.overNight.textContent = NIGHTS[state.night - 1].cn;
  ui.overScore.textContent = formatScore(state.score);
  ui.overKills.textContent = String(state.kills);
  ui.overBest.innerHTML = state.newRecord
    ? '<b>新纪录！</b> 这是小狐走过的最远的夜。'
    : '最佳守夜纪录 <b>' + formatScore(records.bestScore) + '</b> 荧火';
}
function fillVictoryScreen() {
  ui.victoryModal.dataset.rank = state.rank;
  ui.rankLetter.textContent = state.rank;
  ui.rankTitle.textContent = state.rankTitle;
  ui.victoryLine.textContent = state.rankLine;
  ui.victoryKills.textContent = String(state.kills);
  ui.victoryPickups.textContent = String(state.pickups);
  ui.victoryCombo.textContent = '×' + state.maxCombo;
  ui.victoryHp.textContent = state.hp + ' / ' + state.maxHp;
  ui.victoryScore.textContent = formatScore(state.finalScore);
  ui.victoryRecord.classList.toggle('hidden', !state.newRecord);
}

function applyModeUI() {
  const m = state.mode;
  document.body.dataset.mode = m;
  const editor = controlsOpen;
  const inRunHud = m === 'playing' || m === 'paused' || m === 'boon';
  ui.title.classList.toggle('hidden', m !== 'title' || editor);
  ui.boon.classList.toggle('hidden', m !== 'boon');
  ui.pause.classList.toggle('hidden', m !== 'paused' || editor);
  ui.controlsScreen.classList.toggle('hidden', !editor);
  ui.over.classList.toggle('hidden', m !== 'gameover');
  ui.victory.classList.toggle('hidden', m !== 'victory');
  ui.hud.classList.toggle('hidden', !inRunHud || editor);
  ui.btnPause.classList.toggle('hidden', m !== 'playing' || editor);
  ui.btnPause.setAttribute('aria-label', '暂停游戏');
  ui.btnControls.classList.toggle('hidden', !(touchEnabled && !editor && (m === 'title' || m === 'paused')));
  const showTouch = touchEnabled && ((m === 'playing' && !editor) || editor);
  ui.touchUI.classList.toggle('hidden', !showTouch);
  ui.touchUI.classList.toggle('editing', editor);
  ui.stage.classList.toggle('touch-mode', touchEnabled);
  ui.stage.classList.toggle('controls-open', editor);
  if (!showTouch) resetJoystickUI();
  updateMuteUI();
  updateFullscreenUI();
  if (m === 'title') refreshTitleRecords();
  if (m === 'boon') renderBoonScreen();
  if (m === 'gameover') fillGameOverScreen();
  if (m === 'victory') fillVictoryScreen();
  renderPips();
  updateHudDOM();
}

/* ---------- touch controls ---------- */
function resetJoystickUI() {
  input.joyActive = false; input.joyX = 0; input.joyY = 0;
  joyPointerId = null;
  if (ui.joyKnob) ui.joyKnob.style.transform = 'translate(0px, 0px)';
  if (ui.joyZone) ui.joyZone.classList.remove('active');
  if (ui.joyBase) ui.joyBase.classList.remove('active');
}
function updateJoystickFromEvent(e) {
  const br = ui.joyBase.getBoundingClientRect();
  const cx = br.left + br.width / 2, cy = br.top + br.height / 2;
  const radius = br.width * 0.42;
  let dx = (e.clientX - cx) / radius, dy = (e.clientY - cy) / radius;
  const len = Math.hypot(dx, dy);
  if (len > 1) { dx /= len; dy /= len; }
  const active = len > 0.14;
  input.joyActive = active;
  input.joyX = active ? dx : 0;
  input.joyY = active ? dy : 0;
  ui.joyKnob.style.transform = 'translate(' + (dx * 39).toFixed(1) + 'px,' + (dy * 39).toFixed(1) + 'px)';
}
ui.joyBase.addEventListener('pointerdown', e => {
  if (controlsOpen) { startControlDrag('joy', e); return; }
  if (state.mode !== 'playing') return;
  e.preventDefault();
  AudioEngine.ensure();
  joyPointerId = e.pointerId;
  try { ui.joyBase.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
  ui.joyZone.classList.add('active');
  ui.joyBase.classList.add('active');
  updateJoystickFromEvent(e);
});
ui.joyBase.addEventListener('pointermove', e => {
  if (controlsOpen) return;
  if (e.pointerId !== joyPointerId) return;
  e.preventDefault();
  updateJoystickFromEvent(e);
});
const endJoystick = e => {
  if (e.pointerId !== joyPointerId) return;
  try { ui.joyBase.releasePointerCapture(e.pointerId); } catch (err) { /* no-op */ }
  resetJoystickUI();
};
ui.joyBase.addEventListener('pointerup', endJoystick);
ui.joyBase.addEventListener('pointercancel', endJoystick);
ui.joyBase.addEventListener('lostpointercapture', () => { if (joyPointerId !== null) resetJoystickUI(); });
ui.btnDashTouch.addEventListener('pointerdown', e => {
  if (controlsOpen) { startControlDrag('dash', e); return; }
  if (state.mode !== 'playing') return;
  e.preventDefault();
  e.stopPropagation();
  AudioEngine.ensure();
  tryDash();
});
ui.stage.addEventListener('pointerdown', e => {
  if (e.pointerType === 'touch' && !touchEnabled) {
    touchEnabled = true;
    ui.stage.classList.add('touch-mode');
    fitStage();
    if (state.mode === 'playing') applyModeUI();
  }
}, true);

/* ---------- keyboard ---------- */
const DASH_KEYS = ['Space', 'ShiftLeft', 'ShiftRight'];
const MOVE_KEYS = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
function onKeyDown(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const code = e.code;
  const mode = state.mode;
  // Let the victory screen's optional support link keep native keyboard activation.
  if (e.target instanceof HTMLAnchorElement && (code === 'Enter' || code === 'NumpadEnter' || code === 'Space')) return;
  if (code === 'Space' || code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' || code === 'ArrowRight') e.preventDefault();
  if (code === 'KeyM') {
    if (!e.repeat) toggleMute();
    return;
  }
  if (code === 'KeyF' && !e.repeat) {
    e.preventDefault();
    toggleFullscreen();
    return;
  }
  if (controlsOpen) {
    if (e.repeat) return;
    if (code === 'Escape' || code === 'Enter' || code === 'Space') { e.preventDefault(); closeControls(); }
    else if (code === 'KeyR') resetControlLayout();
    return;
  }
  if (mode === 'title') {
    if ((code === 'Enter' || code === 'NumpadEnter' || code === 'Space') && !e.repeat) { AudioEngine.ensure(); beginRun(); }
    return;
  }
  if (mode === 'playing') {
    if (e.repeat) {
      if (MOVE_KEYS.includes(code)) input.keys.add(code);
      return;
    }
    if (code === 'KeyP' || code === 'Escape') { pauseGame(); return; }
    if (DASH_KEYS.includes(code)) { tryDash(); return; }
    if (MOVE_KEYS.includes(code)) { AudioEngine.ensure(); input.keys.add(code); }
    return;
  }
  if (mode === 'paused') {
    if (e.repeat) return;
    if (code === 'KeyP' || code === 'Escape' || code === 'Enter' || code === 'Space') { resumeGame(); }
    else if (code === 'KeyR') { beginRun(); }
    return;
  }
  if (mode === 'boon') {
    if (e.repeat) return;
    const map = { Digit1: 0, Numpad1: 0, Digit2: 1, Numpad2: 1, Digit3: 2, Numpad3: 2 };
    if (map[code] !== undefined) {
      const id = state.boonChoices[map[code]];
      if (id) chooseBoon(id);
    }
    return;
  }
  if (mode === 'gameover' || mode === 'victory') {
    if (e.repeat) return;
    if (code === 'KeyR' || code === 'Enter' || code === 'NumpadEnter' || (mode === 'victory' && code === 'Space')) { AudioEngine.ensure(); beginRun(); }
    else if (code === 'Escape') { returnToTitle(); }
    return;
  }
  if (mode === 'dawn') {
    if (code === 'Enter' && !e.repeat) { /* skip cinematic after a beat */ state.dawnT = Math.max(state.dawnT, 2.75); }
  }
}
function onKeyUp(e) {
  input.keys.delete(e.code);
}
window.addEventListener('keydown', onKeyDown);
window.addEventListener('keyup', onKeyUp);
window.addEventListener('blur', () => {
  input.keys.clear();
  resetJoystickUI();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state.mode === 'playing') pauseGame();
});

/* ---------- clickable buttons ---------- */
ui.btnStart.addEventListener('click', () => { ui.btnStart.blur(); AudioEngine.ensure(); maybeAutoFullscreen(); beginRun(); });
ui.btnRetry.addEventListener('click', () => { ui.btnRetry.blur(); AudioEngine.ensure(); maybeAutoFullscreen(); beginRun(); });
ui.btnAgain.addEventListener('click', () => { ui.btnAgain.blur(); AudioEngine.ensure(); maybeAutoFullscreen(); beginRun(); });
ui.btnResume.addEventListener('click', () => { ui.btnResume.blur(); AudioEngine.ensure(); AudioEngine.sfx('click'); resumeGame(); });
ui.btnPauseRestart.addEventListener('click', () => { ui.btnPauseRestart.blur(); maybeAutoFullscreen(); beginRun(); });
ui.btnPauseHome.addEventListener('click', () => { ui.btnPauseHome.blur(); AudioEngine.sfx('click'); returnToTitle(); });
ui.btnHome.addEventListener('click', () => { ui.btnHome.blur(); AudioEngine.sfx('click'); returnToTitle(); });
ui.btnVictoryHome.addEventListener('click', () => { ui.btnVictoryHome.blur(); AudioEngine.sfx('click'); returnToTitle(); });
ui.btnPause.addEventListener('click', () => { ui.btnPause.blur(); AudioEngine.sfx('click'); pauseGame(); });
ui.btnMute.addEventListener('click', () => { ui.btnMute.blur(); toggleMute(); });
ui.btnFullscreen.addEventListener('click', () => { ui.btnFullscreen.blur(); AudioEngine.ensure(); toggleFullscreen(); });
ui.btnControls.addEventListener('click', () => { ui.btnControls.blur(); AudioEngine.ensure(); AudioEngine.sfx('click'); openControls(); });
ui.btnControlsPause.addEventListener('click', () => { ui.btnControlsPause.blur(); AudioEngine.ensure(); AudioEngine.sfx('click'); openControls(); });
ui.btnControlsDone.addEventListener('click', () => { ui.btnControlsDone.blur(); AudioEngine.sfx('click'); closeControls(); });
ui.btnControlsReset.addEventListener('click', () => { ui.btnControlsReset.blur(); resetControlLayout(); });
ui.stage.addEventListener('contextmenu', e => e.preventDefault());
