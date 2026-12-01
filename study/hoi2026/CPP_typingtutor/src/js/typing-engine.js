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

  const RECOMMENDED_STARS = 3;

  /**
   * 5 星评定规则（准确率优先，建议每关至少达到 3 星，但不强制解锁）
   * 5★: >=99% | 4★: >=97% | 3★: >=95% (达标推荐) | 2★: >=90% | 1★: <90%
   */
  function computeStars(accuracyPercent) {
    const acc = Number(accuracyPercent) || 0;
    if (acc >= 99) return 5;
    if (acc >= 97) return 4;
    if (acc >= 95) return 3;
    if (acc >= 90) return 2;
    return 1;
  }

  function evaluateAccuracy(accuracyPercent) {
    const stars = computeStars(accuracyPercent);
    const passedRecommended = stars >= RECOMMENDED_STARS;

    if (stars === 5) {
      return {
        stars,
        passedRecommended,
        grade: '五星大师',
        badge: '★★★★★ 五星完美',
        message: '太惊艳了！准确率 99% 以上，手指又稳又准，已经形成扎实的盲打肌肉记忆！'
      };
    }
    if (stars === 4) {
      return {
        stars,
        passedRecommended,
        grade: '四星出色',
        badge: '★★★★☆ 非常出色',
        message: '已经超过 3★ 推荐标准啦！只差一点点就能冲上 5★ 完美通关！'
      };
    }
    if (stars === 3) {
      return {
        stars,
        passedRecommended,
        grade: '三星达标',
        badge: '★★★☆☆ 达标掌握',
        message: '恭喜达到 3★ 推荐标准（≥95%）！可以放心挑战下一关，或调低键盘提示等级继续进阶。'
      };
    }
    if (stars === 2) {
      return {
        stars,
        passedRecommended,
        grade: '二星加油',
        badge: '★★☆☆☆ 差一点 3★',
        message: '已经很不错了！建议放慢一点点节奏再练一遍，把准确率冲到 95% 拿下 3★ 会更稳哦（也可以直接去下一关）。'
      };
    }
    return {
      stars,
      passedRecommended,
      grade: '一星起步',
      badge: '★☆☆☆☆ 慢一点更稳',
      message: '完成练习就很棒！刚开始不用急着快，打开完整双手提示再练一次，争取拿下 3★ 推荐星级吧！'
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

      const evaluation = evaluateAccuracy(accuracy);
      return {
        totalChars: this.text.length,
        completedChars: this.cursor,
        progress,
        totalAttempts: this.totalAttempts,
        correctAttempts: this.correctAttempts,
        errorAttempts: this.errorAttempts,
        accuracy,
        stars: evaluation.stars,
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
        evaluation
      };
    }
  }

  return {
    RECOMMENDED_STARS,
    TypingSession,
    computeStars,
    evaluateAccuracy
  };
});
