'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { engine: E, icons: I, solve } = require('./helpers');
const SYM = I.THEMES.space.ids;
const base = (o) => Object.assign({ rows: 4, cols: 4, symbols: SYM, seed: 7 }, o);

test('deste: her set tam sayıda kart, konumlar benzersiz', () => {
  const g = E.create(base({ rows: 4, cols: 5, specials: { eye: 1, joker: 1, bomb: 1 } }));
  const s = g.state;
  assert.equal(s.cards.length, 20);
  const pos = new Set(s.cards.map((c) => c.pos));
  assert.equal(pos.size, 20);
  const bySet = {};
  s.cards.filter((c) => c.kind !== 'bomb' && c.kind !== 'joker').forEach((c) => { bySet[c.set] = (bySet[c.set] || 0) + 1; });
  Object.values(bySet).forEach((n) => assert.equal(n, 2));
  assert.equal(s.cards.filter((c) => c.kind === 'joker').length, 1);
  assert.equal(s.cards.filter((c) => c.kind === 'bomb').length, 1);
});

test('aynı tohum aynı desteyi kurar', () => {
  const a = E.create(base({ seed: 'gun' })).state.cards.map((c) => c.sym + c.pos).join();
  const b = E.create(base({ seed: 'gun' })).state.cards.map((c) => c.sym + c.pos).join();
  const c = E.create(base({ seed: 'baska' })).state.cards.map((x) => x.sym + x.pos).join();
  assert.equal(a, b);
  assert.notEqual(a, c);
});

test('kusursuz oyun: kazanır, 3 yıldız, kusursuz ödülü', () => {
  const g = E.create(base({ rows: 4, cols: 4 }));
  const r = solve(g);
  assert.equal(r.won, true);
  assert.equal(r.stars, 3);
  assert.equal(r.mismatches, 0);
  assert.equal(r.perfectBonus, 250);
  assert.equal(r.moves, 8);
});

test('hata: kartlar açık kalır, resolve kapatır, kombo sıfırlanır', () => {
  const g = E.create(base());
  const s = g.state;
  const a = s.cards[0]; const b = s.cards.find((c) => c.set !== a.set);
  g.flip(a.id); const ev = g.flip(b.id);
  assert.ok(ev.some((e) => e.t === 'mismatch'));
  assert.equal(s.pending, true);
  assert.equal(s.cards[a.id].st, 'up');
  const ev2 = g.resolve();
  assert.deepEqual(ev2[0], { t: 'hide', ids: [a.id, b.id] });
  assert.equal(s.cards[a.id].st, 'down');
  assert.equal(s.combo, 0);
  assert.equal(s.moves, 1);
});

test('tek kişilikte hatadan sonra hemen yeni kart açılabilir (otomatik kapanır)', () => {
  const g = E.create(base());
  const s = g.state; const a = s.cards[0]; const b = s.cards.find((c) => c.set !== a.set);
  g.flip(a.id); g.flip(b.id);
  const c = s.cards.find((x) => x.id !== a.id && x.id !== b.id);
  const ev = g.flip(c.id);
  assert.equal(ev[0].t, 'hide');
  assert.equal(s.cards[c.id].st, 'up');
});

test('üçlü: iki farklı kart hemen hata sayılır, üç aynı eşleşir', () => {
  const g = E.create(base({ rows: 3, cols: 4, setSize: 3 }));
  const s = g.state;
  const a = s.cards[0]; const b = s.cards.find((c) => c.set !== a.set);
  g.flip(a.id); const ev = g.flip(b.id);
  assert.ok(ev.some((e) => e.t === 'mismatch'));
  g.resolve();
  const trio = s.cards.filter((c) => c.set === a.set);
  assert.equal(trio.length, 3);
  g.flip(trio[0].id); g.flip(trio[1].id);
  assert.equal(s.pending, false);
  const ev3 = g.flip(trio[2].id);
  assert.ok(ev3.some((e) => e.t === 'match'));
  assert.ok(trio.every((c) => s.cards[c.id].st === 'matched'));
});

test('joker: çevrilen kartın bütün setini eşleştirir', () => {
  const g = E.create(base({ rows: 3, cols: 5, setSize: 3, specials: { joker: 1, bomb: 2 } }));
  const s = g.state;
  const j = s.cards.find((c) => c.kind === 'joker');
  const x = s.cards.find((c) => c.kind === 'normal');
  g.flip(j.id); const ev = g.flip(x.id);
  const m = ev.find((e) => e.t === 'match');
  assert.ok(m && m.joker);
  assert.ok(s.cards.filter((c) => c.set === x.set).every((c) => c.st === 'matched'));
  assert.equal(s.cards[j.id].st, 'matched');
});

