'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { levels: L, icons: I, online: ON } = require('./helpers');

function setup(n = 2, opts = {}) {
  const cfg = L.freeConfig(Object.assign({ size: '4x5', setSize: 2, theme: 'space', specials: false, players: n, seed: 'oda-test' }, opts));
  cfg.symbols = I.THEMES[cfg.theme].ids;
  const players = Array.from({ length: n }, (_, i) => ({ id: 'u' + i, name: 'Oyuncu ' + (i + 1), avatar: null }));
  return ON.createHost(cfg, players);
}

test('sırası olmayan oyuncu kart çeviremez', () => {
  const h = setup();
  assert.equal(h.flip('u1', 0), null);
  assert.equal(h.flip('yabanci', 0), null);
  assert.ok(h.flip('u0', 0).state);
});

test('anlık görüntü kapalı kartların sembolünü göstermez ve oda sınırının altında kalır', () => {
  const h = setup(4, { size: '6x6', specials: true });
  const snap = h.snapshot([]);
  assert.ok(snap.v.cards.every((c) => c.st !== 'down' || (c.s === null && c.k === null)));
  assert.ok(JSON.stringify(snap).length < 16 * 1024);
});

test('tam oyun: oyuncular sırayla oynar, oyun biter ve sıralama doğru', () => {
  const h = setup(3);
  const s = h.engine.state;
  let guard = 0; let snap;
  while (s.phase === 'play' && guard++ < 400) {
    const who = h.ids[s.turn];
    const a = s.cards.find((c) => c.st === 'down' && c.kind === 'normal');
    // her oyuncu bir kez kaçırır, sonra eşleştirir
    if (guard % 3 === 0) {
      const b = s.cards.find((c) => c.st === 'down' && c.set !== a.set && c.kind === 'normal');
      h.flip(who, a.id); const r = h.flip(who, b.id);
      assert.ok(r.resolveIn > 0);
      assert.equal(h.flip(who, a.id).state, null, 'beklerken kart açılmaz');
      snap = h.resolve().state;
      continue;
    }
    const twin = s.cards.find((c) => c.set === a.set && c.id !== a.id);
    h.flip(who, a.id); snap = h.flip(who, twin.id).state;
  }
  assert.equal(snap.phase, 'won');
  const rank = ON.ranking(snap);
  assert.equal(rank.length, 3);
  assert.equal(rank.reduce((t, p) => t + p.sets, 0), s.sets);
  assert.ok(rank[0].sets >= rank[1].sets);
});

test('Göz eşleşince herkese kısa süreli gösterim listesi gider', () => {
  const cfg = { rows: 4, cols: 4, setSize: 2, specials: { eye: 1 }, theme: 'space', seed: 3 };
  cfg.symbols = I.THEMES.space.ids;
  const h = ON.createHost(cfg, [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }]);
  const eyes = h.engine.state.cards.filter((c) => c.kind === 'eye');
  h.flip('a', eyes[0].id);
  const r = h.flip('a', eyes[1].id);
  assert.ok(Array.isArray(r.state.peek));
  assert.equal(r.state.peek.length, 14);
  assert.ok(r.state.peek.every((c) => c.s));
});

test('sırası gelen oyuncu ayrılırsa sıra geçer; tek kişi kalırsa oyun biter', () => {
  const h = setup(3);
  const r = h.leave('u0');
  assert.equal(r.state.v.turn, 1);
  assert.equal(r.state.players[0].gone, true);
  assert.equal(h.leave('u0'), null);
  const r2 = h.leave('u2');
  assert.equal(r2.state.phase, 'ended');
  assert.equal(r2.state.ended, 'alone');
});

test('olaylar ağ için sadeleşir: eşleşen normal setin sembolü gönderilmez', () => {
  const ev = ON.sanitize([{ t: 'match', ids: [1, 2], set: 'rocket', gain: 100, combo: 1, joker: false, player: 0, extra: 'x' }, { t: 'match', ids: [3, 4], set: '@eye' }]);
  assert.deepEqual(ev[0], { t: 'match', ids: [1, 2], combo: 1, joker: false, player: 0, gain: 100, set: 'n' });
  assert.equal(ev[1].set, '@eye');
});

test('geçici kopma ve yeniden bağlanma anlık görüntüye yansır', () => {
  const h = setup(3);
  const off = h.setDisconnected('u1', true);
  assert.ok(off && off.state);
  assert.equal(off.state.players[1].offline, true);
  assert.equal(off.state.players[1].gone, false);
  assert.equal(h.setDisconnected('u1', true), null, 'aynı durumda tekrar yayım yok');
  const back = h.setDisconnected('u1', false);
  assert.ok(back && back.state);
  assert.equal(back.state.players[1].offline, false);
});

test('SDK 1.0.3 kopyası mevcut ve rooms.report destekliyor', async () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const vm = require('node:vm');
  const code = fs.readFileSync(path.join(__dirname, '..', 'vendor', 'cayagame.js'), 'utf8');
  const sandbox = {
    module: { exports: {} }, console, setTimeout, clearTimeout, setInterval, clearInterval, Promise, Intl, URLSearchParams,
    BroadcastChannel, fetch: async () => ({ ok: false }), navigator: { languages: ['tr'], language: 'tr' }, Date, Math, JSON, Object, Array, String, Number, Error,
  };
  vm.runInNewContext(code, sandbox, { filename: 'cayagame.js' });
  const sdk = sandbox.module.exports;
  assert.equal(sdk.version, '1.0.3');
  await sdk.init({ languages: { default: 'tr', supported: ['tr'] }, manifest: false });
  const res = await sdk.rooms.report('p2');
  assert.equal(res.ok, true);
});

test('kopan oyuncunun yalnız sırası geçer, koltuğu kalır; ayrılan oyuncu geri gelince oyuna döner', () => {
  const h = setup(3);
  assert.equal(h.skipIfTurn('u1'), null, 'sırası olmayan için değişiklik yok');
  const r = h.skipIfTurn('u0');
  assert.equal(r.state.v.turn, 1);
  assert.equal(r.state.players[0].gone, false);
  h.leave('u2');
  const back = h.rejoin('u2');
  assert.equal(back.changed, true);
  assert.equal(back.state.players[2].gone, false);
  // geri gelen oyuncu sırası gelince oynayabilir
  const s = h.engine.state;
  while (h.ids[s.turn] !== 'u2') h.skipIfTurn(h.ids[s.turn]);
  const a = s.cards.find((c) => c.st === 'down' && c.kind === 'normal');
  assert.ok(h.flip('u2', a.id).state);
  assert.equal(h.rejoin('yabanci'), null);
});
