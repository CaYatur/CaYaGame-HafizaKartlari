'use strict';
// Duman testi (tarayıcısız): oyunu gerçek CaYaGame SDK'sı (tek başına kip) ile sahte bir DOM'da açar, ekranları gezer,
// bir kampanya seviyesini, serbest oyunu, aynı cihazda çok oyunculuyu ve iki "sekme" arasında çevrimiçi oyunu oynar.
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const { Document, mkEvent, memStorage } = require('./fakedom');
// Çalıştırma: npm run test:smoke  (GameCaYaDev-System deposu yanda olmalı ya da CAYAGAME_SYSTEM ile yolu verilmeli)
const GAME = path.join(__dirname, '..', '..');
const SYS = [process.env.CAYAGAME_SYSTEM, path.join(GAME, '..', 'GameCaYaDev-System'), path.join(GAME, '..', 'gamecayadev-system')].filter(Boolean)
  .find((p) => fs.existsSync(path.join(p, 'public', 'sdk', 'v1', 'cayagame.js')));
if (!SYS) { console.log('GameCaYaDev-System bulunamadı (CAYAGAME_SYSTEM); duman testi atlandı.'); process.exit(0); }
const SDK = path.join(SYS, 'public', 'sdk', 'v1', 'cayagame.js');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];

function tab(name, opts = {}) {
  const document = new Document();
  const win = {
    document, console: { log: (...a) => console.log(`[${name}]`, ...a), info: () => {}, warn: (...a) => { if (!String(a[0]).includes('çeviri yok')) console.warn(`[${name}] warn`, ...a); else errors.push(name + ' ' + a.join(' ')); }, error: (...a) => { errors.push(name + ' ' + a.map(String).join(' ')); console.error(`[${name}] error`, ...a); } },
    setTimeout, clearTimeout, setInterval, clearInterval, Promise, JSON, Math, Date, Intl, Object, Array, String, Number, Boolean, Error, Map, Set, Proxy, URLSearchParams,
    requestAnimationFrame: (f) => setTimeout(() => f(performance.now()), 16), cancelAnimationFrame: (id) => clearTimeout(id),
    performance, devicePixelRatio: 1, navigator: { languages: [opts.lang || 'tr-TR'], language: opts.lang || 'tr-TR' },
    location: { search: opts.search || '', href: 'http://localhost/' },
    localStorage: opts.localStorage || memStorage(), sessionStorage: opts.sessionStorage || memStorage(),
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    BroadcastChannel, structuredClone,
    confirm: () => true,
    fetch: async (u) => { const p = path.join(GAME, String(u)); if (!fs.existsSync(p)) return { ok: false, json: async () => ({}) }; const txt = fs.readFileSync(p, 'utf8'); return { ok: true, json: async () => JSON.parse(txt) }; },
    addEventListener() {}, removeEventListener() {},
  };
  win.window = win; win.parent = win; win.globalThis = win; win.self = win;
  win.Element = Object; // gerekmez
  document.body.innerHTML = '<div class="backdrop"></div><div class="app" id="app"></div>';
  const ctx = vm.createContext(win);
  const run = (file) => vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
  run(SDK);
  ['rng', 'engine', 'levels', 'icons', 'audio', 'fx', 'board', 'online', 'app'].forEach((f) => run(path.join(GAME, 'js', f + '.js')));
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);
  const click = (s) => { const el = typeof s === 'string' ? $(s) : s; if (!el) throw new Error(`${name}: bulunamadı ${s}`); el.click(); };
  return { win, document, $, $$, click, name, ss: win.sessionStorage, ls: win.localStorage };
}
function assert(c, msg) { if (!c) { throw new Error('BAŞARISIZ: ' + msg); } console.log('  ✓ ' + msg); }

