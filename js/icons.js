/* Hafıza Kartları: kart yüzleri ve arkaları. Bütün ikonlar bu oyun için elle çizildi (64×64 SVG). Dış dosya yok. */
(function (g) {
  'use strict';
  var HK = g.HK = g.HK || {};
  var K = '#1b2333';
  var OL = ' stroke="' + K + '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
  function n(v) { return Math.round(v * 100) / 100; }
  function C(x, y, r, f) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + OL + '/>'; }
  function c(x, y, r, f, o) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (o ? ' opacity="' + o + '"' : '') + '/>'; }
  function E(x, y, rx, ry, f) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + OL + '/>'; }
  function e(x, y, rx, ry, f, o) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + (o ? ' opacity="' + o + '"' : '') + '/>'; }
  function B(x, y, w, h, r, f) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + f + '"' + OL + '/>'; }
  function b(x, y, w, h, r, f, o) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + f + '"' + (o ? ' opacity="' + o + '"' : '') + '/>'; }
  function P(d, f) { return '<path d="' + d + '" fill="' + f + '"' + OL + '/>'; }
  function p(d, f, o) { return '<path d="' + d + '" fill="' + f + '"' + (o ? ' opacity="' + o + '"' : '') + '/>'; }
  /** Yalnız çizgi: renkli çizginin altında koyu kenar. */
  function S(d, col, w) { return '<path d="' + d + '" fill="none" stroke="' + K + '" stroke-width="' + (w + 2.4) + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function s(d, col, w, o) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (o ? ' opacity="' + o + '"' : '') + '/>'; }
  function G(tr, inner) { return '<g transform="' + tr + '">' + inner + '</g>'; }
  function starPts(cx, cy, R1, R2, k, rot) {
    var d = ''; rot = rot || -90;
    for (var i = 0; i < k * 2; i++) {
      var a = (rot + i * 180 / k) * Math.PI / 180; var r = i % 2 ? R2 : R1;
      d += (i ? 'L' : 'M') + n(cx + r * Math.cos(a)) + ' ' + n(cy + r * Math.sin(a));
    }
    return d + 'Z';
  }
  function polyPts(cx, cy, r, k, rot) {
    var d = ''; rot = rot || -90;
    for (var i = 0; i < k; i++) { var a = (rot + i * 360 / k) * Math.PI / 180; d += (i ? 'L' : 'M') + n(cx + r * Math.cos(a)) + ' ' + n(cy + r * Math.sin(a)); }
    return d + 'Z';
  }
  /** Parlaklık: sol üstte yumuşak beyaz leke. */
  function shine(x, y, rx, ry) { return e(x, y, rx, ry, '#ffffff', 0.55); }

  // ------------------------------------------------------------------ Uzay
  var space = {
    rocket: P('M26 44L14 50L18 38L24 32Z', '#ef4444') + P('M38 44L50 50L46 38L40 32Z', '#ef4444') +
      P('M27 46L32 59L37 46Z', '#f97316') + p('M29.5 46L32 54L34.5 46Z', '#fde047') +
      P('M32 5C42 13 44 28 41 46L23 46C20 28 22 13 32 5Z', '#f8fafc') + P('M32 5C36.5 8.5 39 13 40.2 17L23.8 17C25 13 27.5 8.5 32 5Z', '#ef4444') +
      C(32, 28, 5.5, '#60a5fa') + shine(30.5, 26.5, 2, 1.4) + b(30.5, 38, 3, 6, 1.5, '#cbd5e1'),
    planet: s('M8 38C6 31 24 24 40 22C52 20 59 23 56 29', '#fde68a', 4) +
      C(32, 32, 15, '#f59e0b') + s('M19 27C25 29 39 28 45 25', '#b45309', 2.4) + s('M18 35C26 37 38 37 46 33', '#fbbf24', 3) + shine(26, 24, 4, 2.5) +
      S('M8 38C10 44 30 44 44 40C52 37.5 57 33 56 29', '#fde68a', 4),
    moon: P('M39 10C25 10 14 20 14 33C14 46 25 55 38 53C29 49 25 41 25 32C25 23 30 15 39 10Z', '#facc15') +
      c(21, 26, 2.2, '#eab308') + c(19, 38, 3, '#eab308') + c(26, 46, 1.8, '#eab308') + P(starPts(46, 30, 7, 3, 4, 0), '#fef3c7') + P(starPts(44, 46, 4.5, 2, 4, 0), '#fef3c7'),
    star: P(starPts(32, 34, 25, 11, 5), '#facc15') + p(starPts(32, 34, 13, 6, 5), '#fde68a') + shine(26, 25, 3, 2),
    comet: S('M36 26L10 48', '#93c5fd', 6) + S('M40 32L18 56', '#c4b5fd', 4) + S('M32 22L14 34', '#a5f3fc', 3) +
      C(43, 23, 11, '#e0f2fe') + c(43, 23, 6, '#ffffff') + shine(39, 19, 3, 2),
    ufo: p('M22 40L14 58L50 58L42 40Z', '#fde047', 0.55) + P('M21 30C21 15 43 15 43 30Z', '#a5f3fc') + shine(28, 21, 3, 2) +
      E(32, 33, 25, 8, '#94a3b8') + e(32, 31, 18, 3, '#cbd5e1') + C(17, 34, 2.2, '#facc15') + C(32, 37, 2.2, '#f87171') + C(47, 34, 2.2, '#4ade80'),
    astronaut: B(19, 45, 26, 10, 5, '#cbd5e1') + C(32, 30, 20, '#f8fafc') + P('M16 29C16 17 48 17 48 29C48 39 16 39 16 29Z', '#1e3a8a') +
      p('M21 25C24 20 30 20 33 21C27 22 24 25 22 29Z', '#93c5fd', 0.9) + c(40, 33, 1.8, '#60a5fa') + C(10, 30, 3, '#ef4444') + C(54, 30, 3, '#ef4444'),
    satellite: S('M22 32L42 32', '#94a3b8', 3) + B(5, 23, 16, 18, 2, '#2563eb') + s('M5 32L21 32M13 23L13 41', '#93c5fd', 1.4) +
      B(43, 23, 16, 18, 2, '#2563eb') + s('M43 32L59 32M51 23L51 41', '#93c5fd', 1.4) + B(25, 22, 14, 20, 3, '#e2e8f0') +
      S('M32 22L32 13', '#94a3b8', 2) + C(32, 11, 3, '#ef4444') + c(32, 32, 3, '#fbbf24'),
    sun: P(starPts(32, 32, 28, 18, 12), '#fb923c') + C(32, 32, 15, '#facc15') + shine(27, 26, 4, 2.6) + c(27, 34, 1.6, '#b45309') + c(37, 34, 1.6, '#b45309') + s('M27 39C30 41.5 34 41.5 37 39', '#b45309', 1.8),
    alien: S('M24 14L20 5', '#4ade80', 2) + S('M40 14L44 5', '#4ade80', 2) + C(20, 5, 2.6, '#facc15') + C(44, 5, 2.6, '#facc15') +
      P('M32 11C46 11 51 22 49 32C47 44 39 55 32 55C25 55 17 44 15 32C13 22 18 11 32 11Z', '#4ade80') +
      G('rotate(25 24 31)', E(24, 31, 6.5, 4.5, '#111827')) + G('rotate(-25 40 31)', E(40, 31, 6.5, 4.5, '#111827')) + c(22, 30, 1.6, '#ffffff') + c(38, 30, 1.6, '#ffffff') +
      s('M28 45C30 46.5 34 46.5 36 45', K, 2),
    telescope: S('M26 40L16 58M30 40L32 58M34 40L46 58', '#78716c', 2.4) +
      G('rotate(-28 32 30)', B(10, 24, 34, 12, 3, '#8b5cf6') + B(44, 22, 10, 16, 2, '#c4b5fd') + B(5, 26, 7, 8, 1.5, '#6d28d9') + b(16, 26, 20, 2.5, 1.2, '#ffffff', 0.4)) + C(30, 38, 3.2, '#475569'),
    earth: C(32, 32, 21, '#3b82f6') + P('M20 17C26 16 30 20 28 25C26 29 20 28 18 33C16 37 14 34 13 30C13 24 16 19 20 17Z', '#22c55e') +
      P('M38 26C44 24 50 28 51 34C52 40 48 46 43 47C40 44 42 40 38 38C34 36 34 28 38 26Z', '#22c55e') + P('M24 44C28 43 31 46 30 50C27 51 23 49 22 47Z', '#22c55e') + shine(24, 19, 5, 2.4),
    blackhole: E(32, 32, 27, 9, '#f97316') + e(32, 32, 20, 5.5, '#fde68a') + C(32, 31, 12, '#1e1b4b') + c(32, 31, 7, '#000000') +
      s('M8 30C14 22 50 22 56 30', '#fb923c', 2.5, 0.9) + s('M6 34C14 44 50 44 58 34', '#c2410c', 2, 0.8),
    galaxy: c(32, 32, 24, '#7c3aed', 0.18) + S('M32 32C38 26 46 30 44 38C42 48 26 50 20 40C14 30 22 16 36 15C46 14 54 22 55 30', '#a78bfa', 3.2) +
      S('M32 32C26 38 18 34 20 26C22 16 38 14 44 24C50 34 42 48 28 49C18 50 10 42 9 34', '#f472b6', 3.2) + C(32, 32, 4.5, '#ffffff') + c(50, 14, 1.6, '#fde68a') + c(12, 50, 1.4, '#fde68a') + c(52, 50, 1.2, '#fde68a'),
    meteor: S('M38 30L56 8M34 26L46 6M42 34L58 20', '#fb923c', 4) +
      P('M20 24C28 20 38 24 42 32C46 42 38 54 28 54C18 54 10 46 11 36C12 29 15 26 20 24Z', '#78716c') +
      c(24, 36, 4, '#57534e') + c(33, 44, 3, '#57534e') + c(33, 32, 2.4, '#57534e') + shine(20, 31, 3, 2),
    constellation: s('M10 44L22 34L34 38L44 22L56 16M34 38L40 52L54 50', '#60a5fa', 2.2) +
      P(starPts(10, 44, 5, 2.2, 4, 0), '#fde68a') + P(starPts(22, 34, 4, 1.8, 4, 0), '#fde68a') + P(starPts(34, 38, 5.5, 2.4, 4, 0), '#facc15') +
      P(starPts(44, 22, 4.5, 2, 4, 0), '#fde68a') + P(starPts(56, 16, 5, 2.2, 4, 0), '#facc15') + P(starPts(40, 52, 4, 1.8, 4, 0), '#fde68a') + P(starPts(54, 50, 4.5, 2, 4, 0), '#fde68a'),
    mars: C(32, 32, 20, '#ef4444') + p('M14 36C22 34 26 40 34 38C42 36 46 42 51 40C49 48 41 52 32 52C23 52 16 46 14 36Z', '#b91c1c', 0.6) +
      C(24, 26, 4, '#dc2626') + C(40, 40, 3, '#dc2626') + C(40, 22, 2.2, '#dc2626') + shine(24, 18, 5, 2.4),
    radar: S('M32 38L22 56M32 38L42 56M18 56L46 56', '#64748b', 2.6) +
      G('rotate(-30 32 26)', P('M12 24C12 38 52 38 52 24Z', '#e2e8f0') + e(32, 24, 20, 3.5, '#94a3b8')) + S('M33 25L44 9', '#64748b', 2) + C(45, 8, 3, '#ef4444') +
      s('M50 6C54 8 56 12 56 16M48 2C55 4 60 10 60 17', '#60a5fa', 2),
  };

  // ------------------------------------------------------------------ Doğa
  var nature = {
    leaf: P('M12 52C10 30 24 12 54 10C54 36 38 52 12 52Z', '#22c55e') + s('M12 52C22 40 34 28 46 18M24 40L22 30M30 34L38 34M36 28L36 20', '#15803d', 2.2) + shine(40, 18, 4, 2),
    flower: S('M32 40L32 58', '#16a34a', 3) + G('rotate(0 32 26)', E(32, 13, 7, 9, '#f472b6')) + G('rotate(72 32 26)', E(32, 13, 7, 9, '#f472b6')) +
      G('rotate(144 32 26)', E(32, 13, 7, 9, '#f472b6')) + G('rotate(216 32 26)', E(32, 13, 7, 9, '#f472b6')) + G('rotate(288 32 26)', E(32, 13, 7, 9, '#f472b6')) +
      C(32, 26, 7, '#facc15') + c(30, 24, 2, '#ffffff', 0.7) + P('M32 50C26 44 18 46 16 50C22 54 28 52 32 50Z', '#22c55e'),
    pine: B(28, 46, 8, 12, 2, '#92400e') + P('M32 4L48 26L40 26L52 40L38 40L46 50L18 50L26 40L12 40L24 26L16 26Z', '#16a34a') + p('M32 9L40 22L33 21Z', '#4ade80', 0.8) + C(32, 4, 2.6, '#facc15'),
    mushroom: B(24, 34, 16, 22, 6, '#fef3c7') + P('M8 36C8 18 20 8 32 8C44 8 56 18 56 36Z', '#ef4444') +
      C(22, 20, 4, '#ffffff') + C(38, 16, 3, '#ffffff') + C(45, 28, 3.6, '#ffffff') + C(17, 31, 2.4, '#ffffff') + C(31, 29, 2.6, '#ffffff'),
    cloud: P('M16 42C8 42 6 32 13 29C12 20 22 15 29 20C32 12 46 12 48 22C56 22 59 32 54 37C52 41 48 42 46 42Z', '#e0f2fe') +
      S('M20 48L17 56M32 48L29 56M44 48L41 56', '#38bdf8', 2.6) + shine(24, 24, 4, 2),
    drop: P('M32 6C40 20 50 30 50 40C50 51 42 58 32 58C22 58 14 51 14 40C14 30 24 20 32 6Z', '#38bdf8') + p('M22 38C22 32 25 27 28 24C26 31 26 37 28 44C25 44 22 42 22 38Z', '#ffffff', 0.7),
    butterfly: P('M30 30C22 14 8 12 6 20C4 30 16 34 30 34Z', '#a855f7') + P('M34 30C42 14 56 12 58 20C60 30 48 34 34 34Z', '#a855f7') +
      P('M30 34C18 36 10 44 14 50C18 56 28 46 30 38Z', '#f472b6') + P('M34 34C46 36 54 44 50 50C46 56 36 46 34 38Z', '#f472b6') +
      c(16, 22, 3, '#fde68a') + c(48, 22, 3, '#fde68a') + B(29.5, 24, 5, 24, 2.5, '#1f2937') + S('M30 25L24 14M34 25L40 14', K, 1),
    ladybug: E(32, 36, 19, 19, '#ef4444') + s('M32 18L32 55', K, 2.4) + P('M20 20C22 10 42 10 44 20C40 24 24 24 20 20Z', '#1f2937') +
      c(23, 33, 4, '#1f2937') + c(41, 33, 4, '#1f2937') + c(25, 46, 3.2, '#1f2937') + c(39, 46, 3.2, '#1f2937') + c(27, 15, 2, '#ffffff') + c(37, 15, 2, '#ffffff') + shine(24, 26, 3, 1.6),
    snail: P('M6 50C6 46 10 44 16 44L48 44C54 44 58 40 56 34L60 34C62 44 56 52 46 52L10 52C7 52 6 51 6 50Z', '#fcd34d') +
      C(32, 32, 15, '#f97316') + s('M32 32C35 30 35 26 32 25C28 24 25 28 26 32C27 38 35 40 39 35C43 29 39 21 32 20', '#9a3412', 2.4) +
      S('M52 36L50 26M56 36L58 26', '#fcd34d', 2) + c(50, 25, 1.8, K) + c(58, 25, 1.8, K),
    cactus: P('M18 46L46 46L42 58L22 58Z', '#ea580c') + B(26, 12, 12, 36, 6, '#16a34a') + P('M26 32L18 32C14 32 13 30 13 26L13 20C13 17 18 17 18 20L18 26L26 26Z', '#16a34a') +
      P('M38 28L46 28C50 28 51 26 51 22L51 16C51 13 46 13 46 16L46 22L38 22Z', '#16a34a') + s('M30 18L30 22M34 26L34 30M30 34L30 38', '#bbf7d0', 1.6) + C(32, 11, 3, '#f472b6'),
    tulip: S('M32 36L32 58', '#16a34a', 3) + P('M32 52C24 44 16 44 12 48C18 54 26 54 32 52Z', '#22c55e') +
      P('M18 16L25 22L32 12L39 22L46 16L46 28C46 36 40 40 32 40C24 40 18 36 18 28Z', '#e11d48') + p('M32 12L38 22L32 28L26 22Z', '#fb7185', 0.8),
    mountain: P('M4 54L24 18L34 34L42 24L60 54Z', '#64748b') + P('M24 18L30 29L26 27L22 31L19 27Z', '#f8fafc') + P('M42 24L48 34L45 33L42 36L39 32Z', '#f8fafc') +
      p('M4 54L24 18L20 54Z', '#475569', 0.5) + C(50, 12, 5, '#facc15'),
    rainbow: S('M8 46C8 22 56 22 56 46', '#ef4444', 4.5) + s('M13.5 46C13.5 28 50.5 28 50.5 46', '#facc15', 4.5) + s('M19 46C19 34 45 34 45 46', '#22c55e', 4.5) + s('M24.5 46C24.5 40 39.5 40 39.5 46', '#3b82f6', 4.5) +
      P('M2 48C2 42 10 40 14 44C18 42 22 46 20 50L4 50C2 50 2 49 2 48Z', '#f8fafc') + P('M44 48C44 42 52 40 56 44C60 42 64 46 62 50L46 50C44 50 44 49 44 48Z', '#f8fafc'),
    acorn: P('M18 30L46 30C46 46 40 56 32 58C24 56 18 46 18 30Z', '#d97706') + P('M14 30C14 20 22 16 32 16C42 16 50 20 50 30Z', '#78350f') +
      s('M20 24L44 24M18 28L46 28', '#92400e', 1.4) + S('M32 16L34 8', '#78350f', 2.6) + shine(25, 38, 2.5, 4),
    feather: P('M48 8C30 10 16 26 14 46L20 52C40 50 54 34 56 16Z', '#93c5fd') + s('M52 12L10 56', '#1e40af', 2.2) +
      s('M44 20L30 20M38 28L24 30M32 36L20 38M46 24L44 36M40 32L36 44', '#ffffff', 1.6, 0.8),
    clover: G('rotate(0 32 26)', P('M32 26C24 20 20 10 27 8C30 7 32 10 32 12C32 10 34 7 37 8C44 10 40 20 32 26Z', '#22c55e')) +
      G('rotate(90 32 26)', P('M32 26C24 20 20 10 27 8C30 7 32 10 32 12C32 10 34 7 37 8C44 10 40 20 32 26Z', '#16a34a')) +
      G('rotate(180 32 26)', P('M32 26C24 20 20 10 27 8C30 7 32 10 32 12C32 10 34 7 37 8C44 10 40 20 32 26Z', '#22c55e')) +
      G('rotate(270 32 26)', P('M32 26C24 20 20 10 27 8C30 7 32 10 32 12C32 10 34 7 37 8C44 10 40 20 32 26Z', '#16a34a')) + S('M32 30C32 42 36 50 42 58', '#15803d', 2.6),
    bee: E(22, 22, 8, 11, '#e0f2fe') + E(42, 22, 8, 11, '#e0f2fe') + E(32, 38, 15, 13, '#facc15') +
      s('M24 30L24 47M32 26L32 51M40 30L40 47', K, 3.2) + C(32, 22, 7, '#1f2937') + c(30, 20, 1.6, '#ffffff') + c(35, 20, 1.6, '#ffffff') + P('M30 51L32 57L34 51Z', '#1f2937'),
    bird: P('M50 26L60 22L52 32Z', '#f97316') + C(36, 30, 16, '#60a5fa') + P('M10 40C16 32 26 32 34 38C28 46 18 48 10 40Z', '#2563eb') +
      e(38, 38, 9, 6, '#dbeafe') + c(42, 25, 3.2, '#ffffff') + c(43, 25, 1.7, K) + S('M30 46L28 54M38 46L38 54', '#f97316', 2),
  };

  // ------------------------------------------------------------------ Deniz
  var sea = {
    fish: P('M44 32L58 20L56 32L58 44Z', '#f97316') + P('M8 32C14 20 26 16 36 18C44 20 48 26 48 32C48 38 44 44 36 46C26 48 14 44 8 32Z', '#fb923c') +
      s('M26 22C29 28 29 36 26 42', '#ea580c', 2.2) + c(16, 29, 3.4, '#ffffff') + c(15.5, 29, 1.8, K) + P('M30 18L36 10L40 19Z', '#f97316') + shine(24, 24, 3.5, 1.6),
    octopus: S('M18 38C12 44 10 52 14 56M24 40C22 48 22 54 26 58M32 40L32 58M40 40C42 48 42 54 38 58M46 38C52 44 54 52 50 56', '#c084fc', 4) +
      P('M14 32C14 16 22 8 32 8C42 8 50 16 50 32C50 40 42 42 32 42C22 42 14 40 14 32Z', '#a855f7') +
      c(25, 26, 4.2, '#ffffff') + c(39, 26, 4.2, '#ffffff') + c(26, 27, 2.2, K) + c(40, 27, 2.2, K) + shine(22, 15, 4, 2) + s('M29 35C31 36.5 33 36.5 35 35', K, 1.8),
    crab: S('M14 30L6 22M50 30L58 22', '#ef4444', 3) + P('M2 20C2 12 10 10 12 14L8 18L14 20C12 26 2 26 2 20Z', '#ef4444') + P('M62 20C62 12 54 10 52 14L56 18L50 20C52 26 62 26 62 20Z', '#ef4444') +
      S('M16 42L8 48M18 46L12 54M48 42L56 48M46 46L52 54', '#ef4444', 2.6) + E(32, 38, 20, 13, '#f87171') +
      S('M26 26L24 18M38 26L40 18', '#ef4444', 2) + C(24, 17, 3, '#ffffff') + C(40, 17, 3, '#ffffff') + c(24, 17, 1.4, K) + c(40, 17, 1.4, K) + s('M28 42C30 44 34 44 36 42', K, 1.8),
    starfish: P(starPts(32, 34, 26, 11, 5), '#fb923c') + c(32, 22, 1.8, '#fed7aa') + c(42, 30, 1.8, '#fed7aa') + c(22, 30, 1.8, '#fed7aa') + c(38, 42, 1.8, '#fed7aa') + c(26, 42, 1.8, '#fed7aa') + c(32, 33, 2.4, '#fed7aa'),
    shell: P('M32 54L8 30C10 16 20 8 32 8C44 8 54 16 56 30Z', '#fda4af') + s('M32 52L14 22M32 52L23 13M32 52L32 10M32 52L41 13M32 52L50 22', '#e11d48', 1.8) + B(24, 50, 16, 7, 3, '#fb7185'),
    anchor: S('M32 14L32 54M22 24L42 24M12 40C14 50 22 56 32 56C42 56 50 50 52 40', '#64748b', 4) + P('M8 42L14 36L18 44Z', '#64748b') + P('M56 42L50 36L46 44Z', '#64748b') + C(32, 10, 5, '#fbbf24'),
    wave: P('M4 44C10 30 20 22 32 22C44 22 50 30 46 38C42 44 34 40 36 34C30 36 30 46 40 48C50 50 58 42 60 36L60 56L4 56Z', '#0ea5e9') +
      s('M8 48C16 42 22 46 28 44', '#e0f2fe', 2, 0.9) + P('M36 34C38 30 44 30 44 34C42 36 38 36 36 34Z', '#e0f2fe'),
    whale: S('M10 26C8 20 4 18 4 18M10 26C12 20 14 16 18 16', '#38bdf8', 2.4) + P('M6 34C6 24 18 18 30 20C42 22 48 30 50 36L60 28L58 44L50 42C46 50 36 52 26 50C14 48 6 44 6 34Z', '#3b82f6') +
      P('M8 38C14 46 30 48 44 44C36 50 20 50 12 46Z', '#bfdbfe') + c(18, 32, 2.2, K) + s('M22 40C26 41 30 41 34 40', '#1e3a8a', 1.6),
    jellyfish: S('M20 34C18 42 22 46 20 54M28 36C28 44 26 48 28 58M36 36C36 44 38 48 36 58M44 34C46 42 42 46 44 54', '#f9a8d4', 2.4) +
      P('M10 34C10 18 20 8 32 8C44 8 54 18 54 34C50 38 46 34 42 38C38 34 34 38 32 36C30 38 26 34 22 38C18 34 14 38 10 34Z', '#f472b6') +
      e(32, 20, 12, 6, '#fbcfe8', 0.6) + shine(24, 15, 4, 2),
    seahorse: P('M26 10C36 6 44 12 42 20C40 26 34 26 34 32C34 40 44 42 42 50C40 58 28 58 26 52C32 52 34 48 30 44C24 38 22 32 26 26C22 24 14 24 12 20C16 18 22 18 24 16C22 14 22 12 26 10Z', '#fbbf24') +
      c(34, 15, 2.2, K) + s('M28 12L24 4M32 10L32 4M36 12L40 6', '#f59e0b', 2) + s('M34 30L40 30M36 36L42 36M38 42L44 44', '#d97706', 1.6),
    coral: S('M32 56L32 30M32 40L20 28M20 28L14 16M20 28L22 14M32 30L28 14M32 30L38 16M32 44L46 30M46 30L52 20M46 30L50 34M38 16L44 10', '#fb7185', 5) +
      c(14, 16, 2.2, '#fecdd3') + c(22, 14, 2.2, '#fecdd3') + c(28, 14, 2.2, '#fecdd3') + c(44, 10, 2.2, '#fecdd3') + c(52, 20, 2.2, '#fecdd3') + B(18, 54, 28, 5, 2.5, '#fcd34d'),
    turtle: E(14, 40, 5, 4, '#86efac') + E(50, 40, 5, 4, '#86efac') + E(20, 24, 5, 4, '#86efac') + E(44, 24, 5, 4, '#86efac') + C(32, 12, 6, '#86efac') + c(30, 11, 1.2, K) + c(34, 11, 1.2, K) +
      E(32, 32, 17, 15, '#16a34a') + P(polyPts(32, 32, 7, 6), '#4ade80') + s('M32 25L32 17M38 28L46 24M38 36L46 40M32 39L32 47M26 36L18 40M26 28L18 24', '#15803d', 1.8),
    lighthouse: P('M24 56L27 16L37 16L40 56Z', '#f8fafc') + p('M25.4 40L38.6 40L39.3 48L24.7 48Z', '#ef4444') + p('M26.6 24L37.4 24L38 32L26 32Z', '#ef4444') +
      B(24, 9, 16, 8, 2, '#fde047') + P('M22 9L32 2L42 9Z', '#ef4444') + p('M40 10L60 4L60 18Z', '#fde047', 0.55) + p('M24 10L4 4L4 18Z', '#fde047', 0.55) + B(16, 54, 32, 6, 3, '#64748b'),
    sailboat: P('M30 8L30 42L10 42Z', '#f8fafc') + P('M34 14L34 42L52 42Z', '#ef4444') + S('M32 6L32 44', '#78350f', 2) + P('M6 44L58 44L50 54L14 54Z', '#92400e') +
      s('M4 58C12 54 18 60 26 56C34 52 40 60 48 56C52 54 56 56 60 56', '#38bdf8', 2.4),
    lifering: C(32, 32, 22, '#ef4444') + p('M16.4 16.4L24.2 24.2C22.2 26.2 21 29 21 32L10 32C10 26 12.4 20.4 16.4 16.4Z', '#ffffff') +
      p('M47.6 47.6L39.8 39.8C41.8 37.8 43 35 43 32L54 32C54 38 51.6 43.6 47.6 47.6Z', '#ffffff') +
      p('M47.6 16.4L39.8 24.2C37.8 22.2 35 21 32 21L32 10C38 10 43.6 12.4 47.6 16.4Z', '#ffffff') + p('M16.4 47.6L24.2 39.8C26.2 41.8 29 43 32 43L32 54C26 54 20.4 51.6 16.4 47.6Z', '#ffffff') +
      C(32, 32, 11, '#bae6fd'),
    pearl: P('M6 40C10 28 22 24 32 24C42 24 54 28 58 40Z', '#a78bfa') + P('M6 40C8 52 20 56 32 56C44 56 56 52 58 40Z', '#8b5cf6') +
      s('M14 46L18 52M24 48L26 54M40 48L38 54M50 46L46 52', '#6d28d9', 1.6) + C(32, 38, 8, '#f8fafc') + c(29, 35, 2.4, '#ffffff') + c(34, 41, 1.6, '#e9d5ff'),
    shark: P('M16 46C24 40 30 20 44 10C42 24 44 36 50 46Z', '#64748b') + p('M44 10C42 24 44 36 50 46L42 46C38 34 40 22 44 10Z', '#475569', 0.7) +
      P('M2 46C10 40 16 50 24 46C32 42 38 52 46 46C52 42 58 48 62 46L62 58L2 58Z', '#0ea5e9') + s('M6 52C12 49 16 54 22 52', '#e0f2fe', 1.8, 0.8),
    wheel: S('M32 6L32 58M6 32L58 32M13.6 13.6L50.4 50.4M50.4 13.6L13.6 50.4', '#92400e', 3.2) + '<circle cx="32" cy="32" r="18" fill="none" stroke="' + K + '" stroke-width="8.4"/><circle cx="32" cy="32" r="18" fill="none" stroke="#b45309" stroke-width="6"/>' +
      C(32, 32, 7, '#fbbf24') + C(32, 6, 3, '#d97706') + C(32, 58, 3, '#d97706') + C(6, 32, 3, '#d97706') + C(58, 32, 3, '#d97706'),
  };

  // ------------------------------------------------------------------ Bostan
  var fruit = {
    apple: P('M32 18C22 10 8 16 10 32C12 48 22 58 32 54C42 58 52 48 54 32C56 16 42 10 32 18Z', '#ef4444') + S('M32 18C32 12 34 8 37 6', '#78350f', 2.4) +
      P('M34 12C38 6 46 6 48 10C44 14 38 14 34 12Z', '#22c55e') + shine(20, 26, 3.5, 6),
    cherry: S('M20 40C24 28 30 16 38 8M44 40C42 28 40 18 38 8', '#16a34a', 2.4) + P('M38 8C44 4 52 6 54 10C48 14 42 12 38 8Z', '#22c55e') +
      C(20, 44, 11, '#dc2626') + C(44, 44, 11, '#be123c') + shine(16, 40, 2.6, 3.4) + shine(40, 40, 2.6, 3.4),
    lemon: P('M8 34C8 22 20 14 32 14C44 14 56 22 56 34C56 46 44 52 32 52C20 52 8 46 8 34Z', '#facc15') + P('M56 32L61 34L56 36Z', '#facc15') + P('M8 32L3 34L8 36Z', '#facc15') +
      shine(22, 24, 6, 3) + c(40, 40, 1, '#ca8a04') + c(46, 34, 1, '#ca8a04') + c(34, 44, 1, '#ca8a04'),
    grapes: S('M32 14L34 6', '#78350f', 2.4) + P('M34 10C40 4 50 6 52 12C46 14 40 14 34 10Z', '#22c55e') +
      C(24, 20, 7, '#8b5cf6') + C(38, 20, 7, '#8b5cf6') + C(31, 30, 7, '#7c3aed') + C(18, 31, 7, '#8b5cf6') + C(44, 31, 7, '#8b5cf6') + C(24, 41, 7, '#7c3aed') + C(38, 41, 7, '#7c3aed') + C(31, 51, 7, '#6d28d9') +
      c(22, 18, 1.8, '#ffffff', 0.6) + c(36, 18, 1.8, '#ffffff', 0.6) + c(29, 28, 1.8, '#ffffff', 0.6),
    pear: P('M32 10C38 10 40 16 40 22C40 28 50 32 50 44C50 52 42 58 32 58C22 58 14 52 14 44C14 32 24 28 24 22C24 16 26 10 32 10Z', '#a3e635') + S('M32 10L33 4', '#78350f', 2.4) +
      P('M33 7C38 2 44 4 46 7C42 10 37 10 33 7Z', '#22c55e') + shine(22, 42, 3, 5) + p('M38 48C42 46 44 42 44 40C46 46 42 52 38 52Z', '#65a30d', 0.5),
    watermelon: P('M4 22L60 22C60 40 48 54 32 54C16 54 4 40 4 22Z', '#22c55e') + p('M8 22L56 22C56 37 46 49 32 49C18 49 8 37 8 22Z', '#f0fdf4') +
      p('M11 22L53 22C53 35 44 46 32 46C20 46 11 35 11 22Z', '#f43f5e') + s('M4 22L60 22', K, 2.2) +
      e(22, 30, 1.6, 2.6, K) + e(32, 34, 1.6, 2.6, K) + e(42, 30, 1.6, 2.6, K) + e(27, 40, 1.6, 2.6, K) + e(37, 40, 1.6, 2.6, K),
    strawberry: P('M32 18C42 14 54 20 52 32C50 44 40 56 32 58C24 56 14 44 12 32C10 20 22 14 32 18Z', '#e11d48') +
      P('M20 16L26 18L24 10L32 16L40 10L38 18L44 16L40 22L32 20L24 22Z', '#22c55e') +
      e(22, 30, 1.2, 2, '#fde68a') + e(32, 28, 1.2, 2, '#fde68a') + e(42, 30, 1.2, 2, '#fde68a') + e(26, 40, 1.2, 2, '#fde68a') + e(38, 40, 1.2, 2, '#fde68a') + e(32, 49, 1.2, 2, '#fde68a') + e(20, 36, 1, 1.8, '#fde68a') + e(44, 36, 1, 1.8, '#fde68a'),
    banana: P('M10 18C10 40 26 54 52 50C56 49 58 46 56 44C36 46 20 36 16 16C15 13 10 13 10 18Z', '#facc15') + p('M14 22C16 38 28 46 48 47C30 44 20 36 16 18Z', '#eab308', 0.7) +
      B(9, 12, 6, 6, 2, '#78350f') + c(56.5, 45, 1.6, '#78350f'),
    orange: C(32, 32, 24, '#fb923c') + c(32, 32, 20, '#fff7ed') + c(32, 32, 18, '#f97316') +
      s('M32 14L32 50M14 32L50 32M19.3 19.3L44.7 44.7M44.7 19.3L19.3 44.7', '#fed7aa', 2.4) + c(32, 32, 3, '#fff7ed'),
    pineapple: P('M32 18L26 4L32 10L34 2L36 12L44 6L38 18Z', '#16a34a') + E(32, 38, 15, 20, '#f59e0b') +
      s('M20 28L42 54M18 40L32 56M24 20L46 44M34 19L48 34M44 28L22 54M46 40L32 56M40 20L18 44M30 19L16 34', '#b45309', 1.6, 0.9),
    peach: P('M32 16C20 12 8 20 10 36C12 50 22 58 32 56C42 58 52 50 54 36C56 20 44 12 32 16Z', '#fdba74') + s('M32 18C28 26 28 40 32 54', '#fb7185', 2, 0.8) +
      p('M34 20C44 20 50 28 50 38C48 48 40 54 34 54C40 46 40 30 34 20Z', '#fb7185', 0.5) + P('M32 16C34 8 42 6 46 8C44 14 38 16 32 16Z', '#22c55e') + shine(20, 28, 3, 5),
    avocado: P('M32 4C42 4 44 18 48 28C54 42 48 58 32 58C16 58 10 42 16 28C20 18 22 4 32 4Z', '#3f6212') + p('M32 9C39 9 40 20 43 29C48 41 44 53 32 53C20 53 16 41 21 29C24 20 25 9 32 9Z', '#d9f99d') +
      C(32, 38, 9, '#92400e') + c(29, 35, 2.6, '#ffffff', 0.4),
    pomegranate: P('M26 14L28 6L32 11L36 6L38 14Z', '#be123c') + C(32, 36, 22, '#e11d48') + p('M14 38C14 30 20 24 26 22C20 28 18 34 20 42Z', '#ffffff', 0.35) +
      c(28, 40, 2.6, '#fecdd3') + c(36, 40, 2.6, '#fecdd3') + c(32, 46, 2.6, '#fecdd3') + c(40, 48, 2.2, '#fecdd3') + c(24, 48, 2.2, '#fecdd3'),
    kiwi: C(32, 32, 24, '#a16207') + c(32, 32, 20, '#84cc16') + c(32, 32, 7, '#f7fee7') +
      s('M32 18L32 22M32 42L32 46M18 32L22 32M42 32L46 32M22 22L25 25M42 22L39 25M22 42L25 39M42 42L39 39', K, 2.2),
    berries: C(22, 36, 9, '#3730a3') + C(40, 30, 10, '#4f46e5') + C(34, 48, 9, '#4338ca') + c(40, 26, 2.2, '#1e1b4b') + c(22, 33, 2, '#1e1b4b') + c(34, 45, 2, '#1e1b4b') +
      c(37, 27, 1.8, '#ffffff', 0.6) + c(19, 33, 1.6, '#ffffff', 0.6) + P('M40 20C42 12 50 10 54 12C52 18 46 20 40 20Z', '#22c55e'),
    fig: P('M32 8C34 8 36 10 36 14C40 20 52 26 50 42C48 54 40 58 32 58C24 58 16 54 14 42C12 26 24 20 28 14C28 10 30 8 32 8Z', '#7e22ce') +
      p('M22 40C22 32 26 26 30 22C28 30 28 38 30 46C26 46 22 44 22 40Z', '#ffffff', 0.35) + S('M32 8L32 3', '#65a30d', 2.2),
    coconut: C(32, 34, 22, '#78350f') + c(32, 34, 17, '#fefce8') + c(32, 34, 13, '#f8fafc') + s('M14 26L20 24M46 22L52 26M18 46L22 42', '#a16207', 1.6) + c(26, 30, 2, '#78350f', 0.4),
    carrot: P('M44 20L14 56C12 58 10 56 10 54L38 16C40 14 46 16 44 20Z', '#f97316') + s('M24 40L28 42M30 32L34 34M18 48L21 50', '#c2410c', 1.8) +
      P('M42 16L50 4L48 14L58 8L50 18L60 20L46 22Z', '#22c55e'),
  };

  // ------------------------------------------------------------------ Şekiller (renk körlüğü için: renk + desen + biçim)
  var SH = [
    { id: 'circle', d: function (r) { return 'M32 ' + (32 - r) + 'C' + n(32 + r * 0.552) + ' ' + (32 - r) + ' ' + (32 + r) + ' ' + n(32 - r * 0.552) + ' ' + (32 + r) + ' 32C' + (32 + r) + ' ' + n(32 + r * 0.552) + ' ' + n(32 + r * 0.552) + ' ' + (32 + r) + ' 32 ' + (32 + r) + 'C' + n(32 - r * 0.552) + ' ' + (32 + r) + ' ' + (32 - r) + ' ' + n(32 + r * 0.552) + ' ' + (32 - r) + ' 32C' + (32 - r) + ' ' + n(32 - r * 0.552) + ' ' + n(32 - r * 0.552) + ' ' + (32 - r) + ' 32 ' + (32 - r) + 'Z'; } },
    { id: 'square', d: function (r) { var a = r * 0.86; return 'M' + n(32 - a) + ' ' + n(32 - a) + 'L' + n(32 + a) + ' ' + n(32 - a) + 'L' + n(32 + a) + ' ' + n(32 + a) + 'L' + n(32 - a) + ' ' + n(32 + a) + 'Z'; } },
    { id: 'triangle', d: function (r) { return polyPts(32, 35, r * 1.2, 3); } },
    { id: 'diamond', d: function (r) { return polyPts(32, 32, r * 1.15, 4); } },
    { id: 'star', d: function (r) { return starPts(32, 33, r * 1.2, r * 0.52, 5); } },
    { id: 'hexagon', d: function (r) { return polyPts(32, 32, r * 1.05, 6, 0); } },
  ];
  var SHC = [{ id: 'red', f: '#ef4444', l: '#fecaca' }, { id: 'blue', f: '#3b82f6', l: '#dbeafe' }, { id: 'green', f: '#22c55e', l: '#dcfce7' }];
  var shapes = {};
  SH.forEach(function (sh) {
    SHC.forEach(function (col, ci) {
      var out = P(sh.d(22), col.f);
      if (ci === 1) out += p(sh.d(11), col.l);                         // mavi: içi boş
      if (ci === 2) out += p(sh.d(6), '#ffffff') + s(sh.d(15), '#ffffff', 2.2, 0.9); // yeşil: halka ve nokta
      if (ci === 0) out += shine(25, 24, 4, 2.4);                       // kırmızı: dolu
      shapes[sh.id + '-' + col.id] = out;
    });
  });

  // ------------------------------------------------------------------ Özel kartlar
  var special = {
    '@eye': P('M4 32C12 18 22 12 32 12C42 12 52 18 60 32C52 46 42 52 32 52C22 52 12 46 4 32Z', '#f8fafc') + C(32, 32, 13, '#3b82f6') + c(32, 32, 6.5, K) + c(28, 28, 3, '#ffffff') +
      s('M10 14L14 19M32 4L32 9M54 14L50 19', '#fbbf24', 2.6),
    '@joker': P(starPts(32, 32, 28, 12, 8, -90), '#f472b6') + P(starPts(32, 32, 20, 9, 8, -67.5), '#facc15') + C(32, 32, 10, '#8b5cf6') +
      '<path d="M28.5 29C28.5 26 30.5 25 32 25C34 25 35.5 26.5 35.5 28.5C35.5 31.5 32 31.5 32 34.5" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>' + c(32, 38.3, 1.6, '#ffffff'),
    '@bomb': C(28, 38, 19, '#1f2937') + B(34, 14, 12, 9, 2, '#475569') + S('M44 16C48 10 52 10 54 6', '#a16207', 2.2) +
      P(starPts(55, 6, 7, 3, 6, 0), '#facc15') + c(55, 6, 2.4, '#ffffff') + shine(20, 30, 4.5, 3),
    '@freeze': S('M32 6L32 58M9.5 19L54.5 45M54.5 19L9.5 45', '#38bdf8', 4) + S('M26 10L32 16L38 10M26 54L32 48L38 54M10 27L18 24L15 16M54 37L46 40L49 48M54 27L46 24L49 16M10 37L18 40L15 48', '#38bdf8', 3) +
      C(32, 32, 6, '#e0f2fe'),
    '@time': B(14, 6, 36, 6, 3, '#92400e') + B(14, 52, 36, 6, 3, '#92400e') + P('M18 12L46 12C46 24 36 28 34 32C36 36 46 40 46 52L18 52C18 40 28 36 30 32C28 28 18 24 18 12Z', '#e0f2fe') +
      p('M22 15L42 15C41 22 34 25 32 28C30 25 23 22 22 15Z', '#fbbf24') + p('M22 50L42 50C42 44 36 40 32 39C28 40 22 44 22 50Z', '#fbbf24') + s('M32 30L32 40', '#fbbf24', 1.6),
    '@key': C(18, 32, 12, '#fbbf24') + c(18, 32, 5, '#fef3c7') + P('M28 28L58 28L58 36L54 36L54 42L49 42L49 36L45 36L45 40L40 40L40 36L28 36Z', '#fbbf24') + shine(14, 27, 3, 1.8),
  };
  var lock = '<g>' + S('M22 30L22 22C22 12 42 12 42 22L42 30', '#cbd5e1', 4.6) + B(14, 28, 36, 28, 6, '#fbbf24') + c(32, 40, 4, K) + b(30.4, 40, 3.2, 9, 1.6, K) + '</g>';

  var THEMES = {
    space: { icons: space, face: ['#eef2ff', '#dbeafe'], ink: '#1e3a8a' },
    nature: { icons: nature, face: ['#f0fdf4', '#dcfce7'], ink: '#166534' },
    sea: { icons: sea, face: ['#ecfeff', '#cffafe'], ink: '#155e75' },
    fruit: { icons: fruit, face: ['#fffbeb', '#fef3c7'], ink: '#92400e' },
    shapes: { icons: shapes, face: ['#f8fafc', '#e2e8f0'], ink: '#334155' },
  };
  Object.keys(THEMES).forEach(function (k) { THEMES[k].ids = Object.keys(THEMES[k].icons); });

  /** İkonun SVG gövdesi (64×64 koordinatlarda). */
  function bodyOf(theme, sym) {
    var b = sym.charAt(0) === '@' ? special[sym] : (THEMES[theme] && THEMES[theme].icons[sym]);
    return b || special['@joker'];
  }
  /** Tek ikonun tam SVG'si. */
  function svg(theme, sym, size) {
    var body = bodyOf(theme, sym);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"' + (size ? ' width="' + size + '" height="' + size + '"' : '') + ' aria-hidden="true">' + body + '</svg>';
  }
  function lockSvg() { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true">' + lock + '</svg>'; }

  // ------------------------------------------------------------------ Kart arkaları (78×100)
  function backWrap(defs, body, id) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 78 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' + defs + '</defs>' + body + '</svg>';
  }
  function emblem(col) {
    // iki üst üste kart: oyunun simgesi
    return '<g transform="translate(39 50)"><rect x="-13" y="-16" width="20" height="27" rx="4" transform="rotate(-12)" fill="' + col + '" opacity=".55"/>' +
      '<rect x="-7" y="-13" width="20" height="27" rx="4" transform="rotate(10)" fill="' + col + '"/>' +
      '<path d="M3 -5L5 0L10 0.6L6.2 3.8L7.4 8.8L3 6.2L-1.4 8.8L-0.2 3.8L-4 0.6L1 0Z" transform="rotate(10)" fill="#ffffff"/></g>';
  }
  var BACKS = {
    cayadev: backWrap('<linearGradient id="bk1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f2a40"/><stop offset="1" stop-color="#0a0d14"/></linearGradient>' +
      '<pattern id="pk1" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="12" fill="#ffffff" opacity=".035"/></pattern>',
      '<rect width="78" height="100" fill="url(#bk1)"/><rect width="78" height="100" fill="url(#pk1)"/><rect x="6" y="6" width="66" height="88" rx="7" fill="none" stroke="#dc2626" stroke-opacity=".7" stroke-width="1.4"/>' +
      '<rect x="9.5" y="9.5" width="59" height="81" rx="5" fill="none" stroke="#ffffff" stroke-opacity=".1"/>' + emblem('#dc2626')),
    stars: backWrap('<radialGradient id="bk2" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#312e81"/><stop offset="1" stop-color="#0b1023"/></radialGradient>',
      '<rect width="78" height="100" fill="url(#bk2)"/>' + [[12, 14, 1.2], [60, 20, 1.6], [24, 78, 1], [66, 84, 1.4], [40, 12, .9], [8, 52, 1.1], [70, 50, .9], [50, 90, 1.1], [30, 30, .8], [52, 70, .8]].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="#e0e7ff"/>'; }).join('') +
      '<path d="' + starPts(39, 50, 14, 5.5, 4, 0) + '" fill="#fde68a"/><circle cx="39" cy="50" r="22" fill="none" stroke="#a5b4fc" stroke-opacity=".35" stroke-dasharray="2 4"/>'),
    waves: backWrap('<linearGradient id="bk3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e7490"/><stop offset="1" stop-color="#082f49"/></linearGradient>',
      '<rect width="78" height="100" fill="url(#bk3)"/>' + [10, 26, 42, 58, 74, 90].map(function (y, i) { return '<path d="M-4 ' + y + 'C6 ' + (y - 6) + ' 14 ' + (y + 6) + ' 24 ' + y + 'S42 ' + (y - 6) + ' 52 ' + y + 'S70 ' + (y + 6) + ' 82 ' + y + '" fill="none" stroke="#67e8f9" stroke-opacity="' + (0.18 + (i % 2) * 0.14) + '" stroke-width="2"/>'; }).join('') +
      emblem('#22d3ee')),
    circuit: backWrap('<linearGradient id="bk4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#052e16"/><stop offset="1" stop-color="#0a0d14"/></linearGradient>',
      '<rect width="78" height="100" fill="url(#bk4)"/><path d="M0 20H20L28 28V42M78 30H58L50 38V48M0 76H16L24 68H32M78 70H62L56 76V100M39 0V22M39 78V100M10 0V10L16 16" fill="none" stroke="#34d399" stroke-opacity=".45" stroke-width="1.5"/>' +
      [[28, 42], [50, 48], [32, 68], [16, 16], [56, 76]].map(function (q) { return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="2.4" fill="#34d399"/>'; }).join('') + emblem('#34d399')),
    gold: backWrap('<linearGradient id="bk5" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1c1917"/><stop offset="1" stop-color="#0c0a09"/></linearGradient>' +
      '<pattern id="pk5" width="13" height="13" patternUnits="userSpaceOnUse"><path d="M6.5 0L13 6.5L6.5 13L0 6.5Z" fill="none" stroke="#fbbf24" stroke-opacity=".28" stroke-width=".8"/></pattern>',
      '<rect width="78" height="100" fill="url(#bk5)"/><rect width="78" height="100" fill="url(#pk5)"/><rect x="5" y="5" width="68" height="90" rx="7" fill="none" stroke="#fbbf24" stroke-width="1.6"/>' +
      '<rect x="8.5" y="8.5" width="61" height="83" rx="5" fill="none" stroke="#fbbf24" stroke-opacity=".4"/>' + emblem('#fbbf24')),
  };
  /** Kart arkasının açılması için gereken yıldız. */
  var BACK_UNLOCK = { cayadev: 0, stars: 15, waves: 35, circuit: 60, gold: 90 };
  /** Temanın açılması: bölüm bitince. */
  var THEME_UNLOCK = { space: null, shapes: null, nature: 'c1', sea: 'c2', fruit: 'c3' };

  HK.icons = { THEMES: THEMES, special: special, svg: svg, body: bodyOf, lockSvg: lockSvg, BACKS: BACKS, BACK_UNLOCK: BACK_UNLOCK, THEME_UNLOCK: THEME_UNLOCK, starPts: starPts };
  if (typeof module === 'object' && module.exports) module.exports = HK.icons;
})(typeof window !== 'undefined' ? window : globalThis);