test('joker eşleşmeden kalırsa son set bitince o da açılır ve oyun biter', () => {
  const g = E.create(base({ rows: 3, cols: 3, specials: { joker: 1 } }));
  const r = solve(g);
  assert.equal(r.won, true);
  assert.ok(g.state.cards.filter((c) => c.kind === 'joker').every((c) => c.st === 'matched'));
});

test('bomba: patlar, kapalı kartları karıştırır, puan ve süre götürür, kazanmak için gerekmez', () => {
  const g = E.create(base({ rows: 4, cols: 4, timer: 60, specials: { bomb: 2 } }));
  const s = g.state;
  const first = s.cards.find((c) => c.kind === 'normal');
  const twin = s.cards.find((c) => c.set === first.set && c.id !== first.id);
  g.flip(first.id); g.flip(twin.id);
  const before = s.score; const timeBefore = s.timeLeft;
  const bomb = s.cards.find((c) => c.kind === 'bomb');
  const ev = g.flip(bomb.id);
  assert.ok(ev.some((e) => e.t === 'bomb'));
  assert.ok(ev.some((e) => e.t === 'shuffle'));
  assert.equal(s.cards[bomb.id].st, 'gone');
  assert.equal(s.score, before - 50);
  assert.equal(s.timeLeft, timeBefore - 5000);
  assert.equal(new Set(s.cards.map((c) => c.pos)).size, 16);
  const r = solve(g);
  assert.equal(r.won, true);
  assert.equal(r.bombsHit, 1);
});

test('kilit: anahtar eşleşmeden kilitli kart açılmaz', () => {
  const g = E.create(base({ rows: 4, cols: 5, specials: { key: 1, lock: 4 } }));
  const s = g.state;
  const lockedCards = s.cards.filter((c) => c.locked);
  assert.equal(lockedCards.length, 4);
  const ev = g.flip(lockedCards[0].id);
  assert.deepEqual(ev, [{ t: 'deny', id: lockedCards[0].id, locked: true }]);
  const keys = s.cards.filter((c) => c.kind === 'key');
  assert.ok(keys.every((k) => !k.locked));
  g.flip(keys[0].id); const ev2 = g.flip(keys[1].id);
  const un = ev2.find((e) => e.t === 'unlock');
  assert.equal(un.ids.length, 4);
  assert.ok(s.cards.every((c) => !c.locked));
});

test('süre: kar tanesi saati dondurur, kum saati ekler, süre bitince kaybedilir', () => {
  const g = E.create(base({ rows: 4, cols: 4, timer: 30, specials: { freeze: 1, time: 1 } }));
  const s = g.state;
  const fr = s.cards.filter((c) => c.kind === 'freeze');
  g.flip(fr[0].id); g.flip(fr[1].id);
  assert.equal(s.freezeLeft, E.FREEZE_MS);
  g.tick(5000);
  assert.equal(s.timeLeft, 30000);
  g.tick(5000);
  assert.equal(s.timeLeft, 28000);
  const tm = s.cards.filter((c) => c.kind === 'time');
  g.flip(tm[0].id); g.flip(tm[1].id);
  assert.equal(s.timeLeft, 38000);
  const ev = g.tick(60000);
  assert.equal(ev[0].t, 'lose');
  assert.equal(s.phase, 'lost');
  assert.equal(s.result.won, false);
});

test('göz eşleşince peek olayı gelir', () => {
  const g = E.create(base({ rows: 3, cols: 4, specials: { eye: 1 } }));
  const eyes = g.state.cards.filter((c) => c.kind === 'eye');
  g.flip(eyes[0].id); const ev = g.flip(eyes[1].id);
  assert.ok(ev.some((e) => e.t === 'peek' && e.ms === E.PEEK_MS));
});

test('döndürme: satır/sütun yer değiştirir, konumlar geçerli kalır, komşuluk korunur', () => {
  const g = E.create(base({ rows: 3, cols: 4 }));
  const s = g.state;
  const before = s.cards.map((c) => ({ id: c.id, r: Math.floor(c.pos / 4), c: c.pos % 4 }));
  const ev = g._rotate();
  assert.deepEqual([ev.rows, ev.cols], [4, 3]);
  assert.equal(new Set(s.cards.map((c) => c.pos)).size, 12);
  before.forEach((b) => { const c = s.cards[b.id]; assert.equal(Math.floor(c.pos / 3), b.c); assert.equal(c.pos % 3, 2 - b.r); });
  g._rotate(); g._rotate(); g._rotate();
  before.forEach((b) => assert.equal(s.cards[b.id].pos, b.r * 4 + b.c));
});

