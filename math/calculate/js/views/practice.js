// 练习页：方法论专项 / 整讲 / 诊断 / 错题重做 / 推荐练习 共用
// 路由形如 #/practice?mode=lecture&slug=G3-L01 或 mode=method&slug=G3-L01&mid=M1
import { loadLectureFull, loadMethods } from '../data.js';
import { judgeAnswer, isAutoJudgeable, parseNum } from '../engine.js';
import * as store from '../storage.js';
import { renderMath, renderMarkdown, problemTags, answerZoneHTML, solutionHTML, toast, esc } from '../ui.js';

export async function renderPractice(app, params) {
  const mode = params.get('mode') || 'lecture';
  const slug = params.get('slug');

  // ---- 组卷 ----
  let problems = [], title = '', subtitle = '', diagnostic = false;
  if (mode === 'lecture' || mode === 'method') {
    const { lec, methods } = await loadLectureFull(slug);
    if (mode === 'method') {
      const mid = params.get('mid');
      problems = lec.problems.filter(p => ((methods?.problem_method_map[p.id]) || []).includes(mid));
      const m = methods?.methods.find(x => x.id === mid);
      title = `${m ? m.name : mid} · 专项练习`;
      subtitle = `${lec.title} · ${problems.length} 题`;
    } else {
      const tier = params.get('tier');
      const minStar = Number(params.get('minStar') || 1);
      const maxStar = Number(params.get('maxStar') || 5);
      problems = lec.problems.filter(p => (!tier || p.tier === tier) && p.stars >= minStar && p.stars <= maxStar);
      const starLabel = n => '★'.repeat(n);
      title = `${lec.title} · 整讲练习`;
      subtitle = `${problems.length} 题 · ${tier || '全部篇目'} · ${starLabel(minStar)} ~ ${starLabel(maxStar)}`;
    }
  } else if (mode === 'diagnose') {
    const { lec, methods } = await loadLectureFull(slug);
    const { pickDiagnostic } = await import('../engine.js');
    const diag = pickDiagnostic(lec.problems, methods);
    problems = diag.problems;
    window.__diagMethodOf = diag.methodOf;
    diagnostic = true;
    title = `${lec.title} · 学前摸底`;
    subtitle = `${problems.length} 道小题 · 覆盖各技巧 · 全对可以少练哦`;
  } else if (mode === 'mix') {
    // 综合挑战组卷（mix 页经 sessionStorage 传入）
    const ids = JSON.parse(sessionStorage.getItem('mix_paper') || '[]');
    const { allProblems } = await import('../data.js');
    const all = await allProblems();
    const byId = new Map(all.map(p => [p.id, p]));
    problems = ids.map(id => byId.get(id)).filter(Boolean);
    title = '综合挑战';
    subtitle = `${problems.length} 题混排 · 从易到难`;
    if (!problems.length) {
      app.innerHTML = `<div class="card result-hero"><p>组卷为空，请回综合挑战页重新生成。</p><a class="btn primary" href="#/mix">去组卷</a></div>`;
      return;
    }
  } else if (mode === 'wrong') {
    const { allProblems } = await import('../data.js');
    const all = await allProblems();
    const ids = store.wrongProblemIds();
    problems = all.filter(p => ids.includes(p.id));
    title = '错题重做';
    subtitle = `${problems.length} 道 · 攻克之前的错题`;
    if (!problems.length) {
      app.innerHTML = `<div class="card result-hero"><div class="big">🎉</div><p>没有待攻克的错题，太棒了！</p>
        <a class="btn primary" href="#/">回到课程</a></div>`;
      return;
    }
  } else if (mode === 'recommend') {
    const { lec, methods } = await loadLectureFull(slug);
    const weak = (params.get('mids') || '').split(',').filter(Boolean);
    const diag = store.getDiagnose(slug) || {};
    const { recommendProblems } = await import('../engine.js');
    problems = recommendProblems(lec.problems, methods, weak.length ? weak : diag.weak || [], store.getStats().problems);
    title = `${lec.title} · 针对性练习`;
    subtitle = `薄弱技巧：${weak.map(w => methods?.methods.find(m => m.id === w)?.name || w).join('、') || '—'} · ${problems.length} 题`;
  }

  if (!problems.length) {
    app.innerHTML = `<div class="card result-hero"><div class="big">🤔</div><p>这个筛选条件下没有可练习的题目，换个条件试试。</p>
      <a class="btn ghost" href="${slug ? `#/lecture/${slug}` : '#/'}">返回</a></div>`;
    return;
  }

  // ---- 会话状态 ----
  const st = {
    list: problems, idx: 0, results: [], streak: 0, maxStreak: 0,
    points: 0, done: false, diagnostic,
  };

  app.innerHTML = `
    <div class="q-card">
      <div class="pbar">
        <span class="pbar-text" id="p-progress"></span>
        <div class="pbar-track"><i id="p-fill" style="width:0"></i></div>
        <span class="streak" id="p-streak"></span>
      </div>
      <div class="card q-card" id="q-card"></div>
      <div id="p-extra"></div>
    </div>`;

  showQuestion();

  function showQuestion() {
    const p = st.list[st.idx];
    const card = document.getElementById('q-card');
    card.innerHTML = `
      <div class="q-top">${problemTags(p)}
        <span class="tag gray">#${st.idx + 1}/${st.list.length}</span></div>
      <div class="q-body" id="q-body">${renderMarkdown(p.problem_markdown)}</div>
      ${answerZoneHTML(p)}
      <div class="q-feedback" id="q-feedback"></div>
      ${solutionHTML(p)}
      <div class="q-actions">
        <button class="btn ghost sm" id="q-sol-btn">看解答</button>
        <button class="btn ghost sm" id="q-skip">跳过</button>
        <button class="btn primary" id="q-next" style="display:none">下一题 →</button>
      </div>`;
    renderMath(card);
    bindQuestion(p);
    updateBar();
  }

  function updateBar() {
    document.getElementById('p-progress').textContent = `${st.idx + (st.done ? 0 : 1)}/${st.list.length}`;
    document.getElementById('p-fill').style.width = `${Math.round((st.idx + (st.done ? 0 : 1)) / st.list.length * 100)}%`;
    document.getElementById('p-streak').textContent = st.streak >= 2 ? `🔥 连对 ${st.streak}` : '';
  }

  function bindQuestion(p) {
    const card = document.getElementById('q-card');
    const fb = card.querySelector('#q-feedback');
    const inputs = [...card.querySelectorAll('.ans-input')];
    const nextBtn = card.querySelector('#q-next');
    let answered = false;

    card.querySelector('#q-sol-btn').onclick = () => {
      card.querySelector('[data-solution]')?.classList.toggle('open');
    };
    card.querySelector('#q-skip').onclick = () => {
      st.results.push({ problem: p, correct: null, skipped: true });
      advance();
    };

    const doJudge = () => {
      if (answered) return;
      const j = p.judge;
      if (!j || j.mode === 'manual') {
        // 自评按钮
      } else {
        const vals = inputs.map(i => i.value);
        if (!vals.some(v => v.trim())) { toast('先输入答案再提交哦'); return; }
        const r = judgeAnswer(j, vals);
        answered = true;
        inputs.forEach((inp, i) => {
          const ok = r.perBlank[i] !== false;
          inp.classList.add(ok ? 'right' : 'wrong');
          inp.disabled = true;
        });
        finish(p, r);
      }
    };

    card.querySelector('.q-submit')?.addEventListener('click', doJudge);
    inputs.forEach(inp => inp.addEventListener('keydown', e => { if (e.key === 'Enter') doJudge(); }));

    // 自评
    const yes = card.querySelector('.self-yes'), no = card.querySelector('.self-no');
    if (yes) {
      yes.onclick = () => { if (answered) return; answered = true; finish(p, { correct: true, manual: true }); };
      no.onclick = () => {
        if (answered) return; answered = true;
        card.querySelector('[data-solution]')?.classList.add('open');
        finish(p, { correct: false, manual: true });
      };
    }

    function finish(p, r) {
      st.results.push({ problem: p, correct: r.correct });
      const isOk = r.correct === true;
      if (isOk) { st.streak += 1; st.maxStreak = Math.max(st.maxStreak, st.streak); }
      else st.streak = 0;
      const gained = isOk ? (p.stars || 1) * 10 : 0;
      st.points += gained;
      store.recordProblem(p.id, isOk, r.partial === true);
      for (const mid of (window.__diagMethodOf?.get(p.id) || [])) {
        if (mid !== 'GEN') store.recordMethod(`${p.lecture_slug}:${mid}`, isOk);
      }
      fb.className = `q-feedback ${isOk ? 'ok' : 'bad'}`;
      fb.textContent = isOk
        ? `✓ 太棒了！${r.partial ? '（有空的答案不对，注意看解答）' : ''} +${gained} 分${st.streak >= 2 ? ` · 连对 ${st.streak} 🔥` : ''}`
        : '✗ 再看看下面的解答，理解后继续';
      nextBtn.style.display = 'inline-flex';
      nextBtn.focus();
      card.querySelector('[data-solution]')?.classList.add('open');
      updateBar();
    }

    nextBtn.onclick = advance;
  }

  function advance() {
    if (st.idx < st.list.length - 1) { st.idx += 1; showQuestion(); }
    else finishSession();
  }

  function finishSession() {
    st.done = true;
    const graded = st.results.filter(r => r.correct !== null);
    const ok = graded.filter(r => r.correct).length;
    const rate = graded.length ? Math.round(ok / graded.length * 100) : 0;
    store.addPoints(st.points, st.maxStreak);

    // 诊断模式：出报告 + 推荐练习
    if (diagnostic) {
      import('../engine.js').then(async ({ diagnoseMethods }) => {
        const slugKey = slug;
        const { methods, lec } = await loadLectureFull(slugKey);
        const reps = diagnoseMethods(st.results, window.__diagMethodOf)
          .map(r => ({ ...r, name: methods?.methods.find(m => m.id === r.mid)?.name || '综合' }));
        const weak = reps.filter(r => r.weak).map(r => r.mid);
        store.saveDiagnose(slugKey, { date: new Date().toISOString().slice(0, 10), score: rate, weak, detail: reps });
        const rows = reps.map(r => `
          <div class="card weak-item">
            <span class="mname">${esc(r.name)}</span>
            <span class="tag gray">${r.c}/${r.a}</span>
            <span class="mrate">${r.weak ? '⚠ 需加强' : '✓ 掌握不错'}</span>
          </div>`).join('');
        document.getElementById('q-card').innerHTML = `
          <div class="result-hero">
            <div class="big">${rate >= 80 ? '🏆' : rate >= 50 ? '💪' : '🌱'}</div>
            <div class="score">${rate} 分 · +${st.points} 积分</div>
            <p class="result-line">${rate >= 80 ? '掌握得很好！这一讲可以少练，直接挑战高星题。' : '找到薄弱点了，针对性练一练更高效。'}</p>
          </div>
          <div class="weak-list" style="margin:14px 0">${rows}</div>
          <div class="q-actions" style="justify-content:center">
            ${weak.length ? `<a class="btn primary" href="#/practice?mode=recommend&slug=${slugKey}&mids=${weak.join(',')}">薄弱技巧针对性练</a>` : `<a class="btn primary" href="#/practice?mode=lecture&slug=${slugKey}&tier=超越篇&maxStar=5">直接挑战高星题</a>`}
            <a class="btn ghost" href="#/lecture/${slugKey}">回课件学技巧</a>
          </div>`;
        renderMath(document.getElementById('q-card'));
      });
      return;
    }

    const praise = rate >= 90 ? '🏆 计算小达人！' : rate >= 70 ? '👍 很不错，继续！' : '🌱 错题看看解答，再来一遍！';
    document.getElementById('q-card').innerHTML = `
      <div class="result-hero">
        <div class="big">${praise.match(/[^\s]+/)[0]}</div>
        <div class="score">${ok}/${graded.length} 对 · ${rate}% · +${st.points} 积分</div>
        <p class="result-line">${praise.replace(/^\S+\s*/, '')}最高连对 ${st.maxStreak} 🔥</p>
        <div class="q-actions" style="justify-content:center;margin-top:16px">
          <a class="btn primary" href="javascript:void(0)" id="again-btn">再练一组</a>
          <a class="btn ghost" href="${slug ? `#/lecture/${slug}` : '#/'}">返回</a>
        </div>
      </div>`;
    document.getElementById('again-btn').onclick = () => { location.reload(); };
  }
}
