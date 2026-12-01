/**
 * C++ Typing Tutor - 核心打字训练状态机与统计引擎
 * 准确率口径：correctAttempts / totalAttempts（以实际按键尝试次数为分母）
 */
(function (root, factory) {
  const km = (typeof module === 'object' && module.exports)
    ? require('./keyboard-map.js')
    : (root.CppTyping && root.CppTyping.KeyboardMap);
  const api = factory(km);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.CppTyping = root.CppTyping || {};
  root.CppTyping.TypingEngine = api;
})(typeof window !== 'undefined' ? window : globalThis, function (KeyboardMap) {
  'use strict';

  function evaluateAccuracy(accuracyPercent) {
    if (accuracyPercent >= 98) {
      return {
        grade: '非常出色',
        badge: '🌟 非常出色',
        message: '太棒了！手指又稳又准，已经形成很棒的盲打肌肉记忆啦！'
      };
    }
    if (accuracyPercent >= 95) {
      return {
        grade: '已经掌握',
        badge: '✅ 已经掌握',
        message: '准确率达到 95% 以上，非常扎实！可以继续下一关，或者试着调低键盘提示等级。'
      };
    }
    if (accuracyPercent >= 90) {
      return {
        grade: '继续练习',
        badge: '💪 继续练习',
        message: '已经很不错了！再放慢一点点节奏，把容易按错的那一两个键记牢就能突破 95%。'
      };
    }
    return {
      grade: '建议降低难度',
      badge: '🐢 慢一点更稳',
      message: '没关系，刚开始练盲打不用急着快！打开完整指法提示，看清左右 Shift 和手指再练一遍吧。'
    };
  }

  class TypingSession {
    constructor(text, options) {
      const opts = options || {};
      this.text = String(text || '').replace(/\r\n/g, '\n');
      this.hintLevel = opts.hintLevel || 'full'; // 'full' | 'simple' | 'blind'
      this.reset();
    }

    reset() {
      this.cursor = 0;
      this.startedAt = null;
      this.finishedAt = null;
      this.pausedAt = null;
      this.totalPausedMs = 0;
      this.isPaused = false;
      this.isFinished = false;

      this.totalAttempts = 0;
      this.correctAttempts = 0;
      this.errorAttempts = 0;

      this.symbolAttempts = 0;
      this.symbolCorrect = 0;

      // 每个字符位置的错误标记（仅用于当前字符的即时红色反馈）
      this.currentHasError = false;
      this.lastWrongKey = null;
      // 统计每个目标字符出错的次数
      this.errorMap = Object.create(null);
      // 记录每个位置是否曾出错过（可用于界面区分完美绿色与修正后通过）
      this.hadErrorAt = new Array(this.text.length).fill(false);
    }

    getExpectedChar() {
      if (this.isFinished || this.cursor >= this.text.length) return null;
      return this.text[this.cursor];
    }

    startIfNeeded(nowMs) {
      if (this.startedAt === null) {
        this.startedAt = typeof nowMs === 'number' ? nowMs : Date.now();
      }
    }

    pause(nowMs) {
      if (this.isFinished || this.isPaused || this.startedAt === null) return;
      this.isPaused = true;
      this.pausedAt = typeof nowMs === 'number' ? nowMs : Date.now();
    }

    resume(nowMs) {
      if (!this.isPaused) return;
      const t = typeof nowMs === 'number' ? nowMs : Date.now();
      if (this.pausedAt !== null) {
        this.totalPausedMs += Math.max(0, t - this.pausedAt);
      }
      this.pausedAt = null;
      this.isPaused = false;
    }

    getElapsedMs(nowMs) {
      if (this.startedAt === null) return 0;
      const end = this.finishedAt !== null
        ? this.finishedAt
        : (this.isPaused && this.pausedAt !== null ? this.pausedAt : (typeof nowMs === 'number' ? nowMs : Date.now()));
      return Math.max(0, end - this.startedAt - this.totalPausedMs);
    }

    /**
     * 处理单个按键输入
     * @param {string} key - KeyboardEvent.key
     * @param {number} [nowMs] - 可选时间戳（便于自动化测试）
     */
    handleKey(key, nowMs) {
      if (this.isFinished || this.isPaused) {
        return { action: 'ignored' };
      }

      // 退格键：允许回退当前错误状态，或回退上一个已输入字符重新体会
      if (key === 'Backspace') {
        if (this.currentHasError) {
          this.currentHasError = false;
          this.lastWrongKey = null;
          return { action: 'cleared_error', cursor: this.cursor };
        }
        if (this.cursor > 0) {
          this.cursor--;
          this.currentHasError = false;
          this.lastWrongKey = null;
          return { action: 'backspace', cursor: this.cursor };
        }
        return { action: 'noop', cursor: this.cursor };
      }

      // 规范化 Enter 与 Tab
      let inputChar = key;
      if (key === 'Enter') inputChar = '\n';

      // 在代码缩进场景下，如果接下来是连续空格（最多4个），允许按 Tab 一键完成缩进
      if (key === 'Tab') {
        const expected = this.getExpectedChar();
        if (expected === ' ') {
          this.startIfNeeded(nowMs);
          let spacesConsumed = 0;
          while (spacesConsumed < 4 && this.cursor < this.text.length && this.text[this.cursor] === ' ') {
            this.totalAttempts++;
            this.correctAttempts++;
            this.cursor++;
            spacesConsumed++;
          }
          this.currentHasError = false;
          this.lastWrongKey = null;
          return this._checkFinish(nowMs, { action: 'correct', expected: ' ', actual: 'Tab', consumed: spacesConsumed });
        }
        return { action: 'ignored' };
      }

      // 仅处理单字符或换行
      if (inputChar.length !== 1) {
        return { action: 'ignored' };
      }

      const expected = this.getExpectedChar();
      if (expected === null) {
        return { action: 'ignored' };
      }

      this.startIfNeeded(nowMs);
      this.totalAttempts++;

      const isSym = KeyboardMap ? KeyboardMap.isCppSymbol(expected) : false;
      if (isSym) {
        this.symbolAttempts++;
      }

      if (inputChar === expected) {
        this.correctAttempts++;
        if (isSym) {
          this.symbolCorrect++;
        }
        this.currentHasError = false;
        this.lastWrongKey = null;
        this.cursor++;
        return this._checkFinish(nowMs, {
          action: 'correct',
          expected: expected,
          actual: inputChar,
          cursor: this.cursor
        });
      }

      // 错误输入：不中断练习，记录错误并停留在当前字符等待正确输入
      this.errorAttempts++;
      this.currentHasError = true;
      this.lastWrongKey = inputChar;
      this.hadErrorAt[this.cursor] = true;
      this.errorMap[expected] = (this.errorMap[expected] || 0) + 1;

      return {
        action: 'wrong',
        expected: expected,
        actual: inputChar,
        cursor: this.cursor,
        guidance: KeyboardMap ? KeyboardMap.getGuidance(expected) : null
      };
    }

    _checkFinish(nowMs, result) {
      if (this.cursor >= this.text.length) {
        this.isFinished = true;
        this.finishedAt = typeof nowMs === 'number' ? nowMs : Date.now();
        result.finished = true;
        result.stats = this.getStats(this.finishedAt);
      } else {
        result.finished = false;
      }
      return result;
    }

    getStats(nowMs) {
      const elapsedMs = this.getElapsedMs(nowMs);
      const elapsedSec = elapsedMs / 1000;
      const elapsedMin = elapsedMs / 60000;

      const accuracy = this.totalAttempts > 0
        ? Number(((this.correctAttempts / this.totalAttempts) * 100).toFixed(1))
        : 100;

      const symbolAccuracy = this.symbolAttempts > 0
        ? Number(((this.symbolCorrect / this.symbolAttempts) * 100).toFixed(1))
        : null;

      // 防止刚开始 1 秒内算出虚高速度，至少按 1 秒分母平滑
      const effectiveSec = Math.max(elapsedSec, 1);
      const effectiveMin = effectiveSec / 60;
      const cpm = this.correctAttempts > 0 ? Math.round(this.correctAttempts / effectiveMin) : 0;
      const cps = this.correctAttempts > 0 ? Number((this.correctAttempts / effectiveSec).toFixed(1)) : 0;
      const wpm = Math.round(cpm / 5);

      const topErrors = Object.keys(this.errorMap)
        .map((ch) => ({ char: ch, count: this.errorMap[ch] }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      const progress = this.text.length > 0
        ? Math.min(100, Math.round((this.cursor / this.text.length) * 100))
        : 0;

      return {
        totalChars: this.text.length,
        completedChars: this.cursor,
        progress,
        totalAttempts: this.totalAttempts,
        correctAttempts: this.correctAttempts,
        errorAttempts: this.errorAttempts,
        accuracy,
        symbolAttempts: this.symbolAttempts,
        symbolCorrect: this.symbolCorrect,
        symbolAccuracy,
        elapsedMs,
        elapsedSec: Math.round(elapsedSec),
        cps,
        cpm,
        wpm,
        errorMap: Object.assign({}, this.errorMap),
        topErrors,
        hintLevel: this.hintLevel,
        evaluation: evaluateAccuracy(accuracy)
      };
    }
  }

  return {
    TypingSession,
    evaluateAccuracy
  };
});
