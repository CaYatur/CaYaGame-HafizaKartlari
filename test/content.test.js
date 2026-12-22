'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { icons: I } = require('./helpers');
const ROOT = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const json = (p) => JSON.parse(read(p));
function flat(o, p = '', out = {}) { for (const [k, v] of Object.entries(o)) { if (typeof v === 'string') out[p + k] = v; else flat(v, p + k + '.', out); } return out; }
const tr = flat(json('locales/tr.json'));
const en = flat(json('locales/en.json'));
const manifest = json('cayagame.json');
const app = read('js/app.js');

test('Türkçe ve İngilizce aynı anahtarlara sahip, boş metin yok', () => {
  assert.deepEqual(Object.keys(tr).sort(), Object.keys(en).sort());
  for (const [k, v] of Object.entries({ ...tr, ...en })) assert.ok(v.trim(), k);
});

test('koddaki sabit çeviri anahtarları dil dosyalarında var', () => {
  const src = ['js/app.js', 'js/board.js'].map(read).join('\n');
  const keys = new Set([...src.matchAll(/\bt\('([a-zA-Z0-9_.-]+)'/g)].map((m) => m[1]));
  const missing = [...keys].filter((k) => !(k in tr) && !k.endsWith('.'));
  assert.deepEqual(missing, []);
  assert.ok(keys.size > 80);
});

test('her sembolün iki dilde okunur adı var (ekran okuyucu)', () => {
  const shape = /^(circle|square|triangle|diamond|star|hexagon)-(red|blue|green)$/;
  for (const th of Object.keys(I.THEMES)) for (const id of I.THEMES[th].ids) {
    const m = id.match(shape);
    const keys = m ? ['sym.' + m[1], 'sym.' + m[2]] : ['sym.' + id];
    keys.forEach((k) => { assert.ok(tr[k], k); assert.ok(en[k], k); });
  }
  Object.keys(I.special).forEach((k) => assert.ok(tr['sym.' + k] && en['sym.' + k], k));
});

test('başarımlar: cayagame.json, dil dosyaları ve oyun aynı listeyi kullanır', () => {
  const ids = manifest.achievements.map((a) => a.id);
  const inApp = JSON.parse(app.match(/var ACH = (\[[^\]]+\])/)[1].replace(/'/g, '"'));
  assert.deepEqual(ids, inApp);
  ids.forEach((id) => { assert.ok(tr['ach.' + id + '.name']); assert.ok(en['ach.' + id + '.desc']); assert.ok(app.includes("unlock('" + id + "')"), 'açılmayan başarım: ' + id); });
  manifest.achievements.forEach((a) => { assert.equal(a.name.tr, tr['ach.' + a.id + '.name']); assert.equal(a.description.en, en['ach.' + a.id + '.desc']); });
});

test('skor tabloları: oyunun gönderdiği her tablo cayagame.json\'da tanımlı', () => {
  const boards = new Set(manifest.leaderboards.map((b) => b.id));
  const used = new Set([...app.matchAll(/submit\('([a-z0-9-]+)'/g)].map((m) => m[1]));
  assert.deepEqual([...used].sort(), [...boards].sort());
  assert.equal(manifest.leaderboards.find((b) => b.id === 'klasik-6x6').order, 'asc');
});

test('index.html\'in yüklediği her dosya depoda var', () => {
  const html = read('index.html');
  const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((r) => !r.startsWith('/') && !r.startsWith('http'));
  assert.ok(refs.length > 8);
  refs.forEach((r) => assert.ok(fs.existsSync(path.join(ROOT, r)), r));
  assert.ok(html.includes('js/sdk-lite.js'));
  ['assets/icon.png', 'assets/cover.webp', 'js/scene.js', 'js/iso.js', 'assets/avatar.png', 'README.tr.md', 'README.en.md', 'LICENSE'].forEach((f) => assert.ok(fs.existsSync(path.join(ROOT, f)), f));
});

test('kapak ve ekran görüntüleri doğru boyutta', () => {
  const m = JSON.parse(read('cayagame.json'));
  const webp = (f) => { const b = fs.readFileSync(path.join(ROOT, f)); assert.equal(b.toString('ascii', 8, 16), 'WEBPVP8X'); return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1]; };
  assert.deepEqual(webp(m.media.cover), [1200, 630]);
  assert.ok(m.media.screenshots.length >= 3);
  m.media.screenshots.forEach((f) => assert.deepEqual(webp(f), [1600, 900], f));
});

/** Basit XML denetimi: etiketler dengeli, bir etikette aynı öznitelik iki kez yok. */
function checkSvg(svg, name) {
  const stack = [];
  for (const m of svg.matchAll(/<(\/?)([a-zA-Z]+)((?:\s+[a-zA-Z0-9:-]+="[^"]*")*)\s*(\/?)>/g)) {
    const [, close, tag, attrs, self] = m;
    const names = [...attrs.matchAll(/([a-zA-Z0-9:-]+)="/g)].map((x) => x[1]);
    assert.equal(new Set(names).size, names.length, `${name}: <${tag}> içinde tekrar eden öznitelik`);
    if (close) assert.equal(stack.pop(), tag, `${name}: </${tag}> eşleşmiyor`);
    else if (!self) stack.push(tag);
  }
  assert.deepEqual(stack, [], `${name}: kapanmayan etiket`);
  const stripped = svg.replace(/<(\/?)([a-zA-Z]+)((?:\s+[a-zA-Z0-9:-]+="[^"]*")*)\s*(\/?)>/g, '');
  assert.equal(stripped.trim(), '', `${name}: etiket dışında metin ya da bozuk etiket`);
}
test('bütün ikonlar ve kart arkaları geçerli SVG', () => {
  let n = 0;
  for (const th of Object.keys(I.THEMES)) for (const id of I.THEMES[th].ids) { checkSvg(I.svg(th, id), th + '/' + id); n++; }
  for (const k of Object.keys(I.special)) { checkSvg(I.svg('space', k), k); n++; }
  for (const k of Object.keys(I.BACKS)) { checkSvg(I.BACKS[k], 'back/' + k); n++; }
  checkSvg(I.lockSvg(), 'lock');
  assert.ok(n >= 101);
});

test('kart arkası ve tema kilitleri tanımlı', () => {
  Object.keys(I.BACKS).forEach((k) => assert.ok(k in I.BACK_UNLOCK && tr['back_.' + k], k));
  Object.keys(I.THEMES).forEach((k) => assert.ok(k in I.THEME_UNLOCK && tr['theme.' + k], k));
});

test('README\'de lisans MIT ve cayagame.json lisansı MIT', () => {
  assert.equal(manifest.license, 'MIT');
  assert.match(read('LICENSE'), /^MIT License/);
  assert.match(read('LICENSE'), /Copyright \(c\) 2026 Çağan Turgut \(CaYaDev\)/);
  assert.match(read('README.md'), /\[MIT\]\(LICENSE\)/);
});