/** Tahtadaki kartları motorun iç durumu olmadan oynar: aynı sembolleri hatırlayan "mükemmel hafıza". */
async function playBoard(T, { maxSteps = 400, wait = 30 } = {}) {
  const mem = {};
  for (let step = 0; step < maxSteps; step++) {
    if (T.$('#modal .result')) return true;
    const cards = T.$$('.card').filter((c) => !c.classList.contains('matched') && !c.classList.contains('gone') && !c.classList.contains('locked') && !c.classList.contains('up'));
    const up = T.$$('.card.up');
    if (!cards.length) { await sleep(wait); continue; }
    // açık kartın eşi biliniyorsa onu, yoksa bilinmeyen bir kartı çevir
    let pick = null;
    if (up.length) { const s = up[0].querySelector('.front svg') && up[0].querySelector('.front').innerHTML; pick = cards.find((c) => mem[c.dataset.id] && mem[c.dataset.id] === s); }
    if (!pick) { const seen = {}; for (const c of cards) { const k = mem[c.dataset.id]; if (k) { if (seen[k] && !up.length) { pick = seen[k]; break; } seen[k] = c; } } }
    if (!pick) pick = cards.find((c) => !mem[c.dataset.id]) || cards[0];
    pick.click();
    await sleep(wait);
    T.$$('.card').forEach((c) => { const f = c.querySelector('.front'); if (f && f.innerHTML) mem[c.dataset.id] = f.innerHTML; });
    if (T.$('#modal .result')) return true;
    await sleep(wait);
  }
  return Boolean(T.$('#modal .result'));
}