test('sıra kayması ve karışma konumları bozmaz', () => {
  const g = E.create(base({ rows: 4, cols: 5 }));
  for (let i = 0; i < 20; i++) { g._shift(); g._shuffle(); assert.equal(new Set(g.state.cards.map((c) => c.pos)).size, 20); }
});

test('mekanikler: her N hatada karışır, her N eşleşmede döner', () => {
  const g = E.create(base({ rows: 4, cols: 4, shuffleEvery: 2, rotateEvery: 1 }));
  const s = g.state;
  const miss = () => { const a = s.cards.find((c) => c.st === 'down'); const b = s.cards.find((c) => c.st === 'down' && c.set !== a.set); g.flip(a.id); g.flip(b.id); return g.resolve(); };
  assert.ok(!miss().some((e) => e.t === 'shuffle'));
  assert.ok(miss().some((e) => e.t === 'shuffle'));
  const a = s.cards.find((c) => c.st === 'down'); const b = s.cards.find((c) => c.set === a.set && c.id !== a.id);
  g.flip(a.id); const ev = g.flip(b.id);
  assert.ok(ev.some((e) => e.t === 'rotate'));
});

test('çok oyunculu: eşleşen devam eder, kaçıran sırayı verir, bekleme sırasında kart açılmaz', () => {
  const g = E.create(base({ players: 3 }));
  const s = g.state;
  const a = s.cards[0]; const twin = s.cards.find((c) => c.set === a.set && c.id !== a.id);
  g.flip(a.id); g.flip(twin.id);
  assert.equal(s.turn, 0);
  assert.equal(s.playerScores[0], 1);
  const x = s.cards.find((c) => c.st === 'down'); const y = s.cards.find((c) => c.st === 'down' && c.set !== x.set);
  g.flip(x.id); g.flip(y.id);
  const deny = g.flip(s.cards.find((c) => c.st === 'down').id);
  assert.equal(deny[0].t, 'deny'); assert.equal(deny[0].wait, true);
  const ev = g.resolve();
  assert.deepEqual(ev[ev.length - 1], { t: 'turn', turn: 1 });
});

test('yıldız: hedefin üstünde daha az yıldız', () => {
  const g = E.create(base({ rows: 3, cols: 4 }));
  const s = g.state;
  for (let i = 0; i < 6; i++) { const a = s.cards.find((c) => c.st === 'down'); const b = s.cards.find((c) => c.st === 'down' && c.set !== a.set); g.flip(a.id); g.flip(b.id); g.resolve(); }
  const r = solve(g);
  assert.equal(r.won, true);
  assert.equal(r.moves, 12);
  assert.ok(r.moves > s.par);
  assert.equal(r.stars, 2);
});

test('geçersiz düzen reddedilir', () => {
  assert.equal(E.checkLayout(base({ rows: 3, cols: 3 })), 'NOT_DIVISIBLE');
  assert.equal(E.checkLayout(base({ specials: { lock: 2 } })), 'LOCK_WITHOUT_KEY');
  assert.throws(() => E.create(base({ rows: 3, cols: 3 })), /LAYOUT_NOT_DIVISIBLE/);
  assert.equal(E.checkLayout(base({ rows: 6, cols: 6, symbols: SYM.slice(0, 10) })), 'POOL');
});

test('görünüm: kapalı kartın sembolü yoktur', () => {
  const g = E.create(base());
  const v = g.view();
  assert.ok(v.cards.every((c) => c.s === null && c.k === null));
  g.flip(0);
  assert.ok(g.view().cards[0].s);
  assert.ok(g.view({ reveal: true }).cards.every((c) => c.s));
});

test('kart kimlikleri eşleri ele vermez (sayfa ve sekme sırası karışık)', () => {
  let adjacent = 0; let total = 0;
  for (let seed = 0; seed < 40; seed++) {
    const s = E.create(base({ rows: 6, cols: 6, seed })).state;
    for (let i = 0; i + 1 < s.cards.length; i++) { total++; if (s.cards[i].set === s.cards[i + 1].set) adjacent++; }
    s.cards.forEach((c, i) => { assert.equal(c.id, i); assert.equal(c.pos, i); });
  }
  assert.ok(adjacent / total < 0.1, 'ardışık kimlikler çoğunlukla farklı setlerden olmalı');
});
