/* Hafıza Kartları: ses efektleri. Hepsi WebAudio ile anlık üretilir; ses dosyası yok. */
(function (g) {
  'use strict';
  var HK = g.HK = g.HK || {};
  var ctx = null; var master = null; var enabled = true; var noiseBuf = null;

  function ensure() {
    if (!enabled) return null;
    if (!ctx) {
      var AC = g.AudioContext || g.webkitAudioContext;
      if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
      master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(function () {});
    return ctx;
  }
  function tone(freq, at, dur, opt) {
    opt = opt || {};
    var o = ctx.createOscillator(); var gn = ctx.createGain();
    o.type = opt.type || 'sine'; o.frequency.setValueAtTime(freq, at);
    if (opt.to) o.frequency.exponentialRampToValueAtTime(opt.to, at + dur);
    var v = opt.vol || 0.3;
    gn.gain.setValueAtTime(0.0001, at); gn.gain.exponentialRampToValueAtTime(v, at + (opt.attack || 0.008)); gn.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(gn); gn.connect(master); o.start(at); o.stop(at + dur + 0.02);
  }
  function noise(at, dur, opt) {
    opt = opt || {};
    var src = ctx.createBufferSource(); src.buffer = noiseBuf;
    var f = ctx.createBiquadFilter(); f.type = opt.filter || 'bandpass'; f.frequency.setValueAtTime(opt.freq || 2400, at); if (opt.to) f.frequency.exponentialRampToValueAtTime(opt.to, at + dur); f.Q.value = opt.q || 1.2;
    var gn = ctx.createGain(); gn.gain.setValueAtTime(opt.vol || 0.25, at); gn.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    src.connect(f); f.connect(gn); gn.connect(master); src.start(at); src.stop(at + dur + 0.02);
  }
  var NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
  var sounds = {
    click: function (t) { tone(660, t, 0.06, { type: 'triangle', vol: 0.12 }); },
    flip: function (t) { noise(t, 0.09, { freq: 3200, to: 1400, vol: 0.22, q: 0.8 }); tone(420, t, 0.05, { type: 'triangle', vol: 0.06 }); },
    match: function (t, combo) {
      var k = Math.min(4, Math.max(0, (combo || 1) - 1));
      tone(NOTES[k], t, 0.22, { type: 'triangle', vol: 0.22 }); tone(NOTES[k + 2], t + 0.08, 0.32, { type: 'triangle', vol: 0.22 });
      tone(NOTES[k + 2] * 2, t + 0.08, 0.25, { vol: 0.05 });
    },
    miss: function (t) { tone(240, t, 0.16, { type: 'square', vol: 0.07, to: 200 }); tone(180, t + 0.1, 0.22, { type: 'square', vol: 0.07, to: 150 }); },
    deny: function (t) { tone(140, t, 0.12, { type: 'sawtooth', vol: 0.06 }); },
    special: function (t) { [0, 1, 2, 3].forEach(function (i) { tone(NOTES[3 + i] * 1.5, t + i * 0.05, 0.25, { vol: 0.09 }); }); },
    freeze: function (t) { [7, 5, 6, 4].forEach(function (k, i) { tone(NOTES[k] * 2, t + i * 0.06, 0.3, { vol: 0.06 }); }); noise(t, 0.4, { filter: 'highpass', freq: 6000, vol: 0.05 }); },
    time: function (t) { tone(880, t, 0.08, { vol: 0.12 }); tone(1320, t + 0.09, 0.18, { vol: 0.12 }); },
    unlock: function (t) { noise(t, 0.05, { freq: 5000, vol: 0.2 }); tone(700, t + 0.04, 0.08, { type: 'triangle', vol: 0.15 }); tone(1050, t + 0.12, 0.2, { type: 'triangle', vol: 0.15 }); },
    bomb: function (t) { noise(t, 0.7, { filter: 'lowpass', freq: 1600, to: 120, vol: 0.55, q: 0.5 }); tone(110, t, 0.5, { vol: 0.35, to: 40 }); },
    shuffle: function (t) { for (var i = 0; i < 6; i++) noise(t + i * 0.045, 0.05, { freq: 2200 + i * 300, vol: 0.1 }); },
    rotate: function (t) { tone(300, t, 0.4, { type: 'triangle', vol: 0.08, to: 600 }); },
    tick: function (t) { tone(1000, t, 0.04, { type: 'square', vol: 0.04 }); },
    win: function (t) { [0, 2, 4, 5].forEach(function (k, i) { tone(NOTES[k], t + i * 0.11, 0.35, { type: 'triangle', vol: 0.2 }); }); tone(NOTES[5] * 2, t + 0.46, 0.6, { vol: 0.08 }); },
    lose: function (t) { [4, 3, 1, 0].forEach(function (k, i) { tone(NOTES[k] / 2, t + i * 0.14, 0.3, { type: 'triangle', vol: 0.16 }); }); },
    star: function (t, n) { tone(NOTES[2 + (n || 0) * 2], t, 0.3, { type: 'triangle', vol: 0.18 }); },
  };

  HK.audio = {
    play: function (name, arg) { var c = ensure(); if (!c || !sounds[name]) return; try { sounds[name](c.currentTime + 0.01, arg); } catch (e) { /* */ } },
    unlock: function () { ensure(); },
    set enabled(v) { enabled = Boolean(v); if (!enabled && ctx) ctx.suspend().catch(function () {}); if (enabled && ctx) ctx.resume().catch(function () {}); },
    get enabled() { return enabled; },
  };
})(typeof window !== 'undefined' ? window : globalThis);
