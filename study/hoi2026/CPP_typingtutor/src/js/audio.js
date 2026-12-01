/**
 * C++ Typing Tutor - 纯前端 Web Audio API 柔和音效合成器
 * 零外部音频文件依赖，支持一键静音开关
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.CppTyping = root.CppTyping || {};
  root.CppTyping.AudioFX = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';

  let audioCtx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    const Ctx = root && (root.AudioContext || root.webkitAudioContext);
    if (!Ctx) return null;
    if (!audioCtx) {
      try {
        audioCtx = new Ctx();
      } catch (_e) {
        return null;
      }
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function playTone(freq, durationSec, type, volume, delaySec) {
    const ctx = ensureContext();
    if (!ctx) return;
    const start = ctx.currentTime + (delaySec || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume || 0.08, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.02);
  }

  function setEnabled(flag) {
    enabled = Boolean(flag);
  }

  function isEnabled() {
    return enabled;
  }

  function playCorrect() {
    playTone(620, 0.055, 'sine', 0.06, 0);
  }

  function playError() {
    // 柔和低沉提醒音，避免刺耳
    playTone(210, 0.12, 'triangle', 0.07, 0);
  }

  function playComplete() {
    playTone(523.25, 0.14, 'sine', 0.08, 0);
    playTone(659.25, 0.14, 'sine', 0.08, 0.11);
    playTone(783.99, 0.24, 'sine', 0.09, 0.22);
  }

  return {
    setEnabled,
    isEnabled,
    playCorrect,
    playError,
    playComplete
  };
});
