'use strict';
// Testlerde tarayıcı dosyaları Node'da da yüklenir (HK ad alanı globalThis üzerinde).
const rng = require('../js/rng.js');
const engine = require('../js/engine.js');
const levels = require('../js/levels.js');
const icons = require('../js/icons.js');
const online = require('../js/online.js');

/** Kusursuz oyuncu: her seti tek hamlede eşleştirir (motorun iç durumunu okur). */
function solve(eng, opts = {}) {
  const s = eng.state;
  let guard = 0;
  while (s.phase === 'play' && guard++ < 500) {
    const left = s.cards.filter((c) => c.st === 'down' && c.kind !== 'bomb' && c.kind !== 'joker');
    const key = s.cards.find((c) => c.kind === 'key' && c.st === 'down');
    const target = key || left.find((c) => !c.locked);
    if (!target) {
      const j = s.cards.find((c) => c.kind === 'joker' && c.st === 'down');
      if (j) { eng.flip(j.id); continue; }
      break;
    }
    const group = s.cards.filter((c) => c.set === target.set && c.st === 'down');
    for (const c of group) { const ev = eng.flip(c.id); if (opts.onEvents) opts.onEvents(ev); if (s.phase !== 'play') break; }
    if (s.pending) eng.resolve();
  }
  return s.result;
}
module.exports = { rng, engine, levels, icons, online, solve };
