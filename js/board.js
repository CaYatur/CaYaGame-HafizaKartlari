/* Hafıza Kartları: tahta. Kartları çizer, konumlarını (karışma, kayma, dönme) yumuşak geçişle taşır, çevirir,
   Göz kartı için hepsini bir an gösterir ve klavye ile gezinmeyi sağlar. Kapalı kartların sembolü sayfada durmaz. */
(function (g) {
  'use strict';
  var HK = g.HK = g.HK || {};
  var ASPECT = 0.78; // kart genişlik / yükseklik

  function symLabel(t, s) {
    if (!s) return '';
    if (s.charAt(0) === '@') return t('sym.' + s);
    var m = s.match(/^(circle|square|triangle|diamond|star|hexagon)-(red|blue|green)$/);
    if (m) return t('sym.' + m[1]) + ', ' + t('sym.' + m[2]);
    return t('sym.' + s);
  }

  function Board(stage, opts) {
    var I = HK.icons;
    var t = opts.t;
    var theme = I.THEMES[opts.theme] || I.THEMES.space;
    var el = document.createElement('div');
    el.className = 'board'; el.setAttribute('role', 'group');
    el.style.setProperty('--f1', theme.face[0]); el.style.setProperty('--f2', theme.face[1]);
    stage.appendChild(el);
    var canvas = document.createElement('canvas'); canvas.className = 'fx'; stage.appendChild(canvas);
    var fx = HK.fx.create(canvas);
    var backSvg = I.BACKS[opts.back] || I.BACKS.cayadev;
    var lockSvg = I.lockSvg();
    var recs = {}; var view = null; var geo = { w: 0, h: 0, gap: 0 }; var peeking = false; var dead = false;

    function make(c) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'card'; b.dataset.id = c.id;
      b.innerHTML = '<div class="inner"><div class="side back">' + backSvg + '</div><div class="side front"></div></div><div class="lockov">' + lockSvg + '</div>';
      b.addEventListener('click', function () { if (opts.onFlip) opts.onFlip(c.id); });
      el.appendChild(b);
      var rec = { el: b, front: b.querySelector('.front'), s: null, clearT: 0 };
      recs[c.id] = rec;
      return rec;
    }
    function setFront(rec, s, k) {
      if (rec.s === s) return;
      rec.s = s;
      rec.front.className = 'side front' + (k && k !== 'normal' ? (k === 'bomb' ? ' bomb' : ' special') : '');
      rec.front.innerHTML = s ? I.svg(opts.theme, s) : '';
    }
    function layout() {
      if (!view || dead) return;
      var W = stage.clientWidth; var H = stage.clientHeight;
      if (!W || !H) return;
      var rows = view.rows; var cols = view.cols; var gf = 0.09;
      var w = Math.min(W / (cols + (cols - 1) * gf), H / (rows / ASPECT + (rows - 1) * gf), 150);
      w = Math.floor(w);
      var h = Math.floor(w / ASPECT); var gap = Math.max(4, Math.round(w * gf));
      geo = { w: w, h: h, gap: gap };
      el.style.width = (cols * w + (cols - 1) * gap) + 'px';
      el.style.height = (rows * h + (rows - 1) * gap) + 'px';
      el.style.setProperty('--cr', Math.round(w * 0.12) + 'px');
      view.cards.forEach(function (c) {
        var r = recs[c.id]; if (!r) return;
        var col = c.pos % cols; var row = Math.floor(c.pos / cols);
        r.el.style.width = w + 'px'; r.el.style.height = h + 'px';
        r.el.style.transform = 'translate(' + (col * (w + gap)) + 'px,' + (row * (h + gap)) + 'px)';
      });
      fx.size();
    }
    function label(c) {
      var parts = [t('a11y.card', { n: c.pos + 1 })];
      if (c.st === 'gone') parts.push(t('a11y.gone'));
      else if (c.s) parts.push(symLabel(t, c.s));
      else parts.push(t('a11y.down'));
      if (c.lk) parts.push(t('a11y.locked'));
      if (c.st === 'matched') parts.push(t('a11y.matched'));
      return parts.join(', ');
    }
    function render(v) {
      if (dead) return;
      var first = !view;
      var sizeChanged = !view || view.rows !== v.rows || view.cols !== v.cols;
      view = v;
      el.setAttribute('aria-label', t('a11y.board', { rows: v.rows, cols: v.cols }));
      v.cards.forEach(function (c) {
        var r = recs[c.id] || make(c);
        if (c.s) { clearTimeout(r.clearT); setFront(r, c.s, c.k); }
        else if (r.s && !peeking) {
          clearTimeout(r.clearT);
          r.clearT = setTimeout(function () { if (!peeking && view.cards[c.id].st === 'down') setFront(r, null); }, 600);
        }
        var cl = r.el.classList;
        cl.toggle('up', c.st === 'up');
        if (c.st === 'matched' && !cl.contains('matched')) { cl.add('matched'); setTimeout(function () { r.el.classList.add('settled'); }, 900); }
        if (c.st !== 'matched') cl.remove('matched', 'settled');
        cl.toggle('gone', c.st === 'gone');
        if (cl.contains('locked') && !c.lk) { cl.add('unlocking'); setTimeout(function () { r.el.classList.remove('unlocking'); }, 600); }
        cl.toggle('locked', Boolean(c.lk));
        r.el.disabled = c.st === 'gone';
        r.el.setAttribute('aria-label', label(c));
      });
      if (first || sizeChanged) layout(); else layout();
    }
    /** Göz kartı ve başlangıç ezberi: kapalı kartları ms boyunca gösterir. list: [{id, s, k}] */
    function peek(list, ms, done) {
      peeking = true;
      list.forEach(function (c) { var r = recs[c.id]; if (r && c.s) { clearTimeout(r.clearT); setFront(r, c.s, c.k); } });
      el.classList.add('peeking');
      setTimeout(function () {
        el.classList.remove('peeking');
        setTimeout(function () {
          peeking = false;
          if (view) view.cards.forEach(function (c) { if (c.st === 'down' && recs[c.id]) setFront(recs[c.id], null); });
          if (done) done();
        }, 480);
      }, ms);
    }
    function center(id) {
      var r = recs[id]; if (!r) return { x: 0, y: 0 };
      var a = r.el.getBoundingClientRect(); var s = stage.getBoundingClientRect();
      return { x: a.left - s.left + a.width / 2, y: a.top - s.top + a.height / 2 };
    }
    function flash(ids, cls, ms) {
      ids.forEach(function (id) { var r = recs[id]; if (!r) return; r.el.classList.remove(cls); void r.el.offsetWidth; r.el.classList.add(cls); setTimeout(function () { r.el.classList.remove(cls); }, ms || 600); });
    }
    function shake() { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
    function focusFirst() { var r = view && view.cards.slice().sort(function (a, b) { return a.pos - b.pos; }).filter(function (c) { return c.st === 'down'; })[0]; if (r) recs[r.id].el.focus(); }

    // Klavye: oklar konuma göre gezer
    el.addEventListener('keydown', function (e) {
      var map = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
      var d = map[e.key]; if (!d || !view) return;
      var id = document.activeElement && document.activeElement.dataset ? Number(document.activeElement.dataset.id) : NaN;
      var c = view.cards[id]; if (!c) return;
      e.preventDefault();
      var row = Math.floor(c.pos / view.cols); var col = c.pos % view.cols;
      for (var step = 1; step <= Math.max(view.rows, view.cols); step++) {
        var r2 = row + d[0] * step; var c2 = col + d[1] * step;
        if (r2 < 0 || c2 < 0 || r2 >= view.rows || c2 >= view.cols) return;
        var target = view.cards.filter(function (x) { return x.pos === r2 * view.cols + c2 && x.st !== 'gone'; })[0];
        if (target) { recs[target.id].el.focus(); return; }
      }
    });

    var ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(function () { layout(); }) : null;
    if (ro) ro.observe(stage); else g.addEventListener('resize', layout);

    return {
      el: el, fx: fx, render: render, peek: peek, center: center, flash: flash, shake: shake, layout: layout, focusFirst: focusFirst,
      get geo() { return geo; },
      destroy: function () { dead = true; if (ro) ro.disconnect(); else g.removeEventListener('resize', layout); },
    };
  }

  HK.Board = Board;
  HK.symLabel = symLabel;
})(typeof window !== 'undefined' ? window : globalThis);
