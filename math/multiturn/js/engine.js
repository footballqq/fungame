/* ==========================================================================
   多次往返行程小大师 - 判题、评分、能力聚合与本地持久化引擎 (engine.js)
   ========================================================================== */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'multiturn_math_progress_v1';

  function parseNumericValue(raw) {
    if (raw == null) return NaN;
    var s = String(raw).trim();
    if (!s) return NaN;
    // 提取纯分数或数字（去掉末尾中文单位）
    var fracMatch = s.match(/(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)/);
    if (fracMatch) {
      var num = parseFloat(fracMatch[1]);
      var den = parseFloat(fracMatch[2]);
      return den === 0 ? NaN : num / den;
    }
    var numMatch = s.match(/-?\d+(?:\.\d+)?/);
    return numMatch ? parseFloat(numMatch[0]) : NaN;
  }

  function normalizeTime(raw) {
    if (raw == null) return '';
    var s = String(raw).trim()
      .replace(/：/g, ':')
      .replace(/[点时]/g, ':')
      .replace(/分/g, '')
      .replace(/\s+/g, '');
    var m = s.match(/^(\d{1,2}):(\d{1,2})$/);
    if (!m) return s;
    var h = parseInt(m[1], 10);
    var min = parseInt(m[2], 10);
    return h + ':' + (min < 10 ? ('0' + min) : String(min));
  }

  function extractNumberSet(raw) {
    if (raw == null) return [];
    var matches = String(raw).match(/-?\d+(?:\.\d+)?/g);
    if (!matches) return [];
    var vals = matches.map(function (x) { return Math.round(parseFloat(x) * 1000) / 1000; });
    vals.sort(function (a, b) { return a - b; });
    var uniq = [];
    vals.forEach(function (v) {
      if (uniq.length === 0 || Math.abs(uniq[uniq.length - 1] - v) > 1e-6) {
        uniq.push(v);
      }
    });
    return uniq;
  }

  /**
   * 校验用户答案（支持数值、时间、多解集合三种类型）
   * @param {string} userInput
   * @param {object} puzzle
   * @returns {boolean}
   */
  function checkAnswer(userInput, puzzle) {
    if (userInput == null || !puzzle) return false;
    var raw = String(userInput).trim();
    if (!raw) return false;

    var type = puzzle.answerType || 'number';
    if (type === 'time') {
      return normalizeTime(raw) === normalizeTime(puzzle.answer);
    }
    if (type === 'multiset') {
      var uSet = extractNumberSet(raw);
      var eSet = extractNumberSet(puzzle.answer);
      if (uSet.length !== eSet.length || eSet.length === 0) return false;
      for (var i = 0; i < eSet.length; i++) {
        if (Math.abs(uSet[i] - eSet[i]) > 1e-4) return false;
      }
      return true;
    }
    // 默认 numeric
    var uVal = parseNumericValue(raw);
    var eVal = parseNumericValue(puzzle.answer);
    if (!isNaN(uVal) && !isNaN(eVal)) {
      return Math.abs(uVal - eVal) <= 1e-3;
    }
    return raw === String(puzzle.answer).trim();
  }

  function calcStars(hintLevelUsed) {
    if (hintLevelUsed <= 0) return 3;
    if (hintLevelUsed === 1) return 2;
    return 1;
  }

  /**
   * 模拟测验卷自动判分与分维度能力聚合
   */
  function gradeExam(exam, answersMap, puzzles, lessons) {
    var puzzleMap = {};
    (puzzles || []).forEach(function (p) { puzzleMap[p.id] = p; });

    var items = [];
    var correctCount = 0;
    var catStats = {};

    (exam.puzzleIds || []).forEach(function (pid) {
      var p = puzzleMap[pid];
      if (!p) return;
      var userAns = answersMap ? (answersMap[pid] || '') : '';
      var ok = checkAnswer(userAns, p);
      if (ok) correctCount++;
      items.push({
        puzzleId: pid,
        title: p.title,
        category: p.category,
        userAnswer: userAns,
        expected: p.answer + (p.unit ? (' ' + p.unit) : ''),
        correct: ok
      });
      if (!catStats[p.category]) {
        catStats[p.category] = { category: p.category, total: 0, correct: 0 };
      }
      catStats[p.category].total++;
      if (ok) catStats[p.category].correct++;
    });

    var total = items.length;
    var score = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    var categories = Object.keys(catStats).map(function (k) {
      var s = catStats[k];
      return {
        category: s.category,
        total: s.total,
        correct: s.correct,
        rate: s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0
      };
    });

    return {
      examId: exam.id,
      examTitle: exam.title,
      total: total,
      correctCount: correctCount,
      score: score,
      items: items,
      categories: categories,
      finishedAt: new Date().toISOString()
    };
  }

  function createProgressStore(storageAdapter) {
    var storage = storageAdapter || (typeof localStorage !== 'undefined' ? localStorage : null);

    function defaultData() {
      return {
        completedLessons: [],
        solvedPuzzles: {},   // { P01: { stars: 3, attempts: 1 } }
        wrongPuzzles: [],    // ['P07', ...]
        examRecords: [],
        parentMode: false
      };
    }

    function load() {
      if (!storage) return defaultData();
      try {
        var raw = storage.getItem(STORAGE_KEY);
        if (!raw) return defaultData();
        var parsed = JSON.parse(raw);
        return Object.assign(defaultData(), parsed || {});
      } catch (e) {
        return defaultData();
      }
    }

    function save(data) {
      if (!storage) return;
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (e) {
        // 忽略隐私模式配额错误
      }
    }

    var state = load();

    return {
      getState: function () { return state; },
      markLessonDone: function (lessonId) {
        if (state.completedLessons.indexOf(lessonId) === -1) {
          state.completedLessons.push(lessonId);
          save(state);
        }
      },
      recordAttempt: function (puzzleId, isCorrect, hintLevelUsed) {
        var prev = state.solvedPuzzles[puzzleId] || { stars: 0, attempts: 0 };
        prev.attempts += 1;
        if (isCorrect) {
          var earned = calcStars(hintLevelUsed || 0);
          prev.stars = Math.max(prev.stars, earned);
          state.solvedPuzzles[puzzleId] = prev;
        } else {
          if (state.wrongPuzzles.indexOf(puzzleId) === -1) {
            state.wrongPuzzles.push(puzzleId);
          }
          state.solvedPuzzles[puzzleId] = prev;
        }
        save(state);
        return prev;
      },
      removeWrong: function (puzzleId) {
        state.wrongPuzzles = state.wrongPuzzles.filter(function (id) { return id !== puzzleId; });
        save(state);
      },
      recordExam: function (result) {
        state.examRecords.unshift(result);
        if (state.examRecords.length > 20) state.examRecords.length = 20;
        (result.items || []).forEach(function (it) {
          if (!it.correct && state.wrongPuzzles.indexOf(it.puzzleId) === -1) {
            state.wrongPuzzles.push(it.puzzleId);
          }
        });
        save(state);
      },
      setParentMode: function (val) {
        state.parentMode = !!val;
        save(state);
      },
      resetAll: function () {
        state = defaultData();
        save(state);
      }
    };
  }

  var Engine = {
    parseNumericValue: parseNumericValue,
    normalizeTime: normalizeTime,
    extractNumberSet: extractNumberSet,
    checkAnswer: checkAnswer,
    calcStars: calcStars,
    gradeExam: gradeExam,
    createProgressStore: createProgressStore
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Engine;
  } else {
    global.Engine = Engine;
  }
})(typeof window !== 'undefined' ? window : globalThis);
