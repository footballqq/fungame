// 新概念英语学习系统独立 localStorage 存储（nce_* 命名空间）

const KEYS = {
  SETTINGS: 'nce_settings',
  POINTS: 'nce_points',
  DONE_LESSONS: 'nce_done_lessons',
  VOCAB_MASTERY: 'nce_vocab_mastery',
  WRONG: 'nce_wrong',
  HISTORY: 'nce_history',
};

const FONT_STEPS = [0.95, 1.08, 1.22, 1.38];

function get(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function set(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

export function getSettings() {
  return {
    theme: 'light', // light = 米色, dark = 黑色
    fontScaleIndex: 1, // 默认 1.08 (大号舒适字体)
    audioRoot: '', // 预留音频接口基址
    ...get(KEYS.SETTINGS, {}),
  };
}

export function saveSettings(partial) {
  const next = { ...getSettings(), ...partial };
  set(KEYS.SETTINGS, next);
  return next;
}

export function getFontScaleValue(idx) {
  const safe = Math.max(0, Math.min(FONT_STEPS.length - 1, Number(idx ?? 1)));
  return FONT_STEPS[safe];
}

export function stepFontSize(delta) {
  const s = getSettings();
  const nextIdx = Math.max(0, Math.min(FONT_STEPS.length - 1, (s.fontScaleIndex ?? 1) + delta));
  return saveSettings({ fontScaleIndex: nextIdx });
}

export function getPointsState() {
  return get(KEYS.POINTS, {
    total: 0,
    totalAnswered: 0,
    totalCorrect: 0,
    streakDays: 0,
    lastActiveDate: '',
    log: [],
  });
}

export function getLevelInfo(points) {
  const levels = [
    { min: 0, level: 1, name: '英语启蒙 Lv.1' },
    { min: 100, level: 2, name: '勤学之星 Lv.2' },
    { min: 300, level: 3, name: '词汇达人 Lv.3' },
    { min: 700, level: 4, name: '语法能手 Lv.4' },
    { min: 1500, level: 5, name: '流利学者 Lv.5' },
    { min: 3000, level: 6, name: '新概念宗师 Lv.6' },
  ];
  let cur = levels[0];
  let next = levels[1];
  for (let i = 0; i < levels.length; i++) {
    if (points >= levels[i].min) {
      cur = levels[i];
      next = levels[i + 1] || null;
    }
  }
  return { ...cur, nextMin: next ? next.min : null };
}

export function addPoints(amount, reason) {
  const st = getPointsState();
  const today = new Date().toISOString().slice(0, 10);
  if (st.lastActiveDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    st.streakDays = st.lastActiveDate === yesterday ? (st.streakDays || 0) + 1 : 1;
    st.lastActiveDate = today;
    if (amount > 0) {
      st.total += 10;
      st.log.unshift({ delta: 10, reason: '每日学习打卡奖励', at: Date.now() });
    }
  }
  st.total += amount;
  if (amount !== 0) {
    st.log.unshift({ delta: amount, reason, at: Date.now() });
    if (st.log.length > 100) st.log.length = 100;
  }
  set(KEYS.POINTS, st);
  return st;
}

export function getDoneLessons() {
  return get(KEYS.DONE_LESSONS, {});
}

export function markLessonDone(lessonId, meta = {}) {
  const done = getDoneLessons();
  const isNew = !done[lessonId];
  done[lessonId] = {
    ...(done[lessonId] || {}),
    ...meta,
    completedAt: done[lessonId]?.completedAt || Date.now(),
    updatedAt: Date.now(),
  };
  set(KEYS.DONE_LESSONS, done);
  if (isNew) {
    addPoints(20, `完成课程学习：${lessonId}`);
    pushHistory({ type: 'lesson_done', target: lessonId, title: meta.title || lessonId });
  }
  return { done, isNew };
}

export function getVocabMastery() {
  return get(KEYS.VOCAB_MASTERY, {});
}

export function recordVocabResult(book, word, isCorrect, extra = {}) {
  const key = `b${book}:${String(word).toLowerCase()}`;
  const map = getVocabMastery();
  const cur = map[key] || { word, book, meaning_zh: extra.meaning_zh || '', correct: 0, wrong: 0, mastered: false };
  if (isCorrect) {
    cur.correct += 1;
    if (cur.correct >= 2) cur.mastered = true;
  } else {
    cur.wrong += 1;
    cur.mastered = false;
  }
  cur.lastAt = Date.now();
  map[key] = cur;
  set(KEYS.VOCAB_MASTERY, map);
  return cur;
}

export function toggleVocabMastered(book, word, meaningZh = '') {
  const key = `b${book}:${String(word).toLowerCase()}`;
  const map = getVocabMastery();
  const cur = map[key] || { word, book, meaning_zh: meaningZh, correct: 0, wrong: 0, mastered: false };
  cur.mastered = !cur.mastered;
  cur.lastAt = Date.now();
  map[key] = cur;
  set(KEYS.VOCAB_MASTERY, map);
  return cur.mastered;
}

export function getWrongItems() {
  return get(KEYS.WRONG, []);
}

export function addWrongItem(item) {
  const list = getWrongItems();
  const key = item.key || `${item.kind}:${item.prompt}`;
  const existing = list.find(x => x.key === key);
  if (existing) {
    existing.count = (existing.count || 1) + 1;
    existing.at = Date.now();
  } else {
    list.unshift({ ...item, key, count: 1, at: Date.now() });
    if (list.length > 300) list.length = 300;
  }
  set(KEYS.WRONG, list);
}

export function removeWrongItem(key) {
  const list = getWrongItems().filter(x => x.key !== key);
  set(KEYS.WRONG, list);
  return list;
}

export function recordQuizAnswer({ isCorrect, points = 5, reason = '练习答对', wrongItem = null }) {
  const st = getPointsState();
  st.totalAnswered = (st.totalAnswered || 0) + 1;
  if (isCorrect) {
    st.totalCorrect = (st.totalCorrect || 0) + 1;
  }
  set(KEYS.POINTS, st);

  if (isCorrect) {
    addPoints(points, reason);
  } else if (wrongItem) {
    addWrongItem(wrongItem);
  }
}

export function getHistory() {
  return get(KEYS.HISTORY, []);
}

export function pushHistory(entry) {
  const list = getHistory();
  list.unshift({ ...entry, at: Date.now() });
  if (list.length > 200) list.length = 200;
  set(KEYS.HISTORY, list);
}

export function exportAllData() {
  return JSON.stringify({
    exportedAt: new Date().toISOString(),
    settings: getSettings(),
    points: getPointsState(),
    doneLessons: getDoneLessons(),
    vocabMastery: getVocabMastery(),
    wrong: getWrongItems(),
    history: getHistory(),
  }, null, 2);
}

export function clearAllProgress() {
  [KEYS.POINTS, KEYS.DONE_LESSONS, KEYS.VOCAB_MASTERY, KEYS.WRONG, KEYS.HISTORY].forEach(k =>
    localStorage.removeItem(k)
  );
}
