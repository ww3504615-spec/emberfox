/* ============================================================
 *  BOON ICONS — 16×16 pixel emblems, drawn at 4× in the cards
 * ============================================================ */
const ICON_PAL = {
  m: '#ffe38a', M: '#fff8d6', O: '#ff9a45', R: '#e45736', T: '#4de2cb', t: '#188e96',
  D: '#0f6975', G: '#89f0a6', g: '#2b9a6e', p: '#c9a8ff', P: '#7655d8', B: '#7cc4ff', W: '#ffffff',
  S: '#ffacd1', s: '#cc5d9e', Y: '#bde8dc'
};
const ICON_ART = {
  // 连珠 — fast streaking embers
  rapid: [
    '................',
    '..m.............',
    '.mMm............',
    '.mMOm...m.......',
    '..mMOm.mMm......',
    '...mMOmmMOm.....',
    '....mMOmmMOm....',
    '.....mOOmmMOm...',
    '......mOOmmMOm..',
    '.......mOOmmOm..',
    '........mOOmmO..',
    '.........mOOOm..',
    '..........mOm...',
    '...........m....',
    '................',
    '................'
  ],
  // 双生火星 — two flame orbs
  twin: [
    '................',
    '...mm....mm.....',
    '..mMMm..mMMm....',
    '.mMMMOMmMMMOOm..',
    '.mMMOOMmMMOOm...',
    'mMMOOOMmMOOOm...',
    'mMOOOOmmmOOOOOm.',
    '.mOOOOmmmOOOOm..',
    '..mOOOmmmOOOm...',
    '...mOOmmmOOm....',
    '....mOmmmOm.....',
    '.....m...m......',
    '..m....m....m...',
    '...m..mMm..m....',
    '....m..m..m.....',
    '................'
  ],
  // 烈烬 — a big burning core
  power: [
    '.......mm.......',
    '......mMMm......',
    '.....mMOOMm.....',
    '....mMOOOOMm....',
    '...mMOOmmOOMm...',
    '..mMOOmMMmOOMm..',
    '..mMOMMMMMOOMm..',
    '.mMOOMMMMMMOOMm.',
    '.mMOOMMMMmMOOMm.',
    '.mMOOmmMMmmOOm..',
    '..mMOOmmmmOOm...',
    '...mMOOOOOOm....',
    '....mOOOOOm.....',
    '.....mOOm.......',
    '......mm........',
    '................'
  ],
  // 穿林 — a bolt through the green ring
  pierce: [
    '.......m........',
    '......mMm.......',
    '.....mMMOm......',
    '..TTTmMMMOOm....',
    '.TTmm..mMOOOm...',
    '.T.mMMMMMOOOOm..',
    '.TmMMOOOOOOOOOm.',
    '.T.mMMMMMOOOOm..',
    '.TTmm..mMOOOm...',
    '..TTTmMMMOOm....',
    '.....mMMOm......',
    '......mMm.......',
    '.......m........',
    '................',
    '................',
    '................'
  ],
  // 远照 — far-reaching radiance
  reach: [
    '.......m........',
    '....m..m..m.....',
    '.....m.m.m......',
    '..m...mMm...m...',
    '...m.mMMMm.m....',
    '....mMMOMMm.....',
    '.mmMMOOOOOMMmm..',
    '...mMMOOOMMm....',
    '....mMMOMMm.....',
    '...m.mMMMm.m....',
    '..m...mMm...m...',
    '.....m.m.m......',
    '....m..m..m.....',
    '.......m........',
    '................',
    '................'
  ],
  // 焰尾 — a teal-and-gold dash comet
  dash: [
    '................',
    '..TT............',
    '...TTT......m...',
    '....TTTT...mMm..',
    '.....tTTT.mMMOm.',
    '......tTTTmMOOm.',
    '.......tTTmOOOm.',
    '........ttmOOOO.',
    '.........tOOOO..',
    '........ttmOOOO.',
    '.......tTTmOOOm.',
    '......tTTTmMOOm.',
    '.....tTTT.mMMOm.',
    '....TTTT...mMm..',
    '...TT.......m...',
    '..TT............'
  ],
  // 疾风 — a fleet wing
  fleet: [
    '........TT......',
    '......TTTTT.....',
    '....TTTTTTTTT...',
    '...TTTTTTTTTTT..',
    '..TTTTTTTTTTTTT.',
    '..TYTTTTTTTTTTT.',
    '..tTTTTTTTTTTT..',
    '...tTTTTTTTTT...',
    '....tTTTTTTT....',
    '.....tTTtTT.....',
    '....tTT..tT.....',
    '...tTT....t.....',
    '..tT............',
    '..t.............',
    '................',
    '................'
  ],
  // 不灭薪火 — a heart fed by a little flame
  vita: [
    '.......m........',
    '......mMm.......',
    '.......O........',
    '...RR..O...RR...',
    '..RmmOROOROmRR..',
    '.RmMMmOOOOmOOR..',
    '.RomOOOOOOOOOR..',
    '.ROOOOOOOOOOOR..',
    '..ROOOOOOOOOR...',
    '...ROOOOOOOR....',
    '....ROOOOOR.....',
    '.....ROOOR......',
    '......ROR.......',
    '.......R........',
    '................',
    '................'
  ],
  // 流萤 — an ember surrounded by firefly orbit rings
  orbit: [
    '................',
    '......m..m......',
    '.....mMmmMm.....',
    '....mm....mm....',
    '...m..TTT..m....',
    '..m..TTTTT..m...',
    '.m..TTtWtTT..m..',
    '.m..TTtWtTT..m..',
    '..m..TTTTT..m...',
    '...m..TTT..m....',
    '....mm....mm....',
    '.....mMmmMm.....',
    '......m..m......',
    '................',
    '................',
    '................'
  ],
  // 回燃 — a warm new seed
  heal: [
    '................',
    '.........GG.....',
    '.......GGGGG....',
    '.....GGGGGGgg...',
    '....GGGMMMGGgg..',
    '...GGGMmOmMGGg..',
    '..GGGMmOOOmMGg..',
    '..GGGmOOOOOmGg..',
    '..GGGMmOOOmMGg..',
    '...GGGMmOmMGGg..',
    '....GGGMMMGGgg..',
    '.....GGGGGGgg...',
    '.......GGGgg....',
    '.........gg.....',
    '................',
    '................'
  ]
};
const ICON_SPR = {};
for (const key of Object.keys(ICON_ART)) ICON_SPR[key] = makeSpriteFromRows(ICON_ART[key], ICON_PAL);

function drawBoonIcon(canvas, id) {
  const spr = ICON_SPR[id];
  if (!spr) return;
  canvas.width = 16;
  canvas.height = 16;
  const g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, 16, 16);
  g.drawImage(spr.canvas, 0, 0);
}
