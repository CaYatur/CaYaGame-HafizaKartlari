/* Hafıza Kartları: kampanya bölümleri, günlük bulmaca ve serbest oyun ayarları. */
(function (g) {
  'use strict';
  var HK = g.HK = g.HK || {};
  var R = HK.rng || (typeof require === 'function' ? require('./rng.js') : null);

  /*
   * Her seviye: rows × cols ızgara, setSize (2 çift, 3 üçlü), timer (sn), specials, mekanikler, preview (ms, başta kartlar görünür).
   * Bölüm teması kart yüzlerinin ikon setidir; "mix" her seviyede başka tema seçer.
   */
  var CHAPTERS = [
    { id: 'c1', theme: 'space', accent: '#60a5fa', levels: [
      { rows: 2, cols: 3, preview: 1600 },
      { rows: 2, cols: 4, preview: 1300 },
      { rows: 3, cols: 4 },
      { rows: 4, cols: 4 },
      { rows: 4, cols: 5 },
      { rows: 4, cols: 6 },
    ] },
    { id: 'c2', theme: 'nature', accent: '#34d399', levels: [
      { rows: 3, cols: 4, timer: 45 },
      { rows: 4, cols: 4, timer: 70, specials: { time: 1 } },
      { rows: 4, cols: 5, timer: 85, specials: { time: 1 } },
      { rows: 4, cols: 5, timer: 75, specials: { freeze: 1 } },
      { rows: 5, cols: 6, timer: 140, specials: { time: 1, freeze: 1 } },
      { rows: 6, cols: 6, timer: 180, specials: { time: 1, freeze: 1 } },
    ] },
    { id: 'c3', theme: 'sea', accent: '#22d3ee', levels: [
      { rows: 3, cols: 4, shuffleEvery: 3 },
      { rows: 4, cols: 4, shiftOnMismatch: true },
      { rows: 4, cols: 4, rotateEvery: 2 },
      { rows: 4, cols: 5, shuffleEvery: 4, rotateEvery: 3 },
      { rows: 5, cols: 6, shiftOnMismatch: true, shuffleEvery: 5 },
      { rows: 6, cols: 6, shuffleEvery: 6, rotateEvery: 4, shiftOnMismatch: true },
    ] },
    { id: 'c4', theme: 'fruit', accent: '#fbbf24', levels: [
      { rows: 3, cols: 4, specials: { eye: 1 } },
      { rows: 4, cols: 4, specials: { joker: 1, bomb: 1 } },
      { rows: 4, cols: 5, specials: { joker: 1, bomb: 1, eye: 1 } },
      { rows: 4, cols: 5, specials: { key: 1, lock: 4 } },
      { rows: 5, cols: 6, specials: { bomb: 2, eye: 1, key: 1, lock: 4 } },
      { rows: 6, cols: 6, timer: 200, specials: { joker: 1, bomb: 1, eye: 1, key: 1, lock: 6, time: 1 } },
    ] },
    { id: 'c5', theme: 'shapes', accent: '#a78bfa', levels: [
      { rows: 3, cols: 3, setSize: 3, preview: 2000 },
      { rows: 3, cols: 4, setSize: 3 },
      { rows: 3, cols: 5, setSize: 3 },
      { rows: 4, cols: 6, setSize: 3 },
      { rows: 5, cols: 6, setSize: 3, timer: 220, specials: { time: 1 } },
      { rows: 6, cols: 6, setSize: 3, shuffleEvery: 5, specials: { eye: 1 } },
    ] },
    { id: 'c6', theme: 'mix', accent: '#dc2626', levels: [
      { rows: 5, cols: 6, timer: 120, rotateEvery: 3, specials: { time: 1 } },
      { rows: 5, cols: 6, shiftOnMismatch: true, specials: { bomb: 2, eye: 1 } },
      { rows: 4, cols: 6, setSize: 3, shuffleEvery: 4, specials: { eye: 1 } },
      { rows: 6, cols: 6, timer: 170, shuffleEvery: 5, specials: { freeze: 1, time: 1 } },
      { rows: 6, cols: 6, setSize: 3, rotateEvery: 3, specials: { key: 1, lock: 6 } },
      { rows: 6, cols: 6, timer: 210, shuffleEvery: 6, rotateEvery: 5, shiftOnMismatch: true, specials: { bomb: 2, eye: 1, freeze: 1, time: 1, key: 1, lock: 6 } },
    ] },
  ];
  var MIX = ['space', 'nature', 'sea', 'fruit'];
  /** Temanın sembol listesi (js/icons.js). */
  function symbolsOf(theme) {
    var I = HK.icons || (typeof require === 'function' ? require('./icons.js') : null);
    return (I.THEMES[theme] || I.THEMES.space).ids.slice();
  }

  function levelKey(ci, li) { return CHAPTERS[ci].id + '-' + (li + 1); }
  function themeFor(ci, li) { var th = CHAPTERS[ci].theme; return th === 'mix' ? MIX[(li * 3 + 1) % MIX.length] : th; }

  /** Kampanya seviyesinin motor ayarı. Kart dizilişi her denemede farklıdır (tohum = zaman). */
  function campaignConfig(ci, li, seed) {
    var L = CHAPTERS[ci].levels[li];
    var cfg = {
      rows: L.rows, cols: L.cols, setSize: L.setSize || 2, timer: L.timer || 0, specials: L.specials || {},
      shuffleEvery: L.shuffleEvery || 0, shiftOnMismatch: Boolean(L.shiftOnMismatch), rotateEvery: L.rotateEvery || 0,
      preview: L.preview || 0, theme: themeFor(ci, li), seed: seed === undefined ? Date.now() : seed,
    };
    cfg.symbols = symbolsOf(cfg.theme);
    return cfg;
  }

  /** Bir seviye açık mı? İlk seviye her zaman; sonrakiler bir öncekini bitirince. */
  function isUnlocked(progress, ci, li) {
    if (ci === 0 && li === 0) return true;
    var prev = li > 0 ? levelKey(ci, li - 1) : levelKey(ci - 1, CHAPTERS[ci - 1].levels.length - 1);
    return Boolean(progress && progress[prev] && progress[prev].stars > 0);
  }
  function chapterStars(progress, ci) {
    var n = 0;
    CHAPTERS[ci].levels.forEach(function (_, li) { var p = progress && progress[levelKey(ci, li)]; n += p ? p.stars | 0 : 0; });
    return n;
  }
  function chapterDone(progress, ci) {
    return CHAPTERS[ci].levels.every(function (_, li) { var p = progress && progress[levelKey(ci, li)]; return p && p.stars > 0; });
  }
  var TOTAL_LEVELS = CHAPTERS.reduce(function (a, c) { return a + c.levels.length; }, 0);

  // ------------------------------------------------------------------ günlük bulmaca
  function dayKey(d) {
    d = d || new Date();
    var m = d.getMonth() + 1; var day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }
  /** Aynı gün herkes aynı tahtayı görür (tohum = tarih). */
  function dailyConfig(key) {
    var rnd = R.make('hafiza-gunluk:' + key);
    var themes = ['space', 'nature', 'sea', 'fruit', 'shapes'];
    var theme = R.pick(themes, rnd);
    var shapes = [
      { rows: 5, cols: 6, setSize: 2, timer: 150 },
      { rows: 6, cols: 6, setSize: 2, timer: 180 },
      { rows: 4, cols: 6, setSize: 3, timer: 160 },
      { rows: 5, cols: 6, setSize: 3, timer: 190 },
    ];
    var base = R.pick(shapes, rnd);
    var mechs = R.shuffle(['shuffle', 'shift', 'rotate', 'specials', 'specials'], rnd).slice(0, 2);
    var cfg = { rows: base.rows, cols: base.cols, setSize: base.setSize, timer: base.timer, specials: {}, shuffleEvery: 0, shiftOnMismatch: false, rotateEvery: 0,
      theme: theme, seed: 'hafiza-gunluk-deste:' + key, daily: key, symbols: symbolsOf(theme) };
    mechs.forEach(function (m) {
      if (m === 'shuffle') cfg.shuffleEvery = R.int(rnd, 4, 6);
      if (m === 'shift') cfg.shiftOnMismatch = true;
      if (m === 'rotate' && cfg.rows === cfg.cols) cfg.rotateEvery = R.int(rnd, 3, 5);
      if (m === 'rotate' && cfg.rows !== cfg.cols) cfg.rotateEvery = R.int(rnd, 4, 6);
      if (m === 'specials') {
        cfg.specials.eye = 1; cfg.specials.time = 1;
        if (rnd() < 0.5) { cfg.specials.key = 1; cfg.specials.lock = cfg.setSize === 3 ? 3 : 4; }
      }
    });
    // Tek kartlar: bölünebilirliği koruyarak bomba ve joker
    var cells = cfg.rows * cfg.cols;
    if (cfg.setSize === 2 && rnd() < 0.6) { cfg.specials.bomb = 1; cfg.specials.joker = 1; }
    if (cfg.setSize === 3 && cells % 3 === 0 && rnd() < 0.5) { cfg.specials.bomb = 2; cfg.specials.joker = 1; }
    return cfg;
  }

  // ------------------------------------------------------------------ serbest oyun ve çok oyunculu
  var SIZES = [
    { id: '3x4', rows: 3, cols: 4 }, { id: '4x4', rows: 4, cols: 4 }, { id: '4x5', rows: 4, cols: 5 },
    { id: '4x6', rows: 4, cols: 6 }, { id: '5x6', rows: 5, cols: 6 }, { id: '6x6', rows: 6, cols: 6 },
  ];
  /** Serbest oyun: istenen boyut uymuyorsa (ör. 4x5 üçlü) en yakın uyan düzen seçilir. */
  function freeConfig(o) {
    var size = SIZES.filter(function (x) { return x.id === o.size; })[0] || SIZES[3];
    var setSize = o.setSize === 3 ? 3 : 2;
    var specials = {};
    if (o.specials) { specials.eye = 1; specials.joker = 1; specials.bomb = 1; if (size.rows * size.cols >= 20) { specials.key = 1; specials.lock = setSize === 3 ? 3 : 4; } }
    if (o.timer) { specials.time = 1; specials.freeze = 1; }
    var cfg = { rows: size.rows, cols: size.cols, setSize: setSize, specials: specials,
      timer: o.timer ? Math.round(size.rows * size.cols * (setSize === 3 ? 5.5 : 4.8)) : 0,
      shuffleEvery: o.shuffle ? 5 : 0, shiftOnMismatch: Boolean(o.shift), rotateEvery: o.rotate ? 4 : 0,
      theme: o.theme || 'space', seed: o.seed === undefined ? Date.now() : o.seed, players: o.players || 1, symbols: symbolsOf(o.theme || 'space') };
    return fitLayout(cfg);
  }
  /** Kart sayısı sete bölünmüyorsa tek kartlarla (bomba/joker) ya da daha küçük ızgarayla düzeltir. */
  function fitLayout(cfg) {
    var E = HK.engine || require('./engine.js');
    if (!E.checkLayout(cfg)) return cfg;
    var sp = cfg.specials;
    var tries = [
      function () { delete sp.joker; },
      function () { sp.joker = 1; delete sp.bomb; },
      function () { sp.joker = 1; sp.bomb = 1; },
      function () { sp.joker = 1; sp.bomb = 2; },
      function () { delete sp.joker; sp.bomb = 1; },
      function () { delete sp.joker; sp.bomb = 2; },
    ];
    for (var i = 0; i < tries.length; i++) { tries[i](); if (!E.checkLayout(cfg)) return cfg; }
    // Son çare: özel kartsız ve tek kartlarla
    cfg.specials = { bomb: (cfg.rows * cfg.cols) % cfg.setSize };
    if (!E.checkLayout(cfg)) return cfg;
    cfg.rows = 4; cfg.cols = 6; cfg.specials = {};
    return cfg;
  }

  /** Kampanya için kimliği okunur seviye adı: "1-3". */
  function levelLabel(ci, li) { return (ci + 1) + '-' + (li + 1); }

  HK.levels = {
    CHAPTERS: CHAPTERS, SIZES: SIZES, TOTAL_LEVELS: TOTAL_LEVELS, MAX_STARS: TOTAL_LEVELS * 3,
    levelKey: levelKey, levelLabel: levelLabel, symbolsOf: symbolsOf, themeFor: themeFor, campaignConfig: campaignConfig, isUnlocked: isUnlocked,
    chapterStars: chapterStars, chapterDone: chapterDone, dayKey: dayKey, dailyConfig: dailyConfig, freeConfig: freeConfig, fitLayout: fitLayout,
  };
  if (typeof module === 'object' && module.exports) module.exports = HK.levels;
})(typeof window !== 'undefined' ? window : globalThis);
