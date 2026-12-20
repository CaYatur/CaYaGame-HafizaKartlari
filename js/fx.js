/* Hafıza Kartları: tahtanın üstünde parçacık efektleri (eşleşme parıltısı, bomba, kazanma konfetisi). Az hareket ayarında kapalıdır. */
(function (g) {
  'use strict';
  var HK = g.HK = g.HK || {};
  function create(canvas) {
    var ctx = canvas.getContext('2d'); var parts = []; var raf = 0; var dpr = 1; var enabled = true;
    function size() {
      dpr = Math.min(2, g.devicePixelRatio || 1);
      var r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(r.width * dpr)); canvas.height = Math.max(1, Math.round(r.height * dpr));
    }
    function loop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var now = performance.now();
      parts = parts.filter(function (p) { return now - p.born < p.life; });
      parts.forEach(function (p) {
        var t = (now - p.born) / p.life;
        p.vy += p.g; p.vx *= p.drag; p.vy *= p.drag; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.save(); ctx.globalAlpha = Math.max(0, 1 - t * t); ctx.translate(p.x * dpr, p.y * dpr); ctx.rotate(p.rot); ctx.fillStyle = p.c;
        var s = p.s * dpr * (p.shrink ? 1 - t * 0.7 : 1);
        if (p.shape === 'rect') ctx.fillRect(-s, -s * 0.5, s * 2, s);
        else if (p.shape === 'star') { ctx.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; var r = i % 2 ? s * 0.45 : s * 1.3; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); }
        else { ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      });
      raf = parts.length ? requestAnimationFrame(loop) : 0;
      if (!parts.length) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(loop); }
    function add(p) { parts.push(Object.assign({ born: performance.now(), rot: 0, vr: 0, g: 0, drag: 0.98, shape: 'dot', shrink: true }, p)); }
    function burst(x, y, colors, n, power) {
      if (!enabled) return;
      for (var i = 0; i < (n || 18); i++) {
        var a = Math.random() * Math.PI * 2; var v = (power || 4) * (0.4 + Math.random());
        add({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 2 + Math.random() * 3, c: colors[i % colors.length], life: 600 + Math.random() * 500, g: 0.06, shape: i % 3 ? 'dot' : 'star', vr: 0.2 });
      }
      kick();
    }
    function ring(x, y, color) {
      if (!enabled) return;
      for (var i = 0; i < 24; i++) { var a = i / 24 * Math.PI * 2; add({ x: x, y: y, vx: Math.cos(a) * 3.2, vy: Math.sin(a) * 3.2, s: 2.2, c: color, life: 520, drag: 0.93 }); }
      kick();
    }
    function explode(x, y) {
      if (!enabled) return;
      burst(x, y, ['#fde047', '#f97316', '#ef4444', '#78716c'], 46, 7);
      for (var i = 0; i < 14; i++) { var a = Math.random() * Math.PI * 2; add({ x: x, y: y, vx: Math.cos(a) * 1.4, vy: Math.sin(a) * 1.4 - 0.6, s: 7 + Math.random() * 8, c: 'rgba(120,113,108,.55)', life: 1100, drag: 0.96, shrink: false }); }
      kick();
    }
    function confetti(w) {
      if (!enabled) return;
      var cols = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#f472b6', '#fde047'];
      for (var i = 0; i < 140; i++) add({ x: Math.random() * w, y: -20 - Math.random() * 160, vx: (Math.random() - 0.5) * 2.2, vy: 1.5 + Math.random() * 3, s: 3 + Math.random() * 3, c: cols[i % cols.length], life: 2600 + Math.random() * 1400, g: 0.035, drag: 0.995, shape: 'rect', vr: (Math.random() - 0.5) * 0.3, shrink: false });
      kick();
    }
    function sparkle(x, y, color) {
      if (!enabled) return;
      for (var i = 0; i < 10; i++) add({ x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 30, vx: 0, vy: -0.6 - Math.random(), s: 2.5 + Math.random() * 2, c: color, life: 800, shape: 'star', vr: 0.1 });
      kick();
    }
    return { size: size, burst: burst, ring: ring, explode: explode, confetti: confetti, sparkle: sparkle, set enabled(v) { enabled = v; if (!v) parts = []; } };
  }
  HK.fx = { create: create };
})(typeof window !== 'undefined' ? window : globalThis);
