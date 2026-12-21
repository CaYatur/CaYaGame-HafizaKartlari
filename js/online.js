/* Hafıza Kartları: çevrimiçi oyunun kurucu (host) tarafı. Deste yalnız kurucunun tarayıcısındadır; diğer oyunculara
   yalnız açık kartların sembolleri gider (kapalı kartlar görünmez). Oyuncular hamlelerini kurucuya yollar, kurucu
   denetler ve oda durumunu ("hk" anahtarı) herkese yayar. Ekrandan bağımsızdır; test/ altında Node ile denenir. */
(function (g) {
  'use strict';
  var HK = g.HK = g.HK || {};
  var E = HK.engine || (typeof require === 'function' ? require('./engine.js') : null);
  var RESOLVE_MS = 950;

  /** Olayları ağ için sadeleştirir (yalnız gerekli alanlar). */
  function sanitize(ev) {
    return ev.map(function (e) {
      var o = { t: e.t };
      ['id', 'ids', 'combo', 'joker', 'player', 'ms', 's', 'row', 'dir', 'rows', 'cols', 'turn', 'penalty', 'locked', 'wait', 'gain'].forEach(function (k) { if (e[k] !== undefined) o[k] = e[k]; });
      if (e.t === 'match') o.set = e.set.charAt(0) === '@' ? e.set : 'n';
      return o;
    });
  }

  /**
   * cfg: motor ayarı (HK.levels.freeConfig çıktısı). players: [{ id, name, avatar }] sırası oyun sırasıdır.
   */
  function createHost(cfg, players) {
    var ids = players.map(function (p) { return p.id; });
    var engine = E.create(Object.assign({}, cfg, { players: ids.length }));
    var gone = {};
    var offline = {};
    var seq = 0;
    var ended = null;

    function snapshot(ev, extra) {
      seq++;
      return Object.assign({
        t: 'game', seq: seq, phase: ended ? 'ended' : engine.state.phase, ended: ended,
        players: players.map(function (p) { return { id: p.id, name: p.name, avatar: p.avatar || null, gone: Boolean(gone[p.id]), offline: Boolean(offline[p.id]) }; }),
        theme: cfg.theme, v: engine.view(), ev: sanitize(ev || []),
      }, extra || {});
    }
    function skipGone(ev) {
      var guard = 0;
      while (engine.state.phase === 'play' && gone[ids[engine.state.turn]] && guard++ < ids.length) ev = ev.concat(engine.skipTurn());
      return ev;
    }
    function peekList(ev) {
      if (!ev.some(function (e) { return e.t === 'peek'; })) return null;
      return engine.view({ reveal: true }).cards.filter(function (c) { return c.st === 'down'; }).map(function (c) { return { id: c.id, s: c.s, k: c.k }; });
    }
    /** Bir oyuncunun kart çevirme isteği. Sırası değilse ya da geçersizse null döner. */
    function flip(from, id) {
      if (ended || engine.state.phase !== 'play') return null;
      if (from !== ids[engine.state.turn]) return null;
      if (typeof id !== 'number' || id < 0 || id >= engine.state.cards.length) return null;
      var ev = engine.flip(id);
      if (ev.length === 1 && ev[0].t === 'deny') return { state: null, deny: ev[0] };
      ev = skipGone(ev);
      var pk = peekList(ev);
      return { state: snapshot(ev, pk ? { peek: pk } : null), resolveIn: engine.state.pending ? RESOLVE_MS : 0 };
    }
    function resolve() {
      var ev = engine.resolve();
      if (!ev.length) return null;
      return { state: snapshot(skipGone(ev)) };
    }
    /** Oyuncu geçici olarak koptu veya yeniden bağlandı. */
    function setDisconnected(id, isOff) {
      if (ids.indexOf(id) < 0 || gone[id]) return null;
      var next = Boolean(isOff);
      if (Boolean(offline[id]) === next) return null;
      if (next) offline[id] = true; else delete offline[id];
      return { state: snapshot([]) };
    }
    /** Bağlantısı kopan oyuncunun sırası gelmişse sırayı geçirir; koltuğu ve puanı kalır. */
    function skipIfTurn(id) {
      if (ended || engine.state.phase !== 'play' || ids[engine.state.turn] !== id) return null;
      var ev = engine.skipTurn();
      return { state: snapshot(skipGone(ev)) };
    }
    /** Ayrıldı sayılan oyuncu geri geldi: oyun sürüyorsa koltuğuna döner. */
    function rejoin(id) {
      if (ids.indexOf(id) < 0 || ended || engine.state.phase !== 'play') return null;
      var changed = Boolean(gone[id] || offline[id]);
      delete gone[id]; delete offline[id];
      return { state: snapshot([]), changed: changed };
    }
    /** Oyuncu odadan çıktı. Tek oyuncu kalırsa oyun biter. */
    function leave(id) {
      delete offline[id];
      if (ids.indexOf(id) < 0 || gone[id]) return null;
      gone[id] = true;
      var ev = [];
      var active = ids.filter(function (x) { return !gone[x]; });
      if (engine.state.phase === 'play' && active.length < 2) { ended = 'alone'; return { state: snapshot(ev) }; }
      if (engine.state.phase === 'play' && ids[engine.state.turn] === id) ev = engine.skipTurn();
      return { state: snapshot(skipGone(ev)) };
    }
    return { engine: engine, ids: ids, flip: flip, resolve: resolve, leave: leave, setDisconnected: setDisconnected, skipIfTurn: skipIfTurn, rejoin: rejoin, snapshot: snapshot, get seq() { return seq; } };
  }

  /** Bitişte sıralama: eşleşen set sayısı, eşitlikte puan. */
  function ranking(snap) {
    return snap.players.map(function (p, i) { return { i: i, id: p.id, name: p.name, avatar: p.avatar, gone: p.gone, sets: snap.v.playerScores[i] || 0 }; })
      .sort(function (a, b) { return b.sets - a.sets || a.i - b.i; });
  }

  HK.online = { createHost: createHost, sanitize: sanitize, ranking: ranking, RESOLVE_MS: RESOLVE_MS };
  if (typeof module === 'object' && module.exports) module.exports = HK.online;
})(typeof window !== 'undefined' ? window : globalThis);
