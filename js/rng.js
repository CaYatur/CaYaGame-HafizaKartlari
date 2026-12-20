/* Hafıza Kartları: tohumlu rastgele sayı üreteci. Günlük bulmaca ve çevrimiçi oyun aynı tohumdan aynı desteyi kurar. */
(function (g) {
  'use strict';
  var HK = g.HK = g.HK || {};

  /** Metni 32 bit tohuma çevirir (FNV-1a). */
  function hash(str) {
    var h = 2166136261 >>> 0;
    str = String(str);
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    return h >>> 0;
  }
  /** mulberry32: hızlı, tohumlu, [0, 1) aralığında sayı üretir. */
  function make(seed) {
    var a = (typeof seed === 'number' ? seed : hash(seed)) >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function int(rnd, min, max) { return min + Math.floor(rnd() * (max - min + 1)); }
  function shuffle(arr, rnd) {
    for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    return arr;
  }
  function pick(arr, rnd) { return arr[Math.floor(rnd() * arr.length)]; }

  HK.rng = { hash: hash, make: make, int: int, shuffle: shuffle, pick: pick };
  if (typeof module === 'object' && module.exports) module.exports = HK.rng;
})(typeof window !== 'undefined' ? window : globalThis);
