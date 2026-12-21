/* Hafıza Kartları: ekranlar ve oyun akışı. CaYaGame SDK ile oyuncu, dil, kayıt, skor, başarım ve odalar. */
(async function () {
  'use strict';
  var G = window.CaYaGame;
  var HK = window.HK; var I = HK.icons; var L = HK.levels; var E = HK.engine; var A = HK.audio; var ON = HK.online;
  await G.init({ languages: { default: 'tr', supported: ['tr', 'en'], files: 'locales/{lang}.json' } });
  var t = G.t;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var DEFAULT_AVATAR = 'assets/avatar.png';
  var PCOL = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b'];
  var ACH = ['ilk-eslesme', 'kombo-5', 'kusursuz', 'ilk-bolum', 'uc-yildiz', 'uclu', 'kampanya', 'usta', 'gunluk-ilk', 'gunluk-7', 'hizli', 'ozel-kartlar', 'bomba', 'cevrimici-zafer', 'kalabalik', 'bes-yuz'];
  var ACH_HIDDEN = { usta: 1, bomba: 1 };
  var ACH_ICON = { 'ilk-eslesme': 'space/star', 'kombo-5': 'nature/bee', kusursuz: 'sea/pearl', 'ilk-bolum': 'space/rocket', 'uc-yildiz': 'space/constellation', uclu: 'shapes/triangle-green',
    kampanya: 'sea/lighthouse', usta: 'space/galaxy', 'gunluk-ilk': 'space/sun', 'gunluk-7': 'nature/rainbow', hizli: 'space/comet', 'ozel-kartlar': '@/@key', bomba: '@/@bomb',
    'cevrimici-zafer': 'sea/wheel', kalabalik: 'sea/octopus', 'bes-yuz': 'fruit/pomegranate' };

  // ------------------------------------------------------------------ küçük yardımcılar
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmtTime(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function num(n) { return G.i18n.number(n); }
  var UI = {
    star: function (on) { return '<svg viewBox="0 0 24 24"><path d="' + I.starPts(12, 12.6, 11, 4.8, 5) + '" fill="' + (on ? '#fbbf24' : 'rgba(255,255,255,.14)') + '"' + (on ? ' stroke="#b45309" stroke-width="1" stroke-linejoin="round"' : '') + '/></svg>'; },
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/></svg>',
    sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>',
    mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>',
    medal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="15" r="6"/><path d="M8.5 10L5 3h4l3 6M15.5 10L19 3h-4l-3 6"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M9.2 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4.5"/><circle cx="12" cy="18" r=".6" fill="currentColor"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>',
    shift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18M17 8l4 4-4 4M7 8l-4 4 4 4"/></svg>',
    rotate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    door: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/></svg>',
  };
  function iconOf(path) { var p = path.split('/'); return I.svg(p[0] === '@' ? 'space' : p[0], p[1]); }
  var MARK = '<svg viewBox="0 0 64 64"><defs><linearGradient id="mk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f2a40"/><stop offset="1" stop-color="#0a0d14"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#mk)"/><rect x=".5" y=".5" width="63" height="63" rx="14.5" fill="none" stroke="#fff" stroke-opacity=".12"/><rect x="13" y="16" width="22" height="30" rx="5" transform="rotate(-12 24 31)" fill="#dc2626" opacity=".55"/><rect x="27" y="17" width="22" height="30" rx="5" transform="rotate(10 38 32)" fill="#ef4444"/><path d="' + I.starPts(38, 32, 7, 3, 5) + '" transform="rotate(10 38 32)" fill="#fff"/></svg>';

  // ------------------------------------------------------------------ kayıt
  var DEF = function () { return { v: 1, progress: {}, daily: { last: null, streak: 0, bestStreak: 0, best: 0, history: {} }, stats: { games: 0, matches: 0, specials: {} }, ach: {}, best: { classic: 0, free: {} } }; };
  var data = DEF();
  try { var sv = await G.save.load('progress'); if (sv && sv.data && sv.data.v === 1) data = Object.assign(DEF(), sv.data); } catch (e) { /* ilk açılış */ }
  var settings = Object.assign({ sound: true, motion: 'auto', back: 'cayadev', free: { size: '4x5', setSize: 2, theme: 'space', timer: false, shuffle: false, shift: false, rotate: false, specials: false },
    local: { n: 2, names: [], size: '4x5', theme: 'space', specials: true }, online: { size: '4x5', theme: 'space', specials: true } }, G.storage.get('settings', {}));
  function saveData() { G.save.store('progress', data).catch(function () {}); }
  function saveSettings() { G.storage.set('settings', settings).catch(function () {}); }
  A.enabled = settings.sound;
  function applyMotion() {
    var reduced = settings.motion === 'reduced' || (settings.motion === 'auto' && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    document.documentElement.classList.toggle('rm', reduced);
    return reduced;
  }
  applyMotion();
  if (window.matchMedia) { try { matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', applyMotion); } catch (e) { /* */ } }
  function totalStars() { return E.totalStars(data.progress); }

  // ------------------------------------------------------------------ başarımlar ve skorlar
  function unlock(id) {
    if (data.ach[id]) return;
    data.ach[id] = Date.now(); saveData();
    G.achievements.unlock(id).catch(function () {});
    if (G.env !== 'hub') toastGlobal(iconOf(ACH_ICON[id]), t('ach.' + id + '.name'));
  }
  function submit(board, score) { return G.scores.submit(board, score).catch(function () { return null; }); }

  // ------------------------------------------------------------------ iskelet
  var app = document.getElementById('app');
  app.innerHTML = '<header class="topbar"><button class="brand" id="brand" type="button">' + MARK + '<span data-i18n="title"></span></button><div class="spacer"></div>' +
    '<button class="chip" id="me" type="button"><img alt="" id="me-av"><span id="me-name"></span></button>' +
    '<button class="icon-btn" id="snd" type="button"></button><button class="icon-btn" id="cfg" type="button">' + UI.gear + '</button></header><main id="screen" class="screen"></main>';
  var screenEl = $('#screen');
  function renderTop() {
    $('#me-av').src = G.player.avatarOr(DEFAULT_AVATAR);
    $('#me-name').textContent = G.player.name || t('guest');
    $('#snd').innerHTML = settings.sound ? UI.sound : UI.mute;
    $('#snd').setAttribute('aria-label', t('a11y.sound')); $('#cfg').setAttribute('aria-label', t('a11y.settings'));
    G.i18n.apply(app);
    document.title = t('title');
  }
  $('#brand').addEventListener('click', function () { leaveGame(); if (G.rooms.inRoom) { host = null; G.rooms.leave().catch(function () {}); } show('home'); });
  G.on('pause', function () { if (game && game.pause) game.pause(); });
  $('#me').addEventListener('click', function () { openSettings(); });
  $('#cfg').addEventListener('click', function () { openSettings(); });
  $('#snd').addEventListener('click', function () { settings.sound = !settings.sound; A.enabled = settings.sound; saveSettings(); renderTop(); A.play('click'); });
  document.addEventListener('pointerdown', function () { A.unlock(); }, { once: true });

  var current = { name: 'home', arg: null };
  function show(name, arg) {
    current = { name: name, arg: arg };
    screenEl.className = 'screen' + (name === 'game' ? ' game' : '');
    screenEl.scrollTop = 0;
    SCREENS[name](arg);
  }
  G.on('lang', function () { renderTop(); if (current.name !== 'game') SCREENS[current.name](current.arg); else if (game) game.relabel(); });
  G.on('player', function () { renderTop(); });

  // ------------------------------------------------------------------ pencere
  function modal(html, opts) {
    closeModal();
    var m = document.createElement('div'); m.className = 'modal'; m.id = 'modal';
    m.innerHTML = '<div class="dialog' + (opts && opts.wide ? ' wide' : '') + '" role="dialog" aria-modal="true">' + html + '</div>';
    m.addEventListener('click', function (e) { if (e.target === m && !(opts && opts.sticky)) closeModal(); if (e.target.closest('[data-close]')) closeModal(); });
    document.body.appendChild(m);
    var f = m.querySelector('[autofocus]') || m.querySelector('button'); if (f) f.focus();
    return m;
  }
  function closeModal() { var m = document.getElementById('modal'); if (m) { m.remove(); if (m.onclose) m.onclose(); } }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (document.getElementById('modal')) { var m = document.getElementById('modal'); if (!m.dataset.sticky) closeModal(); return; }
    if (game && game.pause) game.pause();
  });
  function head(title, backTo) { return '<div class="head"><button class="icon-btn" type="button" data-go="' + (backTo || 'home') + '" aria-label="' + esc(t('back')) + '">' + UI.back + '</button><h2>' + esc(title) + '</h2></div>'; }
  screenEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-go]'); if (!b) return;
    A.play('click'); leaveGame(); show(b.dataset.go);
  });
  function toastGlobal(svg, text) {
    var host = document.querySelector('.stage') || document.body;
    var d = document.createElement('div'); d.className = 'toast'; if (host === document.body) { d.style.position = 'fixed'; d.style.bottom = '20px'; }
    d.innerHTML = (svg || '') + '<span>' + esc(text) + '</span>';
    host.appendChild(d); setTimeout(function () { d.remove(); }, 2300);
  }

  // ------------------------------------------------------------------ ana sayfa
  function home() {
    var stars = totalStars(); var max = L.MAX_STARS;
    var today = L.dayKey(); var dailyDone = data.daily.last === today;
    var fan = [['back', -26, -86, 10], ['space/rocket', -13, -44, 0], ['fruit/strawberry', 0, 0, -8], ['sea/fish', 13, 44, 0], ['back', 26, 86, 10]].map(function (f, i) {
      var inner = f[0] === 'back' ? I.BACKS[settings.back] : iconOf(f[0]);
      return '<div class="mini ' + (f[0] === 'back' ? 'back' : 'face') + '" style="transform:translate(' + f[2] + 'px,' + f[3] + 'px) rotate(' + f[1] + 'deg);animation-delay:' + (i * 70) + 'ms">' + inner + '</div>';
    }).join('');
    var title = esc(t('title')).replace(/(\S+)$/, '<em>$1</em>');
    screenEl.innerHTML = '<div class="wrap"><div class="hero"><div><h1>' + title + '</h1><p>' + esc(t('tagline')) + '</p></div><div class="fan" aria-hidden="true">' + fan + '</div></div>' +
      '<div class="modes">' +
      '<button class="mode" id="m-camp" style="--mc:#3b82f6"><span class="ico">' + iconOf('space/rocket') + '</span><b>' + esc(t('home.campaign')) + '</b><small>' + esc(t('home.campaignSub', { n: stars, max: max })) + '</small><span class="meter"><i style="width:' + Math.round(stars / max * 100) + '%"></i></span></button>' +
      '<button class="mode daily" id="m-daily"><span class="ico">' + iconOf('space/sun') + '</span>' + (data.daily.streak && (dailyDone || data.daily.last === L.dayKey(new Date(Date.now() - 864e5))) ? '<span class="badge">' + esc(t('home.streak', { n: data.daily.streak })) + '</span>' : '') +
      '<b>' + esc(t('home.daily')) + '</b><small>' + esc(dailyDone ? t('home.dailyDone', { score: num(data.daily.history[today].score) }) : t('home.dailySub')) + '</small></button>' +
      '<button class="mode" id="m-free" style="--mc:#22c55e"><span class="ico">' + iconOf('shapes/hexagon-green') + '</span><b>' + esc(t('home.free')) + '</b><small>' + esc(t('home.freeSub')) + '</small></button>' +
      '<button class="mode" id="m-multi" style="--mc:#a855f7"><span class="ico">' + iconOf('sea/octopus') + '</span><b>' + esc(t('home.multi')) + '</b><small>' + esc(t('home.multiSub')) + '</small></button>' +
      '</div><div class="links"><button class="btn" id="l-ach">' + UI.medal + esc(t('home.achievements')) + '</button><button class="btn" id="l-lb">' + UI.trophy + esc(t('home.leaderboards')) + '</button><button class="btn" id="l-help">' + UI.help + esc(t('home.howto')) + '</button></div>' +
      (G.env === 'hub' && !G.player.signedIn ? '<div class="signin"><p>' + esc(t('signInHint')) + '</p><button class="btn primary" id="signin">' + esc(t('signIn')) + '</button></div>' : '') + '</div>';
    $('#m-camp').onclick = function () { A.play('click'); show('campaign'); };
    $('#m-daily').onclick = function () { A.play('click'); startDaily(); };
    $('#m-free').onclick = function () { A.play('click'); show('free'); };
    $('#m-multi').onclick = function () { A.play('click'); show('multi'); };
    $('#l-ach').onclick = openAchievements; $('#l-lb').onclick = openBoards; $('#l-help').onclick = openHowto;
    var si = $('#signin'); if (si) si.onclick = function () { G.ui.signIn(); };
  }

  // ------------------------------------------------------------------ kampanya
  function levelTags(Lv) {
    var tags = [];
    if (Lv.timer) tags.push(UI.clock);
    if (Lv.shuffleEvery) tags.push(UI.shuffle);
    if (Lv.shiftOnMismatch) tags.push(UI.shift);
    if (Lv.rotateEvery) tags.push(UI.rotate);
    return tags.join('');
  }
  function campaign() {
    var curKey = null;
    L.CHAPTERS.forEach(function (ch, ci) { ch.levels.forEach(function (_, li) { if (!curKey && L.isUnlocked(data.progress, ci, li) && !(data.progress[L.levelKey(ci, li)] || {}).stars) curKey = L.levelKey(ci, li); }); });
    var html = head(t('home.campaign')) + '<div class="wrap chapters">';
    L.CHAPTERS.forEach(function (ch, ci) {
      var open = L.isUnlocked(data.progress, ci, 0);
      var themeIcon = ch.theme === 'mix' ? iconOf('space/galaxy') : I.svg(ch.theme, I.THEMES[ch.theme].ids[ch.theme === 'shapes' ? 13 : 0]);
      html += '<div class="chapter' + (open ? '' : ' locked') + '" style="--ch:' + ch.accent + '"><div class="top"><div class="num">' + themeIcon + '</div><div class="t"><h3>' + (ci + 1) + '. ' + esc(t('chapter.' + ch.id + '.name')) + '</h3><p>' +
        esc(open ? t('chapter.' + ch.id + '.desc') : t('chapter.locked')) + '</p></div><div class="st">' + UI.star(true) + num(L.chapterStars(data.progress, ci)) + '/' + ch.levels.length * 3 + '</div></div><div class="levels">';
      ch.levels.forEach(function (Lv, li) {
        var key = L.levelKey(ci, li); var p = data.progress[key]; var un = L.isUnlocked(data.progress, ci, li);
        var st = p ? p.stars : 0;
        html += '<button class="lvl' + (key === curKey ? ' cur' : '') + '" data-ci="' + ci + '" data-li="' + li + '"' + (un ? '' : ' disabled') + ' aria-label="' + esc(t('chapter.level', { label: L.levelLabel(ci, li) })) + '">' +
          '<span class="tags">' + levelTags(Lv) + '</span>' + (un ? '<span>' + (li + 1) + '</span><span class="stars">' + UI.star(st > 0) + UI.star(st > 1) + UI.star(st > 2) + '</span>' : '<span class="lock">' + UI.lock + '</span>') + '</button>';
      });
      html += '</div></div>';
    });
    screenEl.innerHTML = html + '</div>';
    screenEl.querySelectorAll('.lvl').forEach(function (b) { b.onclick = function () { A.play('click'); startCampaign(Number(b.dataset.ci), Number(b.dataset.li)); }; });
    var cur = screenEl.querySelector('.lvl.cur'); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' });
  }

  // ------------------------------------------------------------------ serbest oyun
  function themeAvailable(th) { var need = I.THEME_UNLOCK[th]; return !need || L.chapterDone(data.progress, Number(need.slice(1)) - 1); }
  function themePicker(selected, attr) {
    return Object.keys(I.THEMES).map(function (th) {
      var ok = themeAvailable(th); var need = I.THEME_UNLOCK[th];
      return '<button type="button" ' + attr + '="' + th + '" aria-pressed="' + (selected === th) + '"' + (ok ? '' : ' disabled title="' + esc(t('theme.lockedBy', { chapter: t('chapter.' + need + '.name') })) + '"') + '>' +
        I.svg(th, I.THEMES[th].ids[0]) + esc(t('theme.' + th)) + (ok ? '' : ' ' + UI.lock) + '</button>';
    }).join('');
  }
  function free() {
    var f = settings.free; if (!themeAvailable(f.theme)) f.theme = 'space';
    var sizes = L.SIZES.map(function (s) { return '<button type="button" data-size="' + s.id + '" aria-pressed="' + (f.size === s.id) + '">' + s.id.replace('x', '×') + '</button>'; }).join('');
    function tog(k, icon) { return '<label class="tog">' + (icon || '') + '<span style="flex:1">' + esc(t('free.' + k)) + '</span><input type="checkbox" data-tog="' + k + '"' + (f[k] ? ' checked' : '') + '></label>'; }
    screenEl.innerHTML = head(t('free.title')) + '<div class="wrap"><div class="pane setup">' +
      '<div class="field"><span>' + esc(t('free.size')) + '</span><div class="seg">' + sizes + '</div></div>' +
      '<div class="field"><span>' + esc(t('free.set')) + '</span><div class="seg"><button type="button" data-set="2" aria-pressed="' + (f.setSize !== 3) + '">' + esc(t('free.pairs')) + '</button><button type="button" data-set="3" aria-pressed="' + (f.setSize === 3) + '">' + esc(t('free.triples')) + '</button></div></div>' +
      '<div class="field"><span>' + esc(t('free.theme')) + '</span><div class="seg">' + themePicker(f.theme, 'data-theme') + '</div></div>' +
      '<div class="field"><span>' + esc(t('free.rules')) + '</span><div class="toggles">' + tog('timer', UI.clock) + tog('shuffle', UI.shuffle) + tog('shift', UI.shift) + tog('rotate', UI.rotate) + tog('specials', I.svg('space', '@joker')) + '</div></div>' +
      '<p class="muted small">' + esc(t('free.classicNote')) + '</p>' +
      '<div class="row"><button class="btn primary" id="go">' + esc(t('start')) + '</button></div></div></div>';
    screenEl.querySelectorAll('[data-size]').forEach(function (b) { b.onclick = function () { f.size = b.dataset.size; saveSettings(); free(); }; });
    screenEl.querySelectorAll('[data-set]').forEach(function (b) { b.onclick = function () { f.setSize = Number(b.dataset.set); saveSettings(); free(); }; });
    screenEl.querySelectorAll('[data-theme]').forEach(function (b) { b.onclick = function () { f.theme = b.dataset.theme; saveSettings(); free(); }; });
    screenEl.querySelectorAll('[data-tog]').forEach(function (c) { c.onchange = function () { f[c.dataset.tog] = c.checked; saveSettings(); }; });
    $('#go').onclick = function () { A.play('click'); startFree(); };
  }
  function isClassic(f) { return f.size === '6x6' && f.setSize !== 3 && !f.timer && !f.shuffle && !f.shift && !f.rotate && !f.specials; }

  // ------------------------------------------------------------------ birlikte oyna
  function multi() {
    var lo = settings.local; if (!themeAvailable(lo.theme)) lo.theme = 'space';
    var meName = G.player.name || t('multi.playerN', { n: 1 });
    var names = ''; for (var i = 0; i < lo.n; i++) names += '<input class="input" maxlength="16" data-name="' + i + '" value="' + esc(lo.names[i] || (i === 0 ? meName : t('multi.playerN', { n: i + 1 }))) + '" aria-label="' + esc(t('multi.playerN', { n: i + 1 })) + '" style="box-shadow:inset 0 0 0 2px ' + PCOL[i] + '">';
    var sizes = L.SIZES.filter(function (s) { return s.rows * s.cols >= 16; }).map(function (s) { return '<button type="button" data-lsize="' + s.id + '" aria-pressed="' + (lo.size === s.id) + '">' + s.id.replace('x', '×') + '</button>'; }).join('');
    var canOnline = G.env === 'hub' || (G.version !== 'lite' && typeof BroadcastChannel !== 'undefined');
    screenEl.innerHTML = head(t('multi.title')) + '<div class="wrap cards2">' +
      '<div class="pane setup"><div><h3>' + esc(t('multi.local')) + '</h3><p class="muted small">' + esc(t('multi.localSub')) + '</p></div>' +
      '<div class="field"><span>' + esc(t('multi.players')) + '</span><div class="seg">' + [2, 3, 4].map(function (n) { return '<button type="button" data-n="' + n + '" aria-pressed="' + (lo.n === n) + '">' + n + '</button>'; }).join('') + '</div></div>' +
      '<div class="names">' + names + '</div>' +
      '<div class="field"><span>' + esc(t('free.size')) + '</span><div class="seg">' + sizes + '</div></div>' +
      '<div class="field"><span>' + esc(t('free.theme')) + '</span><div class="seg">' + themePicker(lo.theme, 'data-ltheme') + '</div></div>' +
      '<label class="tog">' + I.svg('space', '@joker') + '<span style="flex:1">' + esc(t('free.specials')) + '</span><input type="checkbox" id="lspec"' + (lo.specials ? ' checked' : '') + '></label>' +
      '<div class="row"><button class="btn primary" id="lgo">' + esc(t('start')) + '</button></div></div>' +
      '<div class="pane setup"><div><h3>' + esc(t('multi.online')) + '</h3><p class="muted small">' + esc(canOnline ? t('multi.onlineSub') : t('multi.offline')) + '</p></div>' +
      '<div class="row"><button class="btn primary" id="ogo"' + (canOnline ? '' : ' disabled') + '>' + esc(t('multi.online')) + '</button></div></div></div>';
    function keepNames() { screenEl.querySelectorAll('[data-name]').forEach(function (inp) { lo.names[Number(inp.dataset.name)] = inp.value.trim(); }); saveSettings(); }
    screenEl.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { keepNames(); lo.n = Number(b.dataset.n); saveSettings(); multi(); }; });
    screenEl.querySelectorAll('[data-lsize]').forEach(function (b) { b.onclick = function () { keepNames(); lo.size = b.dataset.lsize; saveSettings(); multi(); }; });
    screenEl.querySelectorAll('[data-ltheme]').forEach(function (b) { b.onclick = function () { keepNames(); lo.theme = b.dataset.ltheme; saveSettings(); multi(); }; });
    $('#lspec').onchange = function () { lo.specials = this.checked; saveSettings(); };
    $('#lgo').onclick = function () {
      keepNames(); A.play('click');
      var players = []; for (var i = 0; i < lo.n; i++) players.push({ id: 'p' + i, name: (lo.names[i] || t('multi.playerN', { n: i + 1 })).slice(0, 16), avatar: null });
      var cfg = L.freeConfig({ size: lo.size, setSize: 2, theme: lo.theme, specials: lo.specials, players: lo.n });
      if (cfg.specials) { delete cfg.specials.key; delete cfg.specials.lock; delete cfg.specials.freeze; delete cfg.specials.time; L.fitLayout(cfg); }
      startGame({ mode: 'local', cfg: cfg, players: players, title: t('multi.local'), sub: lo.size.replace('x', '×') + ' · ' + t('theme.' + lo.theme) });
    };
    $('#ogo').onclick = function () {
      A.play('click');
      // Sitede sitenin lobisi açılır; tek başına kipte SDK sekmeler arası deneme odasına girer. İkisinde de "room" olayı gelir.
      G.rooms.openLobby().then(function () { if (G.rooms.inRoom) onlineLobby(); }).catch(function () { toastGlobal('', t('multi.offline')); });
    };
  }

  // ------------------------------------------------------------------ oyun
  var game = null;
  function leaveGame() { if (game) { game.destroy(); game = null; } closeModal(); }

  function startCampaign(ci, li) {
    var cfg = L.campaignConfig(ci, li);
    startGame({ mode: 'campaign', cfg: cfg, ci: ci, li: li, title: t('chapter.level', { label: L.levelLabel(ci, li) }) + ' · ' + t('chapter.' + L.CHAPTERS[ci].id + '.name'), sub: t('theme.' + cfg.theme) });
  }
  function startDaily() {
    var key = L.dayKey(); var cfg = L.dailyConfig(key);
    startGame({ mode: 'daily', cfg: cfg, day: key, title: t('home.daily'), sub: G.i18n.date(new Date(), { dateStyle: 'long' }) + ' · ' + t('theme.' + cfg.theme) });
  }
  function startFree() {
    var f = settings.free; var cfg = L.freeConfig(f);
    startGame({ mode: 'free', cfg: cfg, classic: isClassic(f), title: t('home.free'), sub: f.size.replace('x', '×') + ' · ' + t(f.setSize === 3 ? 'free.triples' : 'free.pairs') + ' · ' + t('theme.' + f.theme) });
  }

  /** Oyun ekranı. Yerel oyunda motor burada; çevrimiçinde motor kurucudadır ve ekran oda durumundan çizilir. */
  function startGame(opt) {
    leaveGame();
    current = { name: 'game', arg: null };
    screenEl.className = 'screen game';
    var cfg = opt.cfg; var online = opt.mode === 'online';
    var mp = opt.mode === 'local' || online;
    screenEl.innerHTML = '<div class="hud"><button class="icon-btn" id="g-back" type="button" aria-label="' + esc(t('menu')) + '">' + UI.back + '</button><div class="title"><b>' + esc(opt.title) + '</b><small>' + esc(opt.sub || '') + '</small></div>' +
      (mp ? '' : '<div class="stat"><small>' + esc(t('hud.moves')) + '</small><b id="h-moves">0</b></div>') +
      (cfg.timer && !mp ? '<div class="stat time" id="h-time-w"><small>' + esc(t('hud.time')) + '</small><b id="h-time"></b></div>' : '') +
      (mp ? '<div class="stat"><small>' + esc(t('hud.sets')) + '</small><b id="h-sets">0</b></div>' : '<div class="stat"><small>' + esc(t('hud.score')) + '</small><b id="h-score">0</b></div>') +
      (online ? '' : '<button class="icon-btn" id="g-pause" type="button" aria-label="' + esc(t('hud.pause')) + '">' + UI.pause + '</button>') + '</div>' +
      (cfg.timer && !mp ? '<div class="timebar" id="h-bar"><i></i></div>' : '') + (mp ? '<div class="players-bar" id="h-players"></div>' : '') + '<div class="stage" id="stage"></div>';
    var stage = $('#stage');
    var engine = online ? null : E.create(cfg);
    var board = HK.Board(stage, { theme: cfg.theme, back: settings.back, t: t, onFlip: onFlip });
    board.fx.enabled = !applyMotion();
    var view = online ? opt.snap.v : engine.view();
    var locked = false; var paused = false; var resolveT = 0; var loopT = 0; var last = performance.now(); var ended = false; var lastTick = -1;
    var comboEl = null;
    function currentMe() { return G.rooms.me; }

    function toast(svg, text) {
      var d = document.createElement('div'); d.className = 'toast'; d.innerHTML = (svg || '') + '<span>' + esc(text) + '</span>';
      stage.querySelectorAll('.toast').forEach(function (x) { x.remove(); });
      stage.appendChild(d); setTimeout(function () { d.remove(); }, 2300);
    }
    function banner(text) { var d = document.createElement('div'); d.className = 'banner'; d.innerHTML = '<b>' + esc(text) + '</b>'; stage.appendChild(d); setTimeout(function () { d.remove(); }, 1500); }
    function players() { return online ? game.snap.players : opt.players; }
    function hud() {
      if (!mp) {
        $('#h-moves').textContent = num(view.moves) + ' / ' + num(view.par);
        $('#h-score').textContent = num(view.score);
        if (view.timed) {
          var tw = $('#h-time-w'); $('#h-time').textContent = fmtTime(view.timeLeft);
          var low = view.timeLeft < 10000; var frozen = view.freezeLeft > 0;
          tw.classList.toggle('low', low && !frozen); tw.classList.toggle('frozen', frozen);
          var bar = $('#h-bar'); bar.classList.toggle('low', low && !frozen); bar.classList.toggle('frozen', frozen);
          bar.firstChild.style.transform = 'scaleX(' + Math.max(0, Math.min(1, view.timeLeft / view.timeTotal)) + ')';
        }
      } else {
        $('#h-sets').textContent = num(view.matches) + ' / ' + num(view.sets);
        var ps = players();
        $('#h-players').innerHTML = ps.map(function (p, i) {
          var av = p.avatar ? '<img alt="" src="' + esc(p.avatar) + '">' : '<span class="dot" style="background:' + PCOL[i] + '">' + esc((p.name || '?').charAt(0).toUpperCase()) + '</span>';
          var isMe = online && p.id === currentMe();
          var offTag = online && p.offline && !p.gone ? '<span class="pl-tag">' + esc(t('multi.disconnected')) + '</span>' : '';
          var repBtn = online && !isMe && G.rooms.report ? '<button type="button" class="btn-report" data-report="' + esc(p.id) + '" aria-label="' + esc(t('multi.reportPlayer', { name: p.name || t('guest') })) + '">' + esc(t('multi.report')) + '</button>' : '';
          return '<div class="pl' + (view.turn === i && view.phase === 'play' ? ' on' : '') + (p.gone ? ' gone' : '') + (p.offline && !p.gone ? ' off' : '') + '" style="--pc:' + PCOL[i] + '">' + av + '<span>' + esc(p.name) + (isMe ? ' (' + esc(t('you')) + ')' : '') + '</span>' + offTag + '<b>' + num(view.playerScores[i] || 0) + '</b>' + repBtn + '</div>';
        }).join('');
      }
    }
    function myTurn() { if (!online) return true; var ps = game.snap.players; return ps[view.turn] && ps[view.turn].id === currentMe(); }

    /** Olayların sesi, efekti ve bildirimi. Yerel ve çevrimiçi aynı yoldan geçer. */
    function effects(ev, peekList) {
      ev.forEach(function (e) {
        if (e.t === 'flip') A.play('flip');
        if (e.t === 'match') {
          A.play('match', e.combo);
          var ids = e.ids || []; var c = ids.length ? board.center(ids[0]) : null;
          ids.forEach(function (id) { var p = board.center(id); board.fx.ring(p.x, p.y, '#34d399'); });
          if (c) board.fx.burst(c.x, c.y, ['#fde047', '#34d399', '#ffffff', '#60a5fa'], 16, 3.5);
          if (e.combo >= 2 && !mp) {
            if (comboEl) comboEl.remove();
            comboEl = document.createElement('div'); comboEl.className = 'combo'; comboEl.textContent = t('hud.combo', { n: e.combo }); stage.appendChild(comboEl);
            var ce = comboEl; setTimeout(function () { ce.remove(); }, 1200);
          }
          if (e.joker && e.gain) toast(I.svg('space', '@joker'), t('event.joker'));
        }
        if (e.t === 'mismatch') { A.play('miss'); board.flash(e.ids || [], 'miss', 600); }
        if (e.t === 'peek') { A.play('special'); toast(I.svg('space', '@eye'), t('event.peek')); }
        if (e.t === 'freeze') { A.play('freeze'); toast(I.svg('space', '@freeze'), t('event.freeze')); }
        if (e.t === 'time') { A.play('time'); toast(I.svg('space', '@time'), t('event.time', { n: e.s })); }
        if (e.t === 'unlock') { A.play('unlock'); toast(I.svg('space', '@key'), t('event.unlock')); }
        if (e.t === 'bomb') { A.play('bomb'); var p = board.center(e.id); board.fx.explode(p.x, p.y); board.shake(); toast(I.svg('space', '@bomb'), t('event.bomb')); }
        if (e.t === 'shuffle' && !ev.some(function (x) { return x.t === 'bomb'; })) { A.play('shuffle'); toast(UI.shuffle, t('event.shuffle')); }
        if (e.t === 'shift') { A.play('shuffle'); toast(UI.shift, t('event.shift')); }
        if (e.t === 'rotate') { A.play('rotate'); toast(UI.rotate, t('event.rotate')); }
        if (e.t === 'deny') { if (e.locked) { A.play('deny'); board.flash([e.id], 'deny', 450); toast(I.lockSvg(), t('event.locked')); } }
        if (e.t === 'turn' && online && myTurn()) toast('', t('hud.yourTurn'));
      });
      if (peekList) { locked = true; board.peek(peekList, E.PEEK_MS, function () { locked = false; }); }
    }

    // ---------------------------------------------------------------- yerel oyun
    function onFlip(id) {
      if (ended || paused) return;
      if (online) { if (locked || !myTurn() || view.phase !== 'play' || view.pending) return; game.sendFlip(id); return; }
      if (locked || (mp && engine.state.pending)) return;
      var ev = engine.flip(id);
      apply(ev);
    }
    function apply(ev) {
      view = engine.view(); board.render(view);
      var pk = ev.some(function (e) { return e.t === 'peek'; }) ? engine.view({ reveal: true }).cards.filter(function (c) { return c.st === 'down'; }) : null;
      effects(ev, pk); hud();
      track(ev);
      if (engine.state.pending && !resolveT) resolveT = setTimeout(function () { resolveT = 0; if (game && !ended) apply(engine.resolve()); }, mp ? ON.RESOLVE_MS : 820);
      var end = ev.filter(function (e) { return e.t === 'win' || e.t === 'lose'; })[0];
      if (end) { ended = true; setTimeout(function () { finish(end.result); }, end.t === 'win' ? 700 : 300); }
    }
    function track(ev) {
      var mine = online ? game.snap.players.map(function (p) { return p.id; }).indexOf(currentMe()) : -1;
      ev.forEach(function (e) {
        if (online && e.player !== mine) return;
        if (e.t === 'match' && e.gain) { data.stats.matches++; unlock('ilk-eslesme'); if (data.stats.matches >= 500) unlock('bes-yuz'); if (e.combo >= 5 && !mp) unlock('kombo-5'); }
        if (e.t === 'bomb') unlock('bomba');
      });
      if (engine) {
        Object.keys(engine.state.specialsUsed).forEach(function (k) { data.stats.specials[k] = 1; });
        if (['eye', 'joker', 'freeze', 'time', 'key'].every(function (k) { return data.stats.specials[k]; })) unlock('ozel-kartlar');
      }
    }
    function loop() {
      var now = performance.now(); var dt = Math.min(250, now - last); last = now;
      if (!paused && !ended && !locked && engine) {
        var ev = engine.tick(dt);
        if (!engine.state.timed) { if (ev.length) apply(ev); loopT = requestAnimationFrame(loop); return; }
        view = engine.view(); hud();
        var secs = Math.ceil(view.timeLeft / 1000);
        if (secs <= 10 && secs !== lastTick && view.freezeLeft <= 0) { lastTick = secs; A.play('tick'); }
        if (ev.length) apply(ev);
      }
      loopT = requestAnimationFrame(loop);
    }

    function pause() {
      if (online || ended || paused) return;
      paused = true;
      var m = modal('<div class="result"><h2>' + esc(t('hud.pause')) + '</h2><div class="actions" style="margin-top:18px"><button class="btn primary" id="p-res" autofocus>' + esc(t('resume')) + '</button><button class="btn" id="p-retry">' + esc(t('retry')) + '</button><button class="btn" id="p-menu">' + esc(t('menu')) + '</button></div></div>', { sticky: true });
      m.onclose = function () { paused = false; last = performance.now(); };
      $('#p-res').onclick = closeModal;
      $('#p-retry').onclick = function () { closeModal(); startGame(Object.assign({}, opt, { cfg: Object.assign({}, cfg, { seed: opt.mode === 'daily' ? cfg.seed : Date.now() }) })); };
      $('#p-menu').onclick = function () { closeModal(); backToMenu(); };
    }
    function backToMenu() {
      if (online) { leaveGame(); G.rooms.leave().catch(function () {}); show('multi'); return; }
      var to = opt.mode === 'campaign' ? 'campaign' : opt.mode === 'free' ? 'free' : opt.mode === 'local' ? 'multi' : 'home';
      leaveGame(); show(to);
    }
    $('#g-back').onclick = function () { A.play('click'); if (online) { backToMenu(); return; } if (ended) backToMenu(); else pause(); };
    var pb = $('#g-pause'); if (pb) pb.onclick = pause;

    // ---------------------------------------------------------------- bitiş
    function finish(r) {
      cancelAnimationFrame(loopT);
      data.stats.games++;
      if (mp) return finishMulti();
      if (r.won) { A.play('win'); board.fx.confetti(stage.clientWidth); } else A.play('lose');
      if (r.won && r.perfect && view.sets >= 8) unlock('kusursuz');
      var extra = ''; var best = 0; var newBest = false; var note = '';
      var buttons = '<button class="btn" id="r-menu">' + esc(t('menu')) + '</button><button class="btn" id="r-retry">' + esc(t('retry')) + '</button>';
      if (opt.mode === 'campaign') {
        var key = L.levelKey(opt.ci, opt.li); var p = data.progress[key] || { stars: 0, score: 0 };
        newBest = r.won && r.score > (p.score || 0);
        if (r.won) data.progress[key] = { stars: Math.max(p.stars || 0, r.stars), score: Math.max(p.score || 0, r.score), moves: Math.min(p.moves || 1e9, r.moves) };
        best = data.progress[key] ? data.progress[key].score : 0;
        if (r.won) {
          submit('yildiz', totalStars());
          if (L.chapterDone(data.progress, 0)) unlock('ilk-bolum');
          if (L.chapterDone(data.progress, 4)) unlock('uclu');
          if (L.chapterDone(data.progress, 5)) unlock('kampanya');
          if (L.CHAPTERS.some(function (_, ci) { return L.chapterStars(data.progress, ci) === L.CHAPTERS[ci].levels.length * 3; })) unlock('uc-yildiz');
          if (totalStars() >= L.MAX_STARS) unlock('usta');
          var nl = opt.li + 1 < L.CHAPTERS[opt.ci].levels.length ? [opt.ci, opt.li + 1] : opt.ci + 1 < L.CHAPTERS.length ? [opt.ci + 1, 0] : null;
          if (nl) buttons += '<button class="btn primary" id="r-next" autofocus>' + esc(t('next')) + '</button>';
        }
      }
      if (opt.mode === 'daily') {
        var dk = opt.day; var first = data.daily.last !== dk;
        if (r.won && first) {
          var yest = L.dayKey(new Date(new Date(dk + 'T12:00:00').getTime() - 864e5));
          data.daily.streak = data.daily.last === yest ? data.daily.streak + 1 : 1;
          data.daily.bestStreak = Math.max(data.daily.bestStreak || 0, data.daily.streak);
          data.daily.last = dk; data.daily.history[dk] = { score: r.score, stars: r.stars };
          var keys = Object.keys(data.daily.history).sort(); while (keys.length > 60) delete data.daily.history[keys.shift()];
          newBest = r.score > (data.daily.best || 0); data.daily.best = Math.max(data.daily.best || 0, r.score);
          submit('gunluk', r.score); submit('seri', data.daily.bestStreak);
          unlock('gunluk-ilk'); if (data.daily.streak >= 7) unlock('gunluk-7');
          note = t('result.dailyNote');
        } else if (r.won) note = t('result.practice');
        best = data.daily.best;
      }
      if (opt.mode === 'free') {
        var fk = cfg.rows + 'x' + cfg.cols + '-' + cfg.setSize;
        newBest = r.won && r.score > (data.best.free[fk] || 0);
        if (r.won) data.best.free[fk] = Math.max(data.best.free[fk] || 0, r.score);
        best = data.best.free[fk] || 0;
        if (r.won && opt.classic) {
          extra = '<div><span>' + esc(t('boards.klasik-6x6')) + '</span><b>' + fmtTime(r.elapsed) + '</b></div>';
          if (!data.best.classic || r.elapsed < data.best.classic) data.best.classic = r.elapsed;
          submit('klasik-6x6', Math.round(r.elapsed));
          if (r.elapsed < 90000) unlock('hizli');
        }
      }
      saveData();
      var stars = '<div class="bigstars">' + [1, 2, 3].map(function (i) { return '<span class="s">' + UI.star(true) + '</span>'; }).join('') + '</div>';
      var lines = '<div class="lines"><div><span>' + esc(t('result.moves')) + '</span><b>' + num(r.moves) + ' / ' + num(r.par) + '</b></div><div><span>' + esc(t('result.time')) + '</span><b>' + fmtTime(r.elapsed) + '</b></div>' +
        '<div><span>' + esc(t('result.combo')) + '</span><b>×' + num(r.maxCombo) + '</b></div>' + (r.timeBonus ? '<div><span>' + esc(t('result.timeBonus')) + '</span><b>+' + num(r.timeBonus) + '</b></div>' : '') +
        (r.perfectBonus ? '<div><span>' + esc(t('result.perfect')) + '</span><b>+' + num(r.perfectBonus) + '</b></div>' : '') + extra + '</div>';
      modal('<div class="result"><h2>' + esc(r.won ? t('result.won') : t('result.lost')) + '</h2>' + (r.won ? stars : '') + '<div class="big-score">' + num(r.score) + '</div>' +
        (newBest ? '<span class="newbest">' + esc(t('result.newBest')) + '</span>' : best ? '<p class="muted small">' + esc(t('result.best', { score: num(best) })) + '</p>' : '') + lines +
        '<div class="actions">' + buttons + '</div>' + (note ? '<p class="note">' + esc(note) + '</p>' : '') + '</div>', { sticky: true });
      document.getElementById('modal').dataset.sticky = '1';
      if (r.won) document.querySelectorAll('.bigstars .s').forEach(function (s, i) { if (i < r.stars) setTimeout(function () { s.classList.add('on'); A.play('star', i); }, 350 + i * 260); });
      $('#r-menu').onclick = function () { backToMenu(); };
      $('#r-retry').onclick = function () { closeModal(); startGame(Object.assign({}, opt, { cfg: Object.assign({}, cfg, { seed: opt.mode === 'daily' ? cfg.seed : Date.now() }) })); };
      var nx = $('#r-next'); if (nx) nx.onclick = function () { closeModal(); var nl = opt.li + 1 < L.CHAPTERS[opt.ci].levels.length ? [opt.ci, opt.li + 1] : [opt.ci + 1, 0]; startCampaign(nl[0], nl[1]); };
    }
    function finishMulti() {
      A.play('win'); board.fx.confetti(stage.clientWidth);
      var snap = online ? game.snap : { players: opt.players, v: view };
      var rank = ON.ranking(snap);
      var top = rank[0]; var tie = rank.length > 1 && rank[1].sets === top.sets;
      if (snap.players.length >= 4 && !snap.ended) unlock('kalabalik');
      if (online && !tie && top.id === currentMe() && !snap.ended) unlock('cevrimici-zafer');
      saveData();
      var list = rank.map(function (p, k) { return '<div><span>' + (k + 1) + '. ' + esc(p.name) + (p.gone ? ' · ' + esc(t('multi.left')) : '') + '</span><b>' + esc(t('multi.sets', { n: p.sets })) + '</b></div>'; }).join('');
      var canAgain = !online || G.rooms.isHost;
      modal('<div class="result"><h2>' + esc(tie ? t('multi.tie') : t('multi.winner', { name: top.name })) + '</h2><div class="lines winner-list">' + list + '</div><div class="actions">' +
        '<button class="btn" id="r-menu">' + esc(t('menu')) + '</button>' + (canAgain ? '<button class="btn primary" id="r-again" autofocus>' + esc(t('multi.again')) + '</button>' : '') + '</div>' +
        (online && !canAgain ? '<p class="note">' + esc(t('multi.waitHost')) + '</p>' : '') + '</div>', { sticky: true });
      document.getElementById('modal').dataset.sticky = '1';
      $('#r-menu').onclick = function () { backToMenu(); };
      var ag = $('#r-again'); if (ag) ag.onclick = function () {
        closeModal();
        if (online) { game.toLobby(); return; }
        startGame(Object.assign({}, opt, { cfg: Object.assign({}, cfg, { seed: Date.now() }) }));
      };
    }

    // ---------------------------------------------------------------- başlangıç
    game = {
      pause: pause, snap: opt.snap || null,
      relabel: function () { hud(); board.render(view); },
      unlock: function () { locked = false; hud(); },
      destroy: function () { ended = true; cancelAnimationFrame(loopT); clearTimeout(resolveT); board.destroy(); if (opt.onDestroy) opt.onDestroy(); },
      /** Çevrimiçi: yeni oda durumu geldi. */
      onSnap: function (snap) {
        if (game.snap && snap.seq <= game.snap.seq) return;
        game.snap = snap; view = snap.v; var hp = $('#h-players');
    if (hp) hp.onclick = function (e) { var b = e.target && e.target.closest ? e.target.closest('[data-report]') : null; if (b) reportPlayer(b.dataset.report); };
    board.render(view); hud();
        var pk = snap.peek ? snap.peek : null;
        effects(snap.ev || [], pk);
        track(snap.ev || []);
        if ((view.phase === 'won' || snap.phase === 'ended') && !ended) { ended = true; setTimeout(function () { finish({}); }, 700); }
      },
      sendFlip: opt.sendFlip, toLobby: opt.toLobby,
    };
    board.render(view); hud();
    if (online && opt.snap) game.snap = opt.snap;
    if (!online) {
      loopT = requestAnimationFrame(loop);
      if (cfg.preview) {
        locked = true; banner(t('event.memorize'));
        setTimeout(function () { board.peek(engine.view({ reveal: true }).cards, cfg.preview, function () { locked = false; board.focusFirst(); }); }, 450);
      }
    }
    if (mp && !online) toast('', t('hud.turn', { name: opt.players[0].name }));
    return game;
  }

  // ------------------------------------------------------------------ çevrimiçi oda
  var host = null; var hostT = 0; var lobbyCfg = null;
  var disconnected = {}; var disconnectTimers = {}; var DISCONNECT_GRACE_MS = 12000;
  function reportPlayer(pid) {
    if (!pid || pid === G.rooms.me || !G.rooms.report) return;
    G.rooms.report(pid).catch(function (err) { if (err && err.code !== 'CANCELLED') toastGlobal('', t('multi.reportFailed')); });
  }
  function clearDisconnectTimers() {
    Object.keys(disconnectTimers).forEach(function (k) { clearTimeout(disconnectTimers[k]); delete disconnectTimers[k]; });
  }
  function armDisconnectTimer(pid) {
    if (!host || !G.rooms.isHost || disconnectTimers[pid]) return;
    disconnectTimers[pid] = setTimeout(function () {
      delete disconnectTimers[pid];
      if (!host || !G.rooms.isHost) return;
      var cur = G.rooms.players.filter(function (x) { return x.id === pid; })[0];
      if (cur && cur.connected !== false) return;
      // Koltuk silinmez (site geri dönüş süresi tanır, ayrılınca "leave" gelir); yalnız sırası geçer ki oyun beklemesin.
      publish((host.skipIfTurn(pid) || {}).state);
    }, DISCONNECT_GRACE_MS);
  }
  function roomPlayers() { return G.rooms.players.slice().sort(function (a, b) { return (a.joinedAt || 0) - (b.joinedAt || 0); }); }
  function publish(state) { if (!state) return; G.rooms.setState('hk', state).catch(function () {}); if (game && game.onSnap && state.t === 'game') game.onSnap(state); }
  function hostFlip(from, id) {
    if (!host) return;
    var r = host.flip(from, id);
    if (!r || !r.state) return;
    publish(r.state);
    if (r.resolveIn) { clearTimeout(hostT); hostT = setTimeout(function () { if (host) publish((host.resolve() || {}).state); }, r.resolveIn); }
  }
  function onlineLobby() {
    leaveGame();
    current = { name: 'lobby', arg: null };
    screenEl.className = 'screen';
    var st = G.rooms.state.hk;
    if (st && st.t === 'game' && st.phase === 'play') { joinRunning(st); return; }
    // Odaya yeni (ya da geri) giren oyuncu durumu kaçırmış olabilir: kurucudan güncel durumu iste.
    if (!G.rooms.isHost && !st) G.rooms.send({ t: 'sync' }, { to: 'host' }).catch(function () {});
    var isHost = G.rooms.isHost; var oc = settings.online; if (!themeAvailable(oc.theme)) oc.theme = 'space';
    var shown = isHost ? oc : (st && st.t === 'lobby' ? st.cfg : null);
    var ps = roomPlayers();
    var list = ps.map(function (p, i) {
      var av = p.avatar ? '<img alt="" src="' + esc(p.avatar) + '">' : '<span class="dot" style="background:' + PCOL[i % 4] + '">' + esc((p.name || '?').charAt(0).toUpperCase()) + '</span>';
      var isMe = p.id === G.rooms.me;
      var off = p.connected === false;
      var offTag = off ? '<span class="pl-tag">' + esc(t('multi.disconnected')) + '</span>' : '';
      var repBtn = !isMe && G.rooms.report ? '<button type="button" class="btn-report" data-report="' + esc(p.id) + '" aria-label="' + esc(t('multi.reportPlayer', { name: p.name || t('guest') })) + '">' + esc(t('multi.report')) + '</button>' : '';
      return '<div class="pl' + (off ? ' off' : '') + '" style="--pc:' + PCOL[i % 4] + '">' + av + '<span>' + esc(p.name || t('guest')) + (isMe ? ' (' + esc(t('you')) + ')' : '') + '</span>' + (p.id === G.rooms.hostId ? '<b style="color:var(--gold)">' + esc(t('multi.host')) + '</b>' : '') + offTag + repBtn + '</div>';
    }).join('');
    var sizes = L.SIZES.filter(function (s) { return s.rows * s.cols >= 16; }).map(function (s) { return '<button type="button" data-osize="' + s.id + '" aria-pressed="' + (shown && shown.size === s.id) + '"' + (isHost ? '' : ' disabled') + '>' + s.id.replace('x', '×') + '</button>'; }).join('');
    screenEl.innerHTML = '<div class="head"><button class="icon-btn" type="button" id="o-leave" aria-label="' + esc(t('multi.leave')) + '">' + UI.door + '</button><h2>' + esc(t('multi.online')) + '</h2></div><div class="wrap cards2">' +
      '<div class="pane"><p class="muted small">' + esc(t('multi.room', { code: '' })) + '</p><div class="code">' + esc(G.rooms.code || '') + '</div><div class="lobby-players">' + list + '</div>' +
      '<p class="muted small">' + esc(ps.length < 2 ? t('multi.waiting') : isHost ? '' : t('multi.waitHost')) + '</p>' +
      '<div class="row" style="margin-top:10px"><button class="btn" id="o-invite">' + esc(t('multi.invite')) + '</button></div></div>' +
      '<div class="pane setup">' + (shown ? '<div class="field"><span>' + esc(t('free.size')) + '</span><div class="seg">' + sizes + '</div></div>' +
      '<div class="field"><span>' + esc(t('free.theme')) + '</span><div class="seg">' + (isHost ? themePicker(oc.theme, 'data-otheme') : '<button type="button" aria-pressed="true" disabled>' + I.svg(shown.theme, I.THEMES[shown.theme].ids[0]) + esc(t('theme.' + shown.theme)) + '</button>') + '</div></div>' +
      '<label class="tog">' + I.svg('space', '@joker') + '<span style="flex:1">' + esc(t('free.specials')) + '</span><input type="checkbox" id="ospec"' + (shown.specials ? ' checked' : '') + (isHost ? '' : ' disabled') + '></label>' : '<p class="muted">' + esc(t('multi.waitHost')) + '</p>') +
      (isHost ? '<p class="muted small">' + esc(ps.length < 2 ? t('multi.needTwo') : '') + '</p><div class="row"><button class="btn primary" id="o-start"' + (ps.length < 2 || ps.length > 4 ? ' disabled' : '') + '>' + esc(t('start')) + '</button></div>' : '') + '</div></div>';
    $('#o-leave').onclick = function () { host = null; G.rooms.leave().catch(function () {}); show('multi'); };
    $('#o-invite').onclick = function () { G.ui.lobby().catch(function () {}); };
    screenEl.querySelectorAll('[data-report]').forEach(function (b) { b.onclick = function () { reportPlayer(b.dataset.report); }; });
    if (isHost) {
      var push = function () { saveSettings(); G.rooms.setState('hk', { t: 'lobby', cfg: { size: oc.size, theme: oc.theme, specials: oc.specials } }).catch(function () {}); };
      push();
      screenEl.querySelectorAll('[data-osize]').forEach(function (b) { b.onclick = function () { oc.size = b.dataset.osize; push(); onlineLobby(); }; });
      screenEl.querySelectorAll('[data-otheme]').forEach(function (b) { b.onclick = function () { oc.theme = b.dataset.otheme; push(); onlineLobby(); }; });
      $('#ospec').onchange = function () { oc.specials = this.checked; push(); };
      $('#o-start').onclick = function () { A.play('click'); hostStart(); };
    }
  }
  function hostStart() {
    var ps = roomPlayers().slice(0, 4).map(function (p) { return { id: p.id, name: (p.name || t('guest')).slice(0, 16), avatar: p.avatar || null }; });
    var oc = settings.online;
    var cfg = L.freeConfig({ size: oc.size, setSize: 2, theme: oc.theme, specials: oc.specials, players: ps.length, seed: 'oda:' + G.rooms.code + ':' + Date.now() + ':' + Math.random() });
    if (cfg.specials) { delete cfg.specials.key; delete cfg.specials.lock; delete cfg.specials.freeze; delete cfg.specials.time; L.fitLayout(cfg); }
    host = ON.createHost(cfg, ps);
    G.rooms.setProps({ started: true }).catch(function () {});
    var snap = host.snapshot([]);
    joinRunning(snap);
    publish(snap);
  }
  function joinRunning(snap) {
    startGame({ mode: 'online', cfg: { theme: snap.theme, timer: 0 }, snap: snap, title: t('multi.online'), sub: (G.rooms.code || ''),
      sendFlip: function (id) { if (G.rooms.isHost && host) hostFlip(G.rooms.me, id); else G.rooms.send({ t: 'flip', id: id }, { to: 'host' }).catch(function () {}); },
      toLobby: function () { host = null; G.rooms.setProps({ started: false }).catch(function () {}); onlineLobby(); },
    });
  }
  G.on('message', function (m) {
    if (!G.rooms.isHost || !m.data) return;
    if (m.data.t === 'flip' && host) hostFlip(m.from, m.data.id);
    if (m.data.t === 'sync') {
      // Geri gelen ya da yeni giren oyuncu güncel durumu ister; oyundaysa koltuğuna döner.
      if (host) { var rj = host.rejoin(m.from); publish((rj && rj.state) || host.snapshot([])); }
      else if (current.name === 'lobby') onlineLobby();
    }
  });
  function resyncOnline() {
    if (!G.rooms.inRoom) return;
    if (game && game.unlock) game.unlock();
    var st = G.rooms.state.hk;
    if (st && st.t === 'game') {
      if (game && game.onSnap && current.name === 'game') game.onSnap(st);
      else if (current.name === 'lobby' && st.phase === 'play') joinRunning(st);
    }
    if (host && G.rooms.isHost) publish(host.snapshot([]));
    else if (!G.rooms.isHost && current.name === 'game') G.rooms.send({ t: 'sync' }, { to: 'host' }).catch(function () {});
  }
  G.on('state', function (s) {
    if (s.key !== 'hk' || !s.value) return;
    var v = s.value;
    if (v.t === 'game') {
      if (game && game.onSnap && current.name === 'game') game.onSnap(v);
      else if (current.name === 'lobby' && v.phase === 'play') joinRunning(v);
    } else if (v.t === 'lobby' && !G.rooms.isHost && (current.name === 'lobby' || (current.name === 'game' && game && game.snap))) onlineLobby();
    else if (v.t === 'aborted' && current.name === 'game' && game && game.snap) { toastGlobal('', t('multi.hostLeft')); onlineLobby(); }
  });
  G.on('room', function () { if (current.name !== 'game') onlineLobby(); });
  G.on('player-join', function (p) {
    var wasOff = p && p.id && disconnected[p.id];
    if (p && p.id) { delete disconnected[p.id]; if (disconnectTimers[p.id]) { clearTimeout(disconnectTimers[p.id]); delete disconnectTimers[p.id]; } }
    if (wasOff && p.id !== G.rooms.me) toastGlobal('', t('multi.reconnected', { name: p.name || t('guest') }));
    if (current.name === 'lobby') { onlineLobby(); return; }
    if (host && G.rooms.isHost && p && p.id) {
      // Geri gelen oyuncu (sayfayı yenileyen ya da başka sayfadan dönen) aynı kimlikle koltuğuna döner.
      var res = host.rejoin(p.id) || host.setDisconnected(p.id, false);
      publish((res && res.state) || host.snapshot([]));
    }
  });
  G.on('player-update', function (p) {
    if (!p || !p.id) return;
    if (p.connected === false) {
      if (!disconnected[p.id]) {
        disconnected[p.id] = true;
        if (p.id !== G.rooms.me) toastGlobal('', t('multi.disconnectedToast', { name: p.name || t('guest') }));
      }
      if (host && G.rooms.isHost) {
        publish((host.setDisconnected(p.id, true) || {}).state);
        armDisconnectTimer(p.id);
      }
    } else if (disconnected[p.id]) {
      delete disconnected[p.id];
      if (disconnectTimers[p.id]) { clearTimeout(disconnectTimers[p.id]); delete disconnectTimers[p.id]; }
      if (p.id !== G.rooms.me) toastGlobal('', t('multi.reconnected', { name: p.name || t('guest') }));
      if (host && G.rooms.isHost) publish((host.setDisconnected(p.id, false) || {}).state || host.snapshot([]));
    }
    if (current.name === 'lobby') onlineLobby();
  });
  G.on('player-leave', function (p) {
    if (p && p.id) { delete disconnected[p.id]; if (disconnectTimers[p.id]) { clearTimeout(disconnectTimers[p.id]); delete disconnectTimers[p.id]; } }
    if (current.name === 'lobby') { onlineLobby(); return; }
    if (!host || !G.rooms.isHost) return;
    if (G.env === 'hub') { publish((host.leave(p.id) || {}).state); return; }
    // Tek başına kipte sekme yenilenince SDK hemen "ayrıldı" der: sitedeki gibi önce kopma sayılır, süre dolunca ayrılır.
    publish((host.setDisconnected(p.id, true) || {}).state);
    setTimeout(function () {
      if (!host || !G.rooms.isHost) return;
      if (G.rooms.players.some(function (x) { return x.id === p.id; })) return;
      publish((host.leave(p.id) || {}).state);
    }, 30000);
    armDisconnectTimer(p.id);
  });
  G.on('host', function (hostId) {
    var hp = G.rooms.players.filter(function (x) { return x.id === hostId; })[0];
    if (hp && G.rooms.inRoom) toastGlobal('', t('multi.hostChanged', { name: hp.name || t('guest') }));
    if (current.name === 'lobby') { onlineLobby(); return; }
    // Deste eski kurucudaydı: oyun sürdürülemez, odadakiler lobiye döner.
    if (G.rooms.isHost && !host && current.name === 'game' && game && game.snap) {
      clearDisconnectTimers();
      G.rooms.setProps({ started: false }).catch(function () {});
      G.rooms.setState('hk', { t: 'aborted' }).catch(function () {});
      toastGlobal('', t('multi.hostLeft'));
      onlineLobby();
    }
  });
  G.on('start', function () {
    if (current.name === 'lobby' && G.rooms.isHost && !host && roomPlayers().length >= 2) hostStart();
  });
  G.on('resume', resyncOnline);
  G.on('visibility', function (d) { if (d && !d.hidden) resyncOnline(); });
  G.on('net', function (d) { if (!d || d.online !== false) resyncOnline(); });
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', function () { if (!document.hidden) resyncOnline(); });
  }
  G.on('room-closed', function () { clearDisconnectTimers(); host = null; if (current.name === 'lobby' || (current.name === 'game' && game && game.snap)) { leaveGame(); show('multi'); } });
  G.on('kicked', function () { host = null; leaveGame(); show('multi'); });

  // ------------------------------------------------------------------ pencereler
  function openSettings() {
    A.play('click');
    var stars = totalStars();
    var backs = Object.keys(I.BACKS).map(function (k) {
      var need = I.BACK_UNLOCK[k]; var ok = stars >= need;
      return '<button type="button" data-back="' + k + '" aria-pressed="' + (settings.back === k) + '" aria-label="' + esc(t('back_.' + k)) + '"' + (ok ? '' : ' disabled data-need="' + esc(t('back_.needStars', { n: need })) + '"') + '>' + I.BACKS[k] + '</button>';
    }).join('');
    var langs = G.i18n.languages.map(function (l) { return '<option value="' + l + '"' + (l === G.i18n.lang ? ' selected' : '') + '>' + esc(G.i18n.name(l)) + '</option>'; }).join('');
    var nameLocked = G.player.signedIn;
    modal('<div class="head"><h2>' + esc(t('settings.title')) + '</h2><button class="icon-btn" data-close aria-label="' + esc(t('close')) + '">✕</button></div>' +
      '<section class="field"><span>' + esc(t('settings.name')) + '</span>' + (nameLocked ? '<p class="muted small">' + esc(t('settings.nameLocked')) + '</p>' :
        '<div class="row"><input class="input" id="s-name" maxlength="24" style="flex:1" placeholder="' + esc(t('settings.namePh')) + '" value="' + esc(G.player.name || '') + '"><button class="btn" id="s-name-save">' + esc(t('settings.save')) + '</button></div>') + '</section>' +
      '<section class="field"><span>' + esc(t('settings.language')) + '</span><select class="input" id="s-lang">' + langs + '</select></section>' +
      '<section class="field"><span>' + esc(t('settings.sound')) + '</span><div class="seg"><button type="button" data-snd="1" aria-pressed="' + settings.sound + '">' + esc(t('on')) + '</button><button type="button" data-snd="0" aria-pressed="' + !settings.sound + '">' + esc(t('off')) + '</button></div></section>' +
      '<section class="field"><span>' + esc(t('settings.motion')) + '</span><div class="seg">' + ['auto', 'full', 'reduced'].map(function (k) { return '<button type="button" data-mo="' + k + '" aria-pressed="' + (settings.motion === k) + '">' + esc(t('settings.motion' + k.charAt(0).toUpperCase() + k.slice(1))) + '</button>'; }).join('') + '</div></section>' +
      '<section class="field"><span>' + esc(t('settings.back')) + '</span><div class="backs">' + backs + '</div></section>' +
      '<section><button class="btn ghost" id="s-reset">' + esc(t('settings.reset')) + '</button></section>');
    var sn = $('#s-name-save'); if (sn) sn.onclick = function () { G.player.setName($('#s-name').value).then(function () { renderTop(); toastGlobal('', t('settings.saved')); }).catch(function () {}); };
    $('#s-lang').onchange = function () { G.i18n.set(this.value).then(function () { openSettings(); }); };
    document.querySelectorAll('[data-snd]').forEach(function (b) { b.onclick = function () { settings.sound = b.dataset.snd === '1'; A.enabled = settings.sound; saveSettings(); renderTop(); openSettings(); }; });
    document.querySelectorAll('[data-mo]').forEach(function (b) { b.onclick = function () { settings.motion = b.dataset.mo; saveSettings(); applyMotion(); openSettings(); }; });
    document.querySelectorAll('[data-back]').forEach(function (b) { b.onclick = function () { settings.back = b.dataset.back; saveSettings(); openSettings(); if (current.name === 'home') home(); }; });
    $('#s-reset').onclick = function () { if (window.confirm(t('settings.resetConfirm'))) { data = DEF(); saveData(); closeModal(); show('home'); } };
  }
  function openHowto() {
    A.play('click');
    var sp = ['eye', 'joker', 'bomb', 'freeze', 'time', 'key'].map(function (k) { return '<div><span class="ic">' + I.svg('space', '@' + k) + '</span><p>' + esc(t('howto.' + k)) + '</p></div>'; }).join('');
    var mech = [['shuffle', UI.shuffle], ['shift', UI.shift], ['rotate', UI.rotate]].map(function (m) { return '<div><span class="ic m">' + m[1] + '</span><p>' + esc(t('howto.' + m[0])) + '</p></div>'; }).join('');
    modal('<div class="head"><h2>' + esc(t('howto.title')) + '</h2><button class="icon-btn" data-close aria-label="' + esc(t('close')) + '">✕</button></div>' +
      '<section><p>' + esc(t('howto.basics')) + '</p><p class="muted" style="margin-top:8px">' + esc(t('howto.stars')) + '</p></section>' +
      '<section><h3>' + esc(t('howto.specials')) + '</h3><div class="help-list">' + sp + '</div></section>' +
      '<section><h3>' + esc(t('howto.mechanics')) + '</h3><div class="help-list">' + mech + '</div></section>' +
      '<section><p class="muted small">' + esc(t('howto.keys')) + '</p></section>', { wide: true });
  }
  function openAchievements() {
    A.play('click');
    var n = ACH.filter(function (id) { return data.ach[id]; }).length;
    var list = ACH.map(function (id) {
      var on = Boolean(data.ach[id]); var hidden = ACH_HIDDEN[id] && !on;
      return '<div class="a ' + (on ? 'on' : 'off') + '"><span class="m">' + (hidden ? UI.lock : iconOf(ACH_ICON[id])) + '</span><div><b>' + esc(hidden ? t('achievements.hidden') : t('ach.' + id + '.name')) + '</b><p>' + esc(hidden ? '' : t('ach.' + id + '.desc')) + '</p></div></div>';
    }).join('');
    modal('<div class="head"><h2>' + esc(t('achievements.title')) + '</h2><button class="icon-btn" data-close aria-label="' + esc(t('close')) + '">✕</button></div><p class="muted" style="margin-bottom:12px">' + esc(t('achievements.unlocked', { n: n, max: ACH.length })) + '</p><div class="ach">' + list + '</div>', { wide: true });
  }
  function openBoards(which) {
    A.play('click');
    var boards = ['yildiz', 'gunluk', 'klasik-6x6', 'seri'];
    var cur = typeof which === 'string' ? which : 'yildiz';
    var mine = { yildiz: num(totalStars()), gunluk: num(data.daily.best || 0), 'klasik-6x6': data.best.classic ? fmtTime(data.best.classic) : '–', seri: num(data.daily.bestStreak || 0) };
    modal('<div class="head"><h2>' + esc(t('boards.title')) + '</h2><button class="icon-btn" data-close aria-label="' + esc(t('close')) + '">✕</button></div><div class="seg tabs">' +
      boards.map(function (b) { return '<button type="button" data-lb="' + b + '" aria-pressed="' + (b === cur) + '">' + esc(t('boards.' + b)) + '</button>'; }).join('') + '</div><div class="lb" id="lb"><p class="muted">' + esc(t('loading')) + '</p></div>', { wide: true });
    document.querySelectorAll('[data-lb]').forEach(function (b) { b.onclick = function () { openBoards(b.dataset.lb); }; });
    G.scores.top(cur, { limit: 10 }).then(function (r) {
      var el = document.getElementById('lb'); if (!el) return;
      var rows = (r && r.top) || [];
      var fmt = function (s) { return cur === 'klasik-6x6' ? fmtTime(s) : num(s); };
      var html = rows.length ? rows.map(function (x) { return '<div class="r' + (r.me && r.me.rank === x.rank ? ' me' : '') + '"><span class="n">' + x.rank + '</span><img alt="" src="' + esc(x.avatar || DEFAULT_AVATAR) + '"><span>' + esc(x.name || t('guest')) + '</span><b>' + fmt(x.score) + '</b></div>'; }).join('')
        : '<p class="muted">' + esc(r && r.local ? t('boards.local') : t('boards.empty')) + '</p>';
      html += '<p class="muted small" style="margin-top:8px">' + esc(t('boards.you', { score: r && r.me && r.me.score != null ? fmt(r.me.score) : mine[cur] })) + '</p>';
      el.innerHTML = html;
    }).catch(function () { var el = document.getElementById('lb'); if (el) el.innerHTML = '<p class="muted">' + esc(t('boards.local')) + '</p><p class="muted small">' + esc(t('boards.you', { score: mine[cur] })) + '</p>'; });
  }

  var SCREENS = { home: home, campaign: campaign, free: free, multi: multi, lobby: onlineLobby };
  renderTop();
  if (G.rooms.inRoom) onlineLobby(); else show('home');
  G.ready();
})();
