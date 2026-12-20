'use strict';
/* cayagame.json'u game.cayadev.com'un kendi denetleyicisiyle doğrular (GameCaYaDev-System deposu).
   Depo yanında değilse yolu verin: CAYAGAME_SYSTEM=/yol/GameCaYaDev-System npm test */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.join(__dirname, '..');
const candidates = [process.env.CAYAGAME_SYSTEM, path.join(ROOT, '..', 'GameCaYaDev-System'), path.join(ROOT, '..', 'gamecayadev-system')].filter(Boolean);
const sys = candidates.find((p) => fs.existsSync(path.join(p, 'src', 'games', 'manifest.js')));

test('cayagame.json içe aktarma denetiminden hatasız ve uyarısız geçer', { skip: sys ? false : 'GameCaYaDev-System bulunamadı (CAYAGAME_SYSTEM)' }, () => {
  const { validate, flattenMessages, coverage } = require(path.join(sys, 'src', 'games', 'manifest.js'));
  const input = JSON.parse(fs.readFileSync(path.join(ROOT, 'cayagame.json'), 'utf8'));
  const r = validate(input, { hasFile: (p) => fs.existsSync(path.join(ROOT, p)) });
  assert.deepEqual(r.errors, []);
  assert.deepEqual(r.warnings, []);
  assert.equal(r.manifest.id, 'hafiza-kartlari');
  assert.equal(r.manifest.multiplayer.maxPlayers, 4);
  const msgs = {};
  for (const l of r.manifest.languages.supported) msgs[l] = flattenMessages(JSON.parse(fs.readFileSync(path.join(ROOT, 'locales', l + '.json'), 'utf8')));
  const cov = coverage(msgs, 'tr');
  assert.equal(cov.en.percent, 100);
});
