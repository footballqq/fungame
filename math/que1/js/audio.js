/* ==========================================================================
   排列组合小大师 - Web Audio API 零依赖合成音效模块 (audio.js)
   ========================================================================== */
(function (global) {
  'use strict';

  var audioCtx = null;
  var enabled = true;

  function getCtx() {
    if (!enabled) return null;
    if (!audioCtx && typeof window !== 'undefined') {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function playTone(freq, duration, type, volume, delay) {
    var ctx = getCtx();
    if (!ctx) return;
    var now = ctx.currentTime + (delay || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume || 0.11, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (duration || 0.16));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (duration || 0.16) + 0.02);
  }

  var AudioFX = {
    isEnabled: function () { return enabled; },
    setEnabled: function (val) { enabled = !!val; },
    toggle: function () { enabled = !enabled; return enabled; },
    click: function () { playTone(520, 0.06, 'triangle', 0.08, 0); },
    pop: function () { playTone(680, 0.08, 'sine', 0.09, 0); },
    correct: function () {
      playTone(523.25, 0.11, 'sine', 0.12, 0);
      playTone(659.25, 0.11, 'sine', 0.12, 0.09);
      playTone(783.99, 0.18, 'sine', 0.14, 0.18);
    },
    wrong: function () {
      playTone(260, 0.16, 'sawtooth', 0.07, 0);
      playTone(210, 0.22, 'sawtooth', 0.07, 0.12);
    },
    fanfare: function () {
      var notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach(function (n, idx) {
        playTone(n, idx === 3 ? 0.32 : 0.12, 'triangle', 0.13, idx * 0.1);
      });
    }
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = AudioFX;
  } else {
    global.AudioFX = AudioFX;
  }
})(typeof window !== 'undefined' ? window : globalThis);
