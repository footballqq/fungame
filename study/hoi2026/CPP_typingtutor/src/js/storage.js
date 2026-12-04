/**
 * C++ Typing Tutor - LocalStorage 本地持久化与数据导入导出模块
 * 零后端依赖，兼容 macOS Safari / Chrome 本地文件运行（含内存降级保护）
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.CppTyping = root.CppTyping || {};
  root.CppTyping.Storage = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';

  const STORAGE_KEY = 'cpp_typing_tutor_v1_data';
  const MAX_HISTORY = 120;

  let memoryFallback = null;

  const DEFAULT_CUSTOM_TEMPLATES = [
    {
      id: 'custom_oi_main',
      name: '信奥通用主框架',
      note: '比赛最常敲的标准输入输出主程序结构',
      text: '#include <iostream>\nusing namespace std;\n\nint main() {\n    int n;\n    cin >> n;\n    return 0;\n}',
      createdAt: 1700000001000,
      updatedAt: 1700000001000
    },
    {
      id: 'custom_oi_freopen',
      name: '万能头 + 文件读写模板',
      note: 'CSP / 信奥正式赛场常用 freopen 模板',
      text: '#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    freopen("in.txt", "r", stdin);\n    freopen("out.txt", "w", stdout);\n    return 0;\n}',
      createdAt: 1700000002000,
      updatedAt: 1700000002000
    }
  ];

  function cloneDefaultTemplates() {
    return DEFAULT_CUSTOM_TEMPLATES.map((t) => Object.assign({}, t));
  }

  function createDefaultData() {
    return {
      version: 1,
      settings: {
        activeTrack: 'cpp', // 'cpp' | 'nce'
        hintLevel: 'full', // 'full' | 'simple' | 'blind'
        soundEnabled: true,
        showSyntaxTip: true,
        showNceCn: true
      },
      totalPracticeSec: 0,
      dailyPracticeSec: {}, // { 'YYYY-MM-DD': seconds }
      completedLessons: {}, // { lessonId: { bestAccuracy, bestCpm, count, lastAt } }
      weakKeys: {},         // { char: totalErrorCount }
      customTemplates: cloneDefaultTemplates(),
      history: []           // [{ lessonId, mode, title, accuracy, symbolAccuracy, cpm, elapsedSec, hintLevel, date, timestamp }]
    };
  }

  function getTodayKey(dateObj) {
    const d = dateObj || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getSafeStorage() {
    try {
      if (root && root.localStorage) {
        const testKey = '__cpp_typing_test__';
        root.localStorage.setItem(testKey, '1');
        root.localStorage.removeItem(testKey);
        return root.localStorage;
      }
    } catch (_e) {
      // 部分 Safari 隐私模式或受限本地文件环境可能禁用了 localStorage
    }
    return null;
  }

  function mergeWithDefaults(raw) {
    const def = createDefaultData();
    if (!raw || typeof raw !== 'object') return def;
    return {
      version: 1,
      settings: Object.assign({}, def.settings, raw.settings || {}),
      totalPracticeSec: Number(raw.totalPracticeSec) || 0,
      dailyPracticeSec: Object.assign({}, raw.dailyPracticeSec || {}),
      completedLessons: Object.assign({}, raw.completedLessons || {}),
      weakKeys: Object.assign({}, raw.weakKeys || {}),
      customTemplates: Array.isArray(raw.customTemplates)
        ? raw.customTemplates
            .filter((t) => t && typeof t.name === 'string' && typeof t.text === 'string' && t.text.trim().length > 0)
            .map((t) => ({
              id: String(t.id || `custom_${Date.now()}`),
              name: t.name.trim(),
              note: typeof t.note === 'string' ? t.note.trim() : '',
              text: normalizeTemplateText(t.text),
              createdAt: Number(t.createdAt) || Date.now(),
              updatedAt: Number(t.updatedAt) || Date.now()
            }))
        : cloneDefaultTemplates(),
      history: Array.isArray(raw.history) ? raw.history.slice(0, MAX_HISTORY) : []
    };
  }

  function loadData() {
    const ls = getSafeStorage();
    if (!ls) {
      if (!memoryFallback) memoryFallback = createDefaultData();
      return mergeWithDefaults(memoryFallback);
    }
    try {
      const text = ls.getItem(STORAGE_KEY);
      if (!text) return createDefaultData();
      return mergeWithDefaults(JSON.parse(text));
    } catch (_e) {
      return createDefaultData();
    }
  }

  function saveData(data) {
    const normalized = mergeWithDefaults(data);
    memoryFallback = normalized;
    const ls = getSafeStorage();
    if (!ls) return { ok: false, fallback: true };
    try {
      ls.setItem(STORAGE_KEY, JSON.stringify(normalized));
      return { ok: true, fallback: false };
    } catch (_e) {
      return { ok: false, fallback: true };
    }
  }

  function updateSettings(partialSettings) {
    const data = loadData();
    data.settings = Object.assign({}, data.settings, partialSettings);
    saveData(data);
    return data;
  }

  function recordSession(lesson, stats, nowDate) {
    const data = loadData();
    const today = getTodayKey(nowDate);
    const sec = Math.max(1, Number(stats.elapsedSec) || 0);

    data.totalPracticeSec += sec;
    data.dailyPracticeSec[today] = (data.dailyPracticeSec[today] || 0) + sec;

    // 更新关卡完成记录与最高星级
    const starsEarned = typeof stats.stars === 'number'
      ? stats.stars
      : computeStarsFromAccuracy(stats.accuracy);

    if (lesson && lesson.id && !lesson.isCustomWeakLesson) {
      const prev = data.completedLessons[lesson.id];
      const prevStars = prev ? getLessonStars(prev) : 0;
      data.completedLessons[lesson.id] = {
        bestAccuracy: prev ? Math.max(prev.bestAccuracy, stats.accuracy) : stats.accuracy,
        bestStars: Math.max(prevStars, starsEarned),
        bestCpm: prev ? Math.max(prev.bestCpm, stats.cpm) : stats.cpm,
        count: prev ? prev.count + 1 : 1,
        lastAt: Date.now()
      };
    }

    // 累加薄弱键位错误次数
    if (stats.errorMap) {
      Object.keys(stats.errorMap).forEach((ch) => {
        data.weakKeys[ch] = (data.weakKeys[ch] || 0) + stats.errorMap[ch];
      });
    }

    // 查找上一次同一关记录以便对比进步
    const prevSame = data.history.find((h) => h.lessonId === (lesson ? lesson.id : ''));

    const record = {
      lessonId: lesson ? lesson.id : 'unknown',
      mode: lesson ? lesson.mode : 'basics',
      title: lesson ? lesson.title : '练习',
      accuracy: stats.accuracy,
      stars: starsEarned,
      symbolAccuracy: stats.symbolAccuracy,
      cps: typeof stats.cps === 'number' ? stats.cps : Number(((stats.cpm || 0) / 60).toFixed(1)),
      cpm: stats.cpm,
      wpm: stats.wpm,
      charsCount: Number(stats.completedChars || stats.totalChars || 0),
      elapsedSec: sec,
      hintLevel: stats.hintLevel || data.settings.hintLevel,
      topErrorChar: stats.topErrors && stats.topErrors[0] ? stats.topErrors[0].char : null,
      date: today,
      timestamp: Date.now()
    };

    data.history.unshift(record);
    if (data.history.length > MAX_HISTORY) {
      data.history = data.history.slice(0, MAX_HISTORY);
    }

    saveData(data);
    return {
      data,
      record,
      accuracyDelta: prevSame ? Number((stats.accuracy - prevSame.accuracy).toFixed(1)) : null
    };
  }

  function computeStarsFromAccuracy(acc) {
    const val = Number(acc) || 0;
    if (val >= 96) return 5;
    if (val >= 90) return 4;
    if (val >= 82) return 3;
    if (val >= 70) return 2;
    return 1;
  }

  /**
   * 获取某关已获得的最高星级（兼容旧标准：始终取 bestAccuracy 按最新标准换算值与 bestStars 的较大值）
   */
  function getLessonStars(record) {
    if (!record) return 0;
    const fromAcc = computeStarsFromAccuracy(record.bestAccuracy);
    const stored = typeof record.bestStars === 'number' ? record.bestStars : 0;
    return Math.max(fromAcc, stored);
  }

  /**
   * 计算有趣的成长汇总指标：历史最高速度、平均准确率、连续打卡天数、累计敲击字数
   */
  function computeFunMetrics(data, todayDate) {
    const history = (data && data.history) || [];
    const daily = (data && data.dailyPracticeSec) || {};

    let bestCpm = 0;
    let bestCps = 0;
    let totalCharsTyped = 0;
    let accSum = 0;

    history.forEach((h) => {
      const cpm = Number(h.cpm) || 0;
      const cps = typeof h.cps === 'number' ? h.cps : Number((cpm / 60).toFixed(1));
      if (cpm > bestCpm) bestCpm = cpm;
      if (cps > bestCps) bestCps = cps;
      totalCharsTyped += Number(h.charsCount) || Math.round((cpm * (Number(h.elapsedSec) || 0)) / 60);
      accSum += Number(h.accuracy) || 0;
    });

    const avgAccuracy = history.length > 0 ? Number((accSum / history.length).toFixed(1)) : 0;

    // 计算连续练习天数（从今天或昨天往前数）
    let streakDays = 0;
    const base = todayDate ? new Date(todayDate.getTime()) : new Date();
    const todayKey = getTodayKey(base);
    if (!daily[todayKey]) {
      base.setDate(base.getDate() - 1);
    }
    while (daily[getTodayKey(base)] > 0) {
      streakDays++;
      base.setDate(base.getDate() - 1);
    }

    return {
      bestCpm,
      bestCps,
      avgAccuracy,
      totalCharsTyped,
      streakDays
    };
  }

  /**
   * 汇总指定关卡列表（或全站）的总星数与达到 3★ 推荐标准的关卡数
   */
  function summarizeStars(data, lessonIds) {
    const completed = (data && data.completedLessons) || {};
    const ids = Array.isArray(lessonIds) ? lessonIds : Object.keys(completed);
    let earnedStars = 0;
    let threeStarCount = 0;
    ids.forEach((id) => {
      const rec = completed[id];
      if (!rec) return;
      const s = getLessonStars(rec);
      earnedStars += s;
      if (s >= 3) threeStarCount++;
    });
    return {
      earnedStars,
      maxStars: ids.length * 5,
      threeStarCount,
      totalLessons: ids.length
    };
  }

  /**
   * 计算当前学习等级（激励用，不限制自由进入）
   */
  function computeLevel(data) {
    const completedIds = Object.keys(data.completedLessons || {});
    const countMode = (prefix) => completedIds.filter((id) => id.startsWith(prefix)).length;

    const basicsCount = countMode('basics_');
    const symCount = countMode('sym_');
    const wordCount = countMode('word_');
    const codeCount = countMode('code_');

    if (codeCount >= 8 && symCount >= 5) {
      return { level: 5, name: '编程打字高手', nextTip: '太强了！试着用盲打模式挑战所有 C++ 课程吧！' };
    }
    if (codeCount >= 3) {
      return { level: 4, name: '代码输入者', nextTip: '继续跟着 C++ 课程练习循环、数组和函数代码！' };
    }
    if (symCount >= 3 || wordCount >= 3) {
      return { level: 3, name: '符号小能手', nextTip: '开始挑战「C++ 代码片段」，把符号用进真实程序！' };
    }
    if (basicsCount >= 3) {
      return { level: 2, name: '键盘探索者', nextTip: '去攻克「C++ 符号专项」里的 {} [] () <> 吧！' };
    }
    return { level: 1, name: '键盘新手', nextTip: '先从「键盘基础」和基准键位 F / J 开始热身！' };
  }

  function getWeakKeyList(data, limit) {
    const wk = (data && data.weakKeys) || {};
    return Object.keys(wk)
      .filter((ch) => wk[ch] > 0)
      .map((ch) => ({ char: ch, count: wk[ch] }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit || 10);
  }

  function getBlindRate(data) {
    const history = (data && data.history) || [];
    if (history.length === 0) return 0;
    const blindCount = history.filter((h) => h.hintLevel === 'blind').length;
    return Math.round((blindCount / history.length) * 100);
  }

  function exportJson() {
    const data = loadData();
    return JSON.stringify(data, null, 2);
  }

  function importJson(jsonText) {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || typeof parsed !== 'object' || !parsed.settings || !Array.isArray(parsed.history)) {
        return { ok: false, error: '文件格式不正确，请选择本应用导出的 JSON 记录文件。' };
      }
      const saved = saveData(parsed);
      return { ok: true, data: loadData(), fallback: saved.fallback };
    } catch (_e) {
      return { ok: false, error: 'JSON 解析失败，请检查文件内容是否完整。' };
    }
  }

  function resetAllData() {
    const fresh = createDefaultData();
    saveData(fresh);
    return fresh;
  }

  /**
   * 规范化用户预设代码文本：统一换行、Tab 转 4 空格、去除行尾多余空白
   */
  function normalizeTemplateText(rawText) {
    return String(rawText || '')
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/\t/g, '    ')
      .split('\n')
      .map((line) => line.replace(/[ \u00a0]+$/g, ''))
      .join('\n')
      .replace(/^\n+|\n+$/g, '');
  }

  function validateTemplateText(rawText) {
    const normalized = normalizeTemplateText(rawText);
    if (!normalized) {
      return { ok: false, error: '代码内容不能为空哦！' };
    }
    const invalidChars = [];
    for (let i = 0; i < normalized.length; i++) {
      const ch = normalized[i];
      if (ch === '\n') continue;
      const code = ch.charCodeAt(0);
      if (code < 32 || code > 126) {
        if (!invalidChars.includes(ch)) invalidChars.push(ch);
      }
    }
    if (invalidChars.length > 0) {
      return {
        ok: false,
        error: `包含无法在美式英文键盘直接输入的字符：${invalidChars.slice(0, 5).join(' ')}，请改为英文半角符号。`
      };
    }
    return { ok: true, text: normalized };
  }

  function getCustomTemplates(data) {
    const d = data || loadData();
    return Array.isArray(d.customTemplates) ? d.customTemplates : [];
  }

  function saveCustomTemplate(payload) {
    const name = String((payload && payload.name) || '').trim();
    if (!name) {
      return { ok: false, error: '请给这个预设模板起一个名字！' };
    }
    const check = validateTemplateText(payload && payload.text);
    if (!check.ok) {
      return check;
    }

    const data = loadData();
    const list = Array.isArray(data.customTemplates) ? data.customTemplates.slice() : [];
    const now = Date.now();
    const note = String((payload && payload.note) || '').trim();

    let savedItem = null;
    if (payload && payload.id) {
      const idx = list.findIndex((t) => t.id === payload.id);
      if (idx >= 0) {
        savedItem = Object.assign({}, list[idx], {
          name,
          note,
          text: check.text,
          updatedAt: now
        });
        list[idx] = savedItem;
      }
    }

    if (!savedItem) {
      savedItem = {
        id: `custom_${now}_${Math.floor(Math.random() * 1000)}`,
        name,
        note,
        text: check.text,
        createdAt: now,
        updatedAt: now
      };
      list.unshift(savedItem);
    }

    data.customTemplates = list;
    saveData(data);
    return { ok: true, template: savedItem, data: loadData() };
  }

  function deleteCustomTemplate(templateId) {
    const data = loadData();
    data.customTemplates = (data.customTemplates || []).filter((t) => t.id !== templateId);
    saveData(data);
    return loadData();
  }

  function isLocalStorageAvailable() {
    return getSafeStorage() !== null;
  }

  return {
    STORAGE_KEY,
    createDefaultData,
    getTodayKey,
    loadData,
    saveData,
    updateSettings,
    recordSession,
    computeLevel,
    getLessonStars,
    summarizeStars,
    computeFunMetrics,
    getWeakKeyList,
    getBlindRate,
    exportJson,
    importJson,
    resetAllData,
    normalizeTemplateText,
    validateTemplateText,
    getCustomTemplates,
    saveCustomTemplate,
    deleteCustomTemplate,
    isLocalStorageAvailable
  };
});
