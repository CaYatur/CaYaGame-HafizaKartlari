/* Hafıza Kartları: oyun motoru. Ekrandan bağımsızdır; Node'da da çalışır (test/). Kartları kurar, çevirmeleri
   değerlendirir, mekanikleri (karıştırma, döndürme, sıra kaydırma, süre) ve özel kartları uygular, puanı ve yıldızları hesaplar.
   Her işlem ekranın oynatacağı olayların listesini döndürür. */
(function (g) {
  'use strict';
  var HK = g.HK = g.HK || {};
  var R = HK.rng || (typeof require === 'function' ? require('./rng.js') : null);

  /** Kendi çifti (ya da üçlüsü) olan özel kartlar: eşleşince etkisi çalışır. */
  var SPECIAL_SETS = ['eye', 'freeze', 'time', 'key'];
  /** Tek başına duran özel kartlar. */
  var SINGLES = ['joker', 'bomb'];
  var FREEZE_MS = 8000;
  var TIME_BONUS_S = 10;
  var PEEK_MS = 1600;

  function par(sets, setSize) {
    return setSize === 3 ? sets * 2 + Math.ceil(sets * 0.5) : sets + Math.ceil(sets * 0.75);
  }

  /** Bir düzenin kurulabilir olup olmadığını denetler; hata varsa açıklamasını döndürür. */
  function checkLayout(cfg) {
    var n = cfg.rows * cfg.cols;
    var setSize = cfg.setSize || 2;
    var sp = cfg.specials || {};
    var bombs = sp.bomb | 0; var jokers = sp.joker ? 1 : 0;
    var rest = n - bombs - jokers;
    if (cfg.rows < 2 || cfg.cols < 2 || cfg.rows > 8 || cfg.cols > 8) return 'SIZE';
    if (rest % setSize !== 0) return 'NOT_DIVISIBLE';
    var sets = rest / setSize;
    var specialSets = SPECIAL_SETS.filter(function (k) { return sp[k]; }).length;
    var normal = sets - specialSets;
    if (normal < 2) return 'TOO_FEW';
    if (cfg.symbols && cfg.symbols.length < normal) return 'POOL';
    if ((sp.lock | 0) > 0 && !sp.key) return 'LOCK_WITHOUT_KEY';
    if ((sp.lock | 0) > normal * setSize - setSize) return 'TOO_MANY_LOCKS';
    return null;
  }

  /**
   * cfg: { rows, cols, setSize (2|3), symbols: [sembol], seed, timer (sn, 0 = süresiz),
   *        specials: { eye, freeze, time, key, lock: kilitli kart sayısı, joker, bomb: bomba sayısı },
   *        shuffleEvery: her N hatada karıştır, shiftOnMismatch: hatada bir sıra kayar, rotateEvery: her N eşleşmede döner,
   *        players: oyuncu sayısı (1 = tek kişilik), par }
   */
  function create(cfg) {
    var err = checkLayout(cfg);
    if (err) throw new Error('LAYOUT_' + err);
    var rnd = R.make(cfg.seed === undefined ? Date.now() : cfg.seed);
    var setSize = cfg.setSize || 2;
    var sp = cfg.specials || {};
    var rows = cfg.rows; var cols = cfg.cols;
    var n = rows * cols;
    var bombs = sp.bomb | 0; var jokers = sp.joker ? 1 : 0;
    var sets = (n - bombs - jokers) / setSize;
    var specialSets = SPECIAL_SETS.filter(function (k) { return sp[k]; });
    var normal = sets - specialSets.length;

    var pool = R.shuffle(cfg.symbols.slice(), rnd).slice(0, normal);
    var cards = [];
    function add(sym, kind, set) { cards.push({ id: cards.length, sym: sym, kind: kind, set: set, pos: 0, st: 'down', locked: false, seen: 0 }); }
    pool.forEach(function (s) { for (var i = 0; i < setSize; i++) add(s, 'normal', s); });
    specialSets.forEach(function (k) { for (var i = 0; i < setSize; i++) add('@' + k, k, '@' + k); });
    for (var b = 0; b < bombs; b++) add('@bomb', 'bomb', '@bomb' + b);
    if (jokers) add('@joker', 'joker', '@joker');

    // Kilitler: anahtar seti eşleşene kadar açılamayan sıradan kartlar
    var lockN = sp.key ? (sp.lock | 0) : 0;
    if (lockN) R.shuffle(cards.filter(function (c) { return c.kind === 'normal'; }), rnd).slice(0, lockN).forEach(function (c) { c.locked = true; });

    // Kimlikler de karıştırılır: kimlik sırası (ve sayfadaki sıra) hangi kartların eş olduğunu ele vermez.
    R.shuffle(cards, rnd);
    cards.forEach(function (c, i) { c.id = i; c.pos = i; });

    var players = Math.max(1, cfg.players | 0 || 1);
    var timer = (cfg.timer | 0) * 1000;
    var s = {
      rows: rows, cols: cols, setSize: setSize, cards: cards, open: [], pending: false,
      phase: 'play', moves: 0, matches: 0, mismatches: 0, combo: 0, maxCombo: 0, score: 0,
      timed: timer > 0, timeLeft: timer, timeTotal: timer, freezeLeft: 0, elapsed: 0,
      players: players, turn: 0, playerScores: new Array(players).fill(0), playerPoints: new Array(players).fill(0),
      sets: sets, par: cfg.par || par(sets, setSize), bombsHit: 0, jokerUsed: false, specialsUsed: {},
      perfectCandidate: true, result: null,
    };
    var cfgCopy = { shuffleEvery: cfg.shuffleEvery | 0, shiftOnMismatch: Boolean(cfg.shiftOnMismatch), rotateEvery: cfg.rotateEvery | 0 };

    function byPos() { var a = new Array(s.rows * s.cols).fill(null); s.cards.forEach(function (c) { a[c.pos] = c; }); return a; }
    function live() { return s.cards.filter(function (c) { return c.kind !== 'bomb' && c.st !== 'matched'; }); }
    function canFlip(id) {
      var c = s.cards[id];
      return Boolean(c) && s.phase === 'play' && c.st === 'down' && !c.locked && s.open.length < s.setSize;
    }

    function shuffleDown() {
      var down = s.cards.filter(function (c) { return c.st === 'down'; });
      var pos = R.shuffle(down.map(function (c) { return c.pos; }), rnd);
      down.forEach(function (c, i) { c.pos = pos[i]; });
      return { t: 'shuffle' };
    }
    function shiftRow() {
      var row = R.int(rnd, 0, s.rows - 1);
      var dir = rnd() < 0.5 ? 1 : -1;
      s.cards.forEach(function (c) {
        var r = Math.floor(c.pos / s.cols); var col = c.pos % s.cols;
        if (r === row) c.pos = r * s.cols + ((col + dir + s.cols) % s.cols);
      });
      return { t: 'shift', row: row, dir: dir };
    }
    function rotate() {
      var oldRows = s.rows; var oldCols = s.cols;
      s.cards.forEach(function (c) {
        var r = Math.floor(c.pos / oldCols); var col = c.pos % oldCols;
        // saat yönünde 90°: (r, c) -> (c, rows-1-r)
        c.pos = col * oldRows + (oldRows - 1 - r);
      });
      s.rows = oldCols; s.cols = oldRows;
      return { t: 'rotate', rows: s.rows, cols: s.cols };
    }

    function finish(won) {
      s.phase = won ? 'won' : 'lost';
      var timeBonus = 0; var perfectBonus = 0; var stars = 0;
      if (won) {
        if (s.timed) timeBonus = Math.ceil(s.timeLeft / 1000) * 10;
        else timeBonus = Math.max(0, Math.round((s.par * 2 - s.moves) * 15));
        if (s.mismatches === 0 && s.sets >= 4) perfectBonus = 250;
        s.score += timeBonus + perfectBonus;
        stars = s.moves <= s.par ? 3 : s.moves <= Math.ceil(s.par * 1.5) ? 2 : 1;
        if (s.timed && s.timeLeft < s.timeTotal * 0.15) stars = Math.min(stars, 2);
      }
      s.result = { won: won, stars: stars, score: s.score, timeBonus: timeBonus, perfectBonus: perfectBonus, moves: s.moves, par: s.par,
        mismatches: s.mismatches, maxCombo: s.maxCombo, elapsed: s.elapsed, timeLeft: s.timeLeft, perfect: won && s.mismatches === 0,
        playerScores: s.playerScores.slice(), bombsHit: s.bombsHit };
      return { t: won ? 'win' : 'lose', result: s.result };
    }

    function matchSet(setId, ev) {
      var ids = [];
      s.cards.forEach(function (c) {
        if (c.set === setId && c.st !== 'matched') { c.st = 'matched'; c.locked = false; ids.push(c.id); }
      });
      return ids;
    }

    function onMatch(setId, viaJoker, ev) {
      var ids = matchSet(setId);
      s.open.forEach(function (id) { if (s.cards[id].kind === 'joker') { s.cards[id].st = 'matched'; if (ids.indexOf(id) < 0) ids.push(id); } });
      s.open = [];
      s.moves++; s.matches++; s.combo++; s.maxCombo = Math.max(s.maxCombo, s.combo);
      var gain = 100 + Math.min(300, 40 * (s.combo - 1)) + (viaJoker ? 50 : 0);
      s.score += gain;
      s.playerScores[s.turn] += 1; s.playerPoints[s.turn] += gain;
      if (viaJoker) { s.jokerUsed = true; s.specialsUsed.joker = true; }
      ev.push({ t: 'match', ids: ids, set: setId, gain: gain, combo: s.combo, joker: Boolean(viaJoker), player: s.turn });
      var kind = s.cards[ids[0]].kind;
      if (kind === 'eye') { s.specialsUsed.eye = true; ev.push({ t: 'peek', ms: PEEK_MS }); }
      if (kind === 'freeze') { s.specialsUsed.freeze = true; if (s.timed) { s.freezeLeft += FREEZE_MS; } ev.push({ t: 'freeze', ms: FREEZE_MS }); }
      if (kind === 'time') { s.specialsUsed.time = true; if (s.timed) { s.timeLeft += TIME_BONUS_S * 1000; s.timeTotal += TIME_BONUS_S * 1000; } ev.push({ t: 'time', s: TIME_BONUS_S }); }
      if (kind === 'key') {
        s.specialsUsed.key = true;
        var un = s.cards.filter(function (c) { return c.locked; }).map(function (c) { c.locked = false; return c.id; });
        ev.push({ t: 'unlock', ids: un });
      }
      var rest = live();
      if (rest.length && rest.every(function (x) { return x.kind === 'joker'; })) {
        // Joker'in eşi yoktur: son set eşleşince joker de açılır.
        ev.push({ t: 'match', ids: rest.map(function (x) { x.st = 'matched'; return x.id; }), set: '@joker', gain: 0, combo: s.combo, joker: true, player: s.turn });
        rest = [];
      }
      if (!rest.length) { ev.push(finish(true)); return; }
      if (cfgCopy.rotateEvery && s.matches % cfgCopy.rotateEvery === 0) ev.push(rotate());
    }

    /** Açık kalan (eşleşmeyen) kartları kapatır, hata sonrası mekanikleri çalıştırır, sırayı geçirir. */
    function resolve() {
      var ev = [];
      if (!s.pending) return ev;
      var ids = s.open.slice();
      ids.forEach(function (id) { s.cards[id].st = 'down'; });
      s.open = []; s.pending = false;
      ev.push({ t: 'hide', ids: ids });
      if (s.phase !== 'play') return ev;
      if (cfgCopy.shuffleEvery && s.mismatches % cfgCopy.shuffleEvery === 0) ev.push(shuffleDown());
      if (cfgCopy.shiftOnMismatch) ev.push(shiftRow());
      if (s.players > 1) { s.turn = (s.turn + 1) % s.players; ev.push({ t: 'turn', turn: s.turn }); }
      return ev;
    }

    function flip(id) {
      var ev = [];
      // Çok oyunculuda hatalı kartlar kapanmadan (sıra geçmeden) yeni kart açılamaz.
      if (s.pending && s.players > 1) return [{ t: 'deny', id: id, wait: true }];
      if (s.pending) ev = ev.concat(resolve());
      if (!canFlip(id)) { ev.push({ t: 'deny', id: id, locked: Boolean(s.cards[id] && s.cards[id].locked) }); return ev; }
      var c = s.cards[id];
      c.seen++;

      if (c.kind === 'bomb') {
        c.st = 'gone';
        s.moves++; s.bombsHit++; s.combo = 0; s.perfectCandidate = false;
        var pen = Math.min(s.score, 50); s.score -= pen;
        if (s.players > 1) s.playerScores[s.turn] = Math.max(0, s.playerScores[s.turn] - 1);
        ev.push({ t: 'flip', id: id }, { t: 'bomb', id: id, penalty: pen, player: s.turn });
        var openIds = s.open.slice();
        openIds.forEach(function (oid) { s.cards[oid].st = 'down'; });
        s.open = [];
        if (openIds.length) ev.push({ t: 'hide', ids: openIds });
        ev.push(shuffleDown());
        if (s.timed) { s.timeLeft = Math.max(0, s.timeLeft - 5000); if (s.timeLeft <= 0) { ev.push(finish(false)); return ev; } }
        if (s.players > 1) { s.turn = (s.turn + 1) % s.players; ev.push({ t: 'turn', turn: s.turn }); }
        return ev;
      }

      c.st = 'up';
      s.open.push(id);
      ev.push({ t: 'flip', id: id });
      var open = s.open.map(function (x) { return s.cards[x]; });
      var joker = open.filter(function (x) { return x.kind === 'joker'; })[0];
      var others = open.filter(function (x) { return x.kind !== 'joker'; });
      var allSame = others.every(function (x) { return x.set === others[0].set; });

      if (joker && others.length >= 1 && allSame) { onMatch(others[0].set, true, ev); return ev; }
      if (!allSame) {
        s.moves++; s.mismatches++; s.combo = 0; s.pending = true; s.perfectCandidate = false;
        ev.push({ t: 'mismatch', ids: s.open.slice(), player: s.turn });
        return ev;
      }
      if (!joker && others.length === s.setSize) { onMatch(others[0].set, false, ev); return ev; }
      return ev; // set tamamlanmadı, sıradaki kart bekleniyor
    }

    /** Süre: ms kadar ilerlet. */
    function tick(ms) {
      if (s.phase !== 'play') return [];
      s.elapsed += ms;
      if (!s.timed) return [];
      if (s.freezeLeft > 0) { var f = Math.min(ms, s.freezeLeft); s.freezeLeft -= f; ms -= f; }
      if (ms <= 0) return [];
      s.timeLeft = Math.max(0, s.timeLeft - ms);
      if (s.timeLeft <= 0) { if (s.pending) resolve(); return [finish(false)]; }
      return [];
    }

    /** Oyuncu ayrıldı (çok oyunculu): sırası geçer, puanı kalır. */
    function skipTurn() {
      var ev = resolve();
      if (s.players > 1 && !ev.some(function (e) { return e.t === 'turn'; })) { s.turn = (s.turn + 1) % s.players; ev.push({ t: 'turn', turn: s.turn }); }
      return ev;
    }

    /** Herkesin görebileceği durum: kapalı kartların sembolü yoktur. peek: tüm sembolleri içerir (Göz kartı için). */
    function view(opts) {
      var reveal = opts && opts.reveal;
      return {
        rows: s.rows, cols: s.cols, setSize: s.setSize, phase: s.phase, pending: s.pending, turn: s.turn, players: s.players,
        moves: s.moves, matches: s.matches, sets: s.sets, score: s.score, combo: s.combo, par: s.par,
        timed: s.timed, timeLeft: s.timeLeft, timeTotal: s.timeTotal, freezeLeft: s.freezeLeft, elapsed: s.elapsed,
        playerScores: s.playerScores.slice(), open: s.open.slice(),
        cards: s.cards.map(function (c) {
          var visible = reveal || c.st !== 'down';
          return { id: c.id, pos: c.pos, st: c.st, lk: c.locked, s: visible ? c.sym : null, k: visible ? c.kind : null };
        }),
      };
    }

    return {
      state: s, flip: flip, resolve: resolve, tick: tick, view: view, canFlip: canFlip, skipTurn: skipTurn,
      byPos: byPos, _rotate: rotate, _shuffle: shuffleDown, _shift: shiftRow,
    };
  }

  /** Bir bölümün (ya da günlük oyunun) tamamlanma yüzdesi için: toplam yıldız. */
  function totalStars(progress) {
    var n = 0;
    Object.keys(progress || {}).forEach(function (k) { n += (progress[k] && progress[k].stars) | 0; });
    return n;
  }

  HK.engine = { create: create, checkLayout: checkLayout, par: par, totalStars: totalStars, SPECIAL_SETS: SPECIAL_SETS, SINGLES: SINGLES, FREEZE_MS: FREEZE_MS, PEEK_MS: PEEK_MS, TIME_BONUS_S: TIME_BONUS_S };
  if (typeof module === 'object' && module.exports) module.exports = HK.engine;
})(typeof window !== 'undefined' ? window : globalThis);
