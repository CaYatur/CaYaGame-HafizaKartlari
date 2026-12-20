/* CaYaGame SDK'sının küçük yedeği: oyun game.cayadev.com dışında açılıp asıl SDK yüklenemezse devreye girer.
   Yalnız bu oyunun kullandığı bölümler vardır: dil, misafir oyuncu, tarayıcıda kayıt, yerel skor ve başarım.
   Çevrimiçi odalar yoktur (oyun "Çevrimiçi" düğmesini kapatır). Asıl SDK: https://game.cayadev.com/sdk/v1/cayagame.js */
(function (g) {
  'use strict';
  if (g.CaYaGame) return;
  var listeners = {};
  function on(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); return function () { off(ev, fn); }; }
  function off(ev, fn) { listeners[ev] = (listeners[ev] || []).filter(function (f) { return f !== fn; }); }
  function emit(ev, d) { (listeners[ev] || []).slice().forEach(function (f) { try { f(d); } catch (e) { console.error(e); } }); }
  var KEY = 'cayagame-lite:hafiza-kartlari';
  var store = {};
  try { store = JSON.parse(g.localStorage.getItem(KEY) || '{}'); } catch (e) { store = {}; }
  function persist() { try { g.localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* gizli sekme */ } }
  var msgs = {}; var lang = 'en'; var supported = ['en']; var def = 'en';

  function flatten(o, p, out) {
    out = out || {};
    Object.keys(o || {}).forEach(function (k) { var v = o[k]; var key = p ? p + '.' + k : k; if (typeof v === 'string') out[key] = v; else if (v && typeof v === 'object') flatten(v, key, out); });
    return out;
  }
  /** {ad}, {n, number}, {n, plural, one {...} other {...}} biçimi. */
  function format(m, vars, lg) {
    vars = vars || {};
    return m.replace(/\{(\w+), plural,((?:[^{}]|\{[^{}]*\})*)\}/g, function (_, name, body) {
      var n = Number(vars[name]); var opts = {};
      body.replace(/(=?\w+)\s*\{([^{}]*)\}/g, function (__, k, v) { opts[k] = v; });
      var cat = 'other'; try { cat = new Intl.PluralRules(lg).select(n); } catch (e) { /* */ }
      var pick = opts['=' + n] !== undefined ? opts['=' + n] : opts[cat] !== undefined ? opts[cat] : opts.other || '';
      return pick.replace(/#/g, fmtNum(n, lg));
    }).replace(/\{(\w+)(?:, number)?\}/g, function (all, name) { return vars[name] === undefined || vars[name] === null ? all : String(vars[name]); });
  }
  function fmtNum(n, lg) { try { return new Intl.NumberFormat(lg).format(n); } catch (e) { return String(n); } }
  function t(key, vars) {
    var chain = [lang, 'en', def];
    for (var i = 0; i < chain.length; i++) { var m = msgs[chain[i]]; if (m && typeof m[key] === 'string') return format(m[key], vars, chain[i]); }
    return key;
  }
  function load(files, l) {
    if (msgs[l]) return Promise.resolve();
    return fetch(files.replace('{lang}', l)).then(function (r) { return r.ok ? r.json() : {}; }).then(function (j) { msgs[l] = flatten(j); }).catch(function () { msgs[l] = {}; });
  }
  var files = null;
  function pick(want) {
    for (var i = 0; i < want.length; i++) { var base = String(want[i] || '').toLowerCase().split('-')[0]; if (supported.indexOf(base) >= 0) return base; }
    return supported.indexOf('en') >= 0 ? 'en' : def;
  }
  var i18n = {
    autoApply: true,
    get lang() { return lang; }, get languages() { return supported.slice(); }, get dir() { return 'ltr'; },
    name: function (tag) { try { return new Intl.DisplayNames([tag], { type: 'language' }).of(tag); } catch (e) { return tag; } },
    t: t, number: function (n, o) { try { return new Intl.NumberFormat(lang, o).format(n); } catch (e) { return String(n); } },
    date: function (d, o) { try { return new Intl.DateTimeFormat(lang, o || { dateStyle: 'medium' }).format(d); } catch (e) { return String(d); } },
    set: function (l) {
      l = pick([l]);
      return Promise.all([load(files, l), load(files, 'en')]).then(function () { lang = l; store.lang = l; persist(); document.documentElement.lang = l; i18n.apply(); emit('lang', l); return l; });
    },
    apply: function (root) {
      root = root || document;
      Array.prototype.forEach.call(root.querySelectorAll('[data-i18n]'), function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    },
  };
  var me = { id: store.pid || ('lite' + Math.random().toString(36).slice(2, 10)), name: store.name || null, avatar: null, guest: true, signedIn: false };
  store.pid = me.id; persist();
  var player = {
    get id() { return me.id; }, get name() { return me.name; }, get avatar() { return null; }, get guest() { return true; }, get signedIn() { return false; },
    get info() { return Object.assign({}, me); },
    avatarOr: function (f) { return f; },
    setName: function (n) { n = String(n || '').trim().slice(0, 24); if (n.length < 2) return Promise.reject(new Error('BAD_NAME')); me.name = n; store.name = n; persist(); emit('player', me); return Promise.resolve(Object.assign({}, me)); },
  };
  var no = function () { return Promise.reject(Object.assign(new Error('NO_ROOMS'), { code: 'NO_ROOMS' })); };
  store.kv = store.kv || {};
  var api = {
    version: 'lite', env: 'standalone', on: on, off: off, t: t, i18n: i18n, player: player,
    init: function (opts) {
      var L = (opts && opts.languages) || { default: 'en', supported: ['en'] };
      supported = L.supported || [L.default]; def = L.default || supported[0]; files = L.files;
      var q = null; try { q = new URLSearchParams(location.search).get('lang'); } catch (e) { /* */ }
      lang = pick([q, store.lang].concat(navigator.languages || [navigator.language]));
      return Promise.all([load(files, lang), load(files, 'en'), load(files, def)]).then(function () { document.documentElement.lang = lang; return { env: 'standalone' }; });
    },
    ready: function () { return Promise.resolve(true); },
    storage: {
      get: function (k, f) { return Object.prototype.hasOwnProperty.call(store.kv, k) ? store.kv[k] : f; },
      set: function (k, v) { store.kv[k] = v; persist(); return Promise.resolve(true); },
      remove: function (k) { delete store.kv[k]; persist(); return Promise.resolve(true); },
      keys: function () { return Object.keys(store.kv); },
    },
    save: {
      load: function (s) { return Promise.resolve({ data: store.kv['save:' + (s || 'default')] || null, local: true }); },
      store: function (s, d) { store.kv['save:' + s] = d; persist(); return Promise.resolve({ ok: true, local: true }); },
    },
    scores: {
      submit: function (b, sc) { return Promise.resolve({ improved: true, best: sc, rank: null, local: true }); },
      top: function () { return Promise.resolve({ top: [], me: null, local: true }); },
    },
    achievements: { unlock: function () { return Promise.resolve({ ok: true, local: true }); }, list: function () { return Promise.resolve({ unlocked: [] }); } },
    ui: { signIn: function () { return Promise.resolve(false); }, lobby: no, toast: function () { return Promise.resolve(true); }, fullscreen: function () { return Promise.resolve(true); } },
    rooms: {
      inRoom: false, info: null, code: null, me: me.id, isHost: false, hostId: null, players: [], state: {},
      openLobby: no, create: no, join: no, quickJoin: no, leave: function () { return Promise.resolve(true); },
      send: no, setState: no, setMyState: no, setProps: no, report: no, list: function () { return Promise.resolve([]); },
    },
  };
  g.CaYaGame = api;
})(typeof window !== 'undefined' ? window : globalThis);
