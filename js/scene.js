/* Hafıza Kartları: menünün canlı sahnesi. Yeşil masada dizili kartlar kendi kendine çevrilir, eşler bulunur, sonra kartlar toplanıp yeniden dağıtılır. */
(function (global) {
  'use strict';
  const HK = global.HK; const { Iso, rrect, ease, loop, region } = global.Sahne3;
  const TABLE = '#1f6b4a'; const EDGE = '#cdbf9f'; const W = 1; const H = 1.28; const T = 0.07; const GAP = 0.18; const COLS = 4; const ROWS = 4;
  const SET = ['space/rocket', 'nature/ladybug', 'sea/fish', 'fruit/strawberry', 'space/planet', 'sea/octopus', 'nature/tulip', 'fruit/watermelon'];
  const shade = (hex) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.72).toString(16).padStart(2, '0')).join('');

  function create(canvas, still) {
    const I = new Iso(canvas); const face = rrect(W, H, 0.1); const imgs = {}; let back = 'cayadev'; let shown = false; let st = null;
    const L = loop(canvas, draw, still);
    const once = () => { if (shown && !L.running) L.once(); };
    global.addEventListener('resize', once);
    function img(key, svg) { if (!imgs[key]) { const i = new Image(); i.onload = once; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg width="256" height="' + (key[0] === '#' ? 328 : 256) + '" ')); imgs[key] = i; } return imgs[key]; }
    const slot = (i) => [((i % COLS) - (COLS - 1) / 2) * (W + GAP), (Math.floor(i / COLS) - (ROWS - 1) / 2) * (H + GAP)];
    function deal() {
      const list = SET.concat(SET).map((s, i) => ({ s, k: Math.random() + i * 0 })).sort((a, b) => a.k - b.k);
      st = { t: 0, wait: 1.6, known: new Set(), up: [], phase: 'play', cards: list.map((c, i) => ({ s: c.s, i, a: 0, to: 0, p: slot(i), from: slot(i), at: 1, hop: 0, done: false })) };
      const [x, y] = [st.cards[5], st.cards.find((c) => c !== st.cards[5] && c.s === st.cards[5].s)]; [x, y].forEach((c) => { c.a = c.to = 1; c.done = true; }); // sahne kapalı kartlarla açılmaz
      const z = st.cards.find((c) => !c.done && c.i > 7) || st.cards[0]; z.a = z.to = 1; st.up = [z]; st.known.add(z);
    }
    function pick() {
      const open = st.cards.filter((c) => !c.done && !st.up.includes(c)); if (!open.length) return null;
      if (st.up.length) { const mate = open.find((c) => c.s === st.up[0].s); if (mate && (st.known.has(mate) || Math.random() < 0.45)) return mate; }
      const fresh = open.filter((c) => !st.known.has(c)); const from = fresh.length ? fresh : open; return from[Math.floor(Math.random() * from.length)];
    }
    function step(dt) {
      st.t += dt;
      for (const c of st.cards) { if (c.a !== c.to) { const d = Math.sign(c.to - c.a); c.a += d * dt / 0.55; if ((c.to - c.a) * d <= 0) c.a = c.to; } if (c.hop > 0) c.hop = Math.max(0, c.hop - dt / 0.45); if (c.at < 1) c.at = Math.min(1, c.at + dt / 0.6); }
      st.wait -= dt; if (st.wait > 0) return;
      if (st.phase === 'judge') {
        const [a, b] = st.up; st.up = []; st.phase = 'play';
        if (a.s === b.s) { a.done = b.done = true; a.hop = b.hop = 1; st.wait = 0.9; if (st.cards.every((c) => c.done)) { st.phase = 'close'; st.wait = 2.6; } } else { a.to = b.to = 0; st.wait = 1; }
      } else if (st.phase === 'close') { st.cards.forEach((c) => { c.to = 0; }); st.phase = 'mix'; st.wait = 0.9; } else if (st.phase === 'mix') {
        const ord = st.cards.map((c, i) => i).sort(() => Math.random() - 0.5); st.cards.forEach((c, i) => { c.from = c.p; c.i = ord[i]; c.p = slot(c.i); c.at = 0; c.done = false; }); st.known.clear(); st.phase = 'play'; st.wait = 1.2;
      } else { const c = pick(); if (!c) return; c.to = 1; st.known.add(c); st.up.push(c); if (st.up.length === 2) { st.phase = 'judge'; st.wait = 1.15; } else st.wait = 0.75; }
    }
    /** Tek kart: th 0 kapalı, 1 açık. */
    function card(sym, x, y, z, th, turn) {
      const a = ease(th) * Math.PI; const ct = Math.cos(turn || 0); const sn = Math.sin(turn || 0); const ca = Math.cos(a); const sa = Math.sin(a);
      const U = [ca * ct, ca * sn, sa]; const V = [-sn, ct, 0]; let N = [-sa * ct, -sa * sn, ca]; const up = N[0] * I.si + N[1] * I.co + N[2] * I.k / I.up > 0;
      if (!up) N = N.map((v) => -v); const O = [x - N[0] * T / 2, y - N[1] * T / 2, z + T / 2 + Math.abs(sa) * W / 2 - N[2] * T / 2];
      const p = sym.split('/'); const fc = p[0] === '@' ? '#4b2382' : HK.icons.THEMES[p[0]].face[0];
      I.shadow(face, [x, y, z + Math.abs(sa) * W / 2 + T], U, V, z, 0.25); I.solid(face, O, U, V, N, T, up ? '#f6ecd8' : fc, up ? EDGE : shade(fc));
      const F = O.map((v, i) => v + N[i] * T); const c = I.c; const m = up ? img('#' + back, HK.icons.BACKS[back]) : img(sym, HK.icons.svg(p[0] === '@' ? 'space' : p[0], p[1])); if (!m.complete || !m.naturalWidth) return;
      if (up) { I.plane(F, U, V); c.save(); c.clip(face); c.drawImage(m, -W / 2, -H / 2, W, H); c.restore(); } else { I.plane(F, U.map((v) => -v), V); c.drawImage(m, -0.39, -0.39, 0.78, 0.78); }
    }
    function draw(now, dt) {
      if (!st) deal(); if (dt) step(dt); I.resize(); const R = region(I.w, I.h);
      I.s = R.phone ? R.w / 4.9 : Math.min(R.w / 4.5, R.h / 4.75); I.ox = R.x + Math.sin(now * 0.21) * 4 + (R.phone ? 0 : I.s * 0.2); I.oy = R.y + Math.cos(now * 0.17) * 4 + (R.phone ? I.s * 0.25 : 0); I.clear(TABLE);
      const list = st.cards.map((c) => { const e = ease(c.at); const x = c.from[0] + (c.p[0] - c.from[0]) * e; const y = c.from[1] + (c.p[1] - c.from[1]) * e; const mv = c.at < 1 ? Math.sin(c.at * Math.PI) * (0.1 + (c.i % 5) * 0.09) : 0; return { c, x, y, z: mv + Math.sin(c.hop * Math.PI) * 0.35 }; });
      list.sort((a, b) => (a.z + (a.c.a % 1 ? 1 : 0)) - (b.z + (b.c.a % 1 ? 1 : 0)) || a.y - b.y || a.x - b.x).forEach((o) => card(o.c.s, o.x, o.y, o.z, o.c.a));
    }
    return { show(on) { shown = on; canvas.hidden = !on; if (on) L.start(); else L.stop(); }, back(b) { back = b; once(); }, get iso() { return I; }, card, TABLE };
  }
  HK.scene = { create };
})(window);
