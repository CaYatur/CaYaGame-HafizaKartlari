'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { engine: E, levels: L, icons: I, solve } = require('./helpers');
const symbolsFor = (theme) => I.THEMES[theme].ids;

test('kampanya: 6 bölüm × 6 seviye, hepsi kurulabilir ve kazanılabilir', () => {
  assert.equal(L.CHAPTERS.length, 6);
  assert.equal(L.TOTAL_LEVELS, 36);
  assert.equal(L.MAX_STARS, 108);
  L.CHAPTERS.forEach((ch, ci) => ch.levels.forEach((_, li) => {
    const cfg = L.campaignConfig(ci, li, 'test-' + ci + '-' + li);
    cfg.symbols = symbolsFor(cfg.theme);
    assert.equal(E.checkLayout(cfg), null, `seviye ${ci + 1}-${li + 1}`);
    const r = solve(E.create(cfg));
    assert.equal(r.won, true, `seviye ${ci + 1}-${li + 1} çözülemedi`);
  }));
});

test('kampanya zorluğu bölüm içinde büyür', () => {
  L.CHAPTERS.forEach((ch) => {
    const sizes = ch.levels.map((l) => l.rows * l.cols);
    assert.ok(sizes[5] >= sizes[0], ch.id);
  });
});

test('açılma sırası: önceki seviyeyi bitirince sonraki açılır', () => {
  const p = {};
  assert.equal(L.isUnlocked(p, 0, 0), true);
  assert.equal(L.isUnlocked(p, 0, 1), false);
  p['c1-1'] = { stars: 1 };
  assert.equal(L.isUnlocked(p, 0, 1), true);
  assert.equal(L.isUnlocked(p, 1, 0), false);
  for (let i = 1; i <= 6; i++) p['c1-' + i] = { stars: 3 };
  assert.equal(L.isUnlocked(p, 1, 0), true);
  assert.equal(L.chapterDone(p, 0), true);
  assert.equal(L.chapterStars(p, 0), 18);
});

test('günlük bulmaca: aynı gün aynı tahta, 2 yıllık takvim boyunca hep geçerli', () => {
  const a = L.dailyConfig('2027-01-05'); const b = L.dailyConfig('2027-01-05');
  assert.deepEqual(a, b);
  const d0 = new Date(2026, 11, 1);
  const seen = new Set();
  for (let i = 0; i < 730; i++) {
    const key = L.dayKey(new Date(d0.getTime() + i * 864e5));
    const cfg = L.dailyConfig(key); cfg.symbols = symbolsFor(cfg.theme);
    assert.equal(E.checkLayout(cfg), null, key);
    const deck = E.create(cfg).state.cards.map((c) => c.sym + c.pos).join();
    seen.add(deck);
    if (i % 60 === 0) assert.equal(solve(E.create(cfg)).won, true, key);
  }
  assert.ok(seen.size > 700, 'günlük desteler birbirinden farklı olmalı');
});

test('dayKey yerel tarihi YYYY-MM-DD yazar', () => {
  assert.equal(L.dayKey(new Date(2026, 0, 9)), '2026-01-09');
});

test('serbest oyun: bütün seçenek birleşimleri kurulabilir', () => {
  const bools = [false, true];
  let n = 0;
  L.SIZES.forEach((s) => [2, 3].forEach((setSize) => bools.forEach((timer) => bools.forEach((specials) => bools.forEach((rotate) => {
    const cfg = L.freeConfig({ size: s.id, setSize, theme: 'fruit', timer, specials, rotate, shuffle: true, shift: true });
    cfg.symbols = symbolsFor(cfg.theme);
    assert.equal(E.checkLayout(cfg), null, JSON.stringify(cfg));
    assert.equal(solve(E.create(cfg)).won, true);
    n++;
  })))));
  assert.equal(n, 96);
});

test('çok oyunculu ayar: 2-4 oyuncu için kurulur', () => {
  [2, 3, 4].forEach((players) => L.SIZES.forEach((s) => {
    const cfg = L.freeConfig({ size: s.id, setSize: 2, theme: 'sea', specials: true, players });
    cfg.symbols = symbolsFor(cfg.theme);
    const g = E.create(cfg);
    assert.equal(g.state.players, players);
  }));
});

test('temalar: her temada 18 farklı sembol, karışık bölüm temaları geçerli', () => {
  Object.keys(I.THEMES).forEach((th) => assert.equal(new Set(I.THEMES[th].ids).size, 18, th));
  L.CHAPTERS[5].levels.forEach((_, li) => assert.ok(I.THEMES[L.themeFor(5, li)]));
});
