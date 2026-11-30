// 高思导引独立 localStorage 存储（gs_* 命名空间）

const KEYS = {
  PROGRESS: 'gs_progress',
  HISTORY: 'gs_history',
  DONE: 'gs_done',
  WRONG: 'gs_wrong',
};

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

export function getProgress() {
  return get(KEYS.PROGRESS, { total_answered: 0, total_correct: 0 });
}

export function getHistory() {
  return get(KEYS.HISTORY, []);
}

export function getDone() {
  return get(KEYS.DONE, {});
}

export function getWrong() {
  return get(KEYS.WRONG, {});
}

export function recordGaosiAnswer(problem, userAnswer, isCorrect) {
  const pid = problem.id;
  const ts = Math.floor(Date.now() / 1000);

  const history = getHistory();
  history.push({
    id: pid,
    g: problem.grade,
    ln: problem.lecture_no,
    lt: problem.lecture_title,
    tier: problem.tier,
    stars: problem.stars,
    ua: userAnswer,
    ca: problem.answer_short || '',
    ok: isCorrect,
    at: ts,
  });
  if (history.length > 2000) history.splice(0, history.length - 2000);
  set(KEYS.HISTORY, history);

  if (isCorrect !== null) {
    const done = getDone();
    done[pid] = isCorrect ? 1 : 0;
    set(KEYS.DONE, done);

    const prog = getProgress();
    prog.total_answered++;
    if (isCorrect) prog.total_correct++;
    set(KEYS.PROGRESS, prog);

    const wrong = getWrong();
    if (!isCorrect) {
      wrong[pid] = {
        id: pid,
        g: problem.grade,
        ln: problem.lecture_no,
        lt: problem.lecture_title,
        tier: problem.tier,
        stars: problem.stars,
        st: 'active',
        at: ts,
      };
      set(KEYS.WRONG, wrong);
    } else if (wrong[pid] && wrong[pid].st === 'active') {
      wrong[pid].st = 'mastered';
      set(KEYS.WRONG, wrong);
    }
  }
}

export function markWrongMastered(pid) {
  const wrong = getWrong();
  if (wrong[pid]) {
    wrong[pid].st = 'mastered';
    set(KEYS.WRONG, wrong);
  }
}