(async () => {
  console.log('1) açılış ve ana sayfa');
  const A = tab('A');
  await sleep(300);
  assert(A.$('#m-camp'), 'ana sayfa çizildi');
  assert(A.$('.hero h1').textContent === 'Hafıza Kartları', 'Türkçe başlık');
  assert(A.document.title === 'Hafıza Kartları', 'sayfa başlığı');

  console.log('2) pencereler');
  A.click('#l-help'); assert(A.$('#modal .help-list'), 'nasıl oynanır'); A.click('#modal [data-close]');
  A.click('#l-ach'); assert(A.$$('#modal .ach .a').length === 16, '16 başarım listelendi'); A.click('#modal [data-close]');
  A.click('#l-lb'); await sleep(50); assert(A.$('#lb').textContent.length > 0, 'skor tablosu (yerel not)'); A.$$('#modal [data-lb]')[2].click(); await sleep(50); assert(A.$('#modal [data-lb="klasik-6x6"]').getAttribute('aria-pressed') === 'true', 'tablo sekmesi'); A.click('#modal [data-close]');
  A.click('#cfg'); assert(A.$('#s-lang'), 'ayarlar');
  A.$('#s-name').value = 'Ayşe'; A.click('#s-name-save'); await sleep(50);
  assert(A.$('#me-name').textContent === 'Ayşe', 'misafir adı kaydedildi');
  A.click('[data-mo="reduced"]'); assert(A.document.documentElement.classList.contains('rm'), 'azaltılmış hareket'); A.click('[data-mo="auto"]');
  const lang = A.$('#s-lang'); lang.value = 'en'; lang.change(); await sleep(120);
  assert(A.$('.hero h1').textContent === 'Memory Cards', 'İngilizceye geçti');
  A.$('#s-lang').value = 'tr'; A.$('#s-lang').change(); await sleep(120);
  assert(A.$('.hero h1').textContent === 'Hafıza Kartları', 'Türkçeye döndü');
  A.click('#modal [data-close]');

  console.log('3) kampanya');
  A.click('#m-camp');
  assert(A.$$('.lvl').length === 36, '36 seviye düğmesi');
  assert(A.$$('.lvl').filter((b) => !b.disabled).length === 1, 'yalnız ilk seviye açık');
  A.click('.lvl.cur');
  await sleep(100);
  assert(A.$$('.card').length === 6, 'seviye 1-1: 6 kart');
  await sleep(2700); // ezber süresi
  assert(await playBoard(A), 'seviye 1-1 bitti');
  assert(/Tebrikler/.test(A.$('#modal').textContent), 'kazanma penceresi');
  await sleep(1300);
  assert(A.$$('.bigstars .s.on').length >= 1, 'yıldızlar yandı');
  click(A, '#r-next'); await sleep(100);
  assert(A.$$('.card').length === 8, 'sonraki seviye 1-2: 8 kart');
  A.click('#g-back'); assert(A.$('#p-res'), 'duraklat penceresi'); A.click('#p-menu'); await sleep(50);
  assert(A.$$('.lvl').filter((b) => !b.disabled).length === 2, 'ikinci seviye açıldı');
  const savedA = A.win.CaYaGame.storage.get('save:progress');
  assert(savedA && savedA.progress['c1-1'].stars >= 1, 'ilerleme kaydedildi');
  A.click('[data-go="home"]');

  console.log('4) günlük bulmaca');
  A.click('#m-daily'); await sleep(80);
  assert(A.$$('.card').length >= 24, 'günlük tahta çizildi');
  assert(A.$('#h-time'), 'süre göstergesi');
  assert(await playBoard(A, { maxSteps: 600, wait: 25 }), 'günlük bulmaca bitti');
  await sleep(100);
  const won = /Tebrikler/.test(A.$('#modal').textContent);
  console.log('    sonuç:', won ? 'kazandı' : 'süre doldu');
  click(A, '#r-menu'); await sleep(50);
  if (won) assert(/Bugün çözüldü/.test(A.$('#m-daily').textContent), 'günlük kartı çözüldü diyor');

  console.log('5) serbest oyun (üçlü, özel kartlar, mekanikler)');
  A.click('#m-free');
  A.click('[data-size="3x4"]'); A.click('[data-set="3"]');
  ['shuffle', 'shift', 'rotate', 'specials'].forEach((k) => { const c = A.$(`[data-tog="${k}"]`); c.checked = true; c.change(); });
  A.click('#go'); await sleep(80);
  assert(A.$$('.card').length === 12, '3×4 üçlü');
  assert(await playBoard(A, { maxSteps: 600, wait: 20 }), 'serbest oyun bitti');
  click(A, '#r-menu'); await sleep(30);

  console.log('6) aynı cihazda 3 kişi');
  A.click('[data-go="home"]'); A.click('#m-multi'); A.click('[data-n="3"]');
  assert(A.$$('[data-name]').length === 3, '3 isim alanı');
  A.click('[data-lsize="4x4"]'); A.click('#lgo'); await sleep(80);
  assert(A.$$('.pl').length === 3, 'oyuncu çubuğu');
  assert(A.$$('.pl.on').length === 1, 'sıra göstergesi');
  assert(await playBoard(A, { maxSteps: 1500, wait: 25 }), 'çok oyunculu oyun bitti');
  await sleep(50);
  assert(/kazandı|Berabere/.test(A.$('#modal').textContent), 'kazanan ilan edildi');
  click(A, '#r-menu'); await sleep(30);

  console.log('7) çevrimiçi: iki sekme, gerçek SDK deneme odası');
  const B = tab('B');
  await sleep(300);
  A.click('[data-go="home"]'); A.click('#m-multi'); A.click('#ogo'); await sleep(500);
  assert(A.$('.code') && A.$('.code').textContent === 'LOCAL', 'A odada (LOCAL)');
  B.click('#m-multi'); B.click('#ogo'); await sleep(2600);
  assert(A.$$('.lobby-players .pl').length === 2, 'A iki oyuncu görüyor');
  assert(B.$$('.lobby-players .pl').length === 2, 'B iki oyuncu görüyor');
  const hostTab = A.win.CaYaGame.rooms.isHost ? A : B; const guest = hostTab === A ? B : A;
  console.log('    kurucu:', hostTab.name);
  hostTab.click('[data-osize="4x4"]'); await sleep(200);
  hostTab.click('#o-start'); await sleep(500);
  assert(hostTab.$$('.card').length === 16 && guest.$$('.card').length >= 16, 'iki sekmede tahta');
  // kapalı kartların sembolü misafirin sayfasında yok
  assert(guest.$$('.card').every((c) => !c.classList.contains('up') ? !c.querySelector('.front').innerHTML : true), 'misafir kapalı kartları göremiyor');
  // sırayla oyna: sırası olan sekme tıklar
  let guard = 0;
  const memo = {};
  while (guard++ < 300) {
    if (hostTab.$('#modal .result') && guest.$('#modal .result')) break;
    const turnTab = [hostTab, guest].find((T) => { const on = T.$('.pl.on'); return on && /\(Sen\)/.test(on.textContent); });
    if (!turnTab) { await sleep(150); continue; }
    const avail = turnTab.$$('.card').filter((c) => !c.classList.contains('matched') && !c.classList.contains('up') && !c.classList.contains('gone'));
    const up = turnTab.$$('.card.up');
    if (!avail.length) { await sleep(150); continue; }
    let pick = null;
    if (up.length) { const s = up[0].querySelector('.front').innerHTML; pick = avail.find((c) => memo[c.dataset.id] === s); }
    else { const seen = {}; for (const c of avail) { const k = memo[c.dataset.id]; if (k) { if (seen[k]) { pick = seen[k]; break; } seen[k] = c; } } }
    if (!pick) pick = avail.find((c) => !memo[c.dataset.id]) || avail[0];
    pick.click();
    await sleep(180);
    [hostTab, guest].forEach((T) => T.$$('.card').forEach((c) => { const f = c.querySelector('.front'); if (f && f.innerHTML) memo[c.dataset.id] = f.innerHTML; }));
    if (turnTab.$$('.card.up').length >= 2) await sleep(1100);
  }
  await sleep(900);
  assert(hostTab.$('#modal .result') && guest.$('#modal .result'), 'iki sekmede de oyun bitti');
  const hs = hostTab.$$('.pl b').map((b) => b.textContent).join(','); const gs = guest.$$('.pl b').map((b) => b.textContent).join(',');
  assert(hs === gs, 'skorlar iki sekmede aynı: ' + hs);
  hostTab.click('#r-again'); await sleep(600);
  assert(hostTab.$('#o-start'), 'kurucu lobiye döndü');
  assert(guest.$('.lobby-players'), 'misafir lobiye döndü');

  console.log('8) çevrimiçi: misafir sayfayı yenileyip geri gelir, aynı oyuncu olarak oynar');
  hostTab.click('#o-start'); await sleep(500);
  assert(guest.$$('.card').length >= 16, 'yeni oyun başladı');
  // kurucu bilerek kaçırır: sıra misafire geçer
  const hcards = hostTab.$$('.card');
  hcards[0].click(); await sleep(150);
  const f0 = hcards[0].querySelector('.front').innerHTML;
  const other = hcards.find((c) => c !== hcards[0] && memo[c.dataset.id] && memo[c.dataset.id] !== f0) || hcards[1];
  other.click(); await sleep(150);
  if (hostTab.$$('.card.matched').length) { console.log('    (şans eseri eşleşti, sıra kurucuda kaldı)'); }
  await sleep(1300);
  const gName = guest.win.CaYaGame.player.name;
  const gId = guest.win.CaYaGame.rooms.me;
  guest.win.CaYaGame.rooms.leave(); // sekme kapandı / sayfa değişti
  await sleep(400);
  assert(/bağlantı|koptu|disconnected/i.test(hostTab.$('#h-players').textContent) || hostTab.$$('.pl').length === 2, 'kurucu oyunu sürdürüyor');
  const back = tab('B2', { sessionStorage: guest.ss, localStorage: guest.ls });
  await sleep(300);
  assert(back.win.CaYaGame.rooms.me === gId || back.win.CaYaGame.player.id === gId, 'geri gelen aynı oyuncu kimliğinde');
  back.click('#m-multi'); back.click('#ogo'); await sleep(2600);
  assert(back.$$('.card').length >= 16, 'geri gelen oyuncu süren oyunu görüyor');
  assert(!/ayrıldı/.test(back.$('#h-players').textContent), 'ayrıldı sayılmadı');
  // sıra kimdeyse oynasın; misafirin sırası gelince geri gelen sekme oynayabilmeli
  let played = false;
  for (let k = 0; k < 40 && !played; k++) {
    const on = back.$('.pl.on');
    if (on && /\(Sen\)/.test(on.textContent)) {
      const before = hostTab.$$('.card.up').length + hostTab.$$('.card.matched').length;
      const c = back.$$('.card').find((x) => !x.classList.contains('matched') && !x.classList.contains('up'));
      c.click(); await sleep(400);
      const after = hostTab.$$('.card.up').length + hostTab.$$('.card.matched').length;
      played = after > before;
      break;
    }
    const hon = hostTab.$('.pl.on');
    if (hon && /\(Sen\)/.test(hon.textContent)) { const a1 = hostTab.$$('.card').filter((x) => !x.classList.contains('matched') && !x.classList.contains('up')); a1[0].click(); await sleep(120); a1[1].click(); await sleep(1300); }
    else await sleep(300);
  }
  assert(played, 'geri gelen oyuncu sırası gelince kart çevirebildi (kurucu kabul etti)');
  const guest2 = back;

  console.log('9) çevrimiçi: misafir oyun ortasında ayrılır ve dönmez');
  await sleep(1500);
  guest2.win.CaYaGame.rooms.leave(); await sleep(31500);
  assert(hostTab.$('#modal .result'), 'kurucuda oyun bitti (tek kişi kaldı)');
  assert(/ayrıldı/.test(hostTab.$('#modal').textContent), 'ayrılan oyuncu işaretli');

  console.log('\nKonsol hataları:', errors.length ? errors : 'yok');
  process.exit(errors.length ? 1 : 0);
})().catch((e) => { console.error(e); console.log('Konsol hataları:', errors); process.exit(1); });
function click(T, s) { T.click(s); }
