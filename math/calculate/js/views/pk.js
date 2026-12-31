// 双人对战：同屏轮流答题 + 限时 + 计分
import { allProblems, loadCatalog } from '../data.js';
import { judgeAnswer, shuffle, isAutoJudgeable } from '../engine.js';
import { recordPK, addPoints } from '../storage.js';
import { renderMath, renderMarkdown, problemTags, answerZoneHTML, solutionHTML, toast, esc } from '../ui.js';

const LIMIT = s => 25 + s * 15; // 星级 → 秒

export async function renderPK(app) {
  const problems = (await allProblems()).filter(p => isAutoJudgeable(p.judge) && p.judge.mode !== 'manual');

  app.innerHTML = `
    <h1 class="page-title">双人对战</h1>
    <p class="page-sub">同一台设备轮流答题 · 答对得（星级×10 + 剩余时间奖励）· 限时内必须提交</p>
    <div class="card pk-setup">
      <span>选手 1</span><input class="ans-input" id="pk-n1" value="选手 1" style="width:120px">
      <span>选手 2</span><input class="ans-input" id="pk-n2" value="选手 2" style="width:120px">
      <label>题量</label>
      <select id="pk-count"><option>6</option><option selected>10</option><option>14</option></select>
      <label>星级</label>
      <select id="pk-star">
        <option value="2">★★+</option><option value="3" selected>★★★+</option><option value="4">★★★★+</option>
      </select>
      <button class="btn primary" id="pk-start">开始对战 ⚔️</button>
    </div>
    <div id="pk-arena"></div>`;

  document.getElementById('pk-start').onclick = start;

  function start() {
    const minStar = Number(document.getElementById('pk-star').value);
    const n = Number(document.getElementById('pk-count').value);
    const pool = problems.filter(p => p.stars >= minStar);
    if (pool.length < n) { toast('题目不够，降低星级要求'); return; }
    const picked = shuffle(pool).slice(0, n);
    const names = [
      document.getElementById('pk-n1').value.trim() || '选手 1',
      document.getElementById('pk-n2').value.trim() || '选手 2',
    ];
    runMatch(names, picked);
  }

  function runMatch(names, picked) {
    const st = {
      turn: 0, idx: 0, scores: [0, 0],
      results: [], timer: null, left: 0,
    };
    const arena = document.getElementById('pk-arena');
    arena.innerHTML = `
      <div class="pk-board">
        <div class="card pk-player active" id="pk-p0"><div class="pname">${esc(names[0])}</div><div class="pscore" id="pk-s0">0</div><div class="ptag">先手</div></div>
        <div class="card pk-player" id="pk-p1"><div class="pname">${esc(names[1])}</div><div class="pscore" id="pk-s1">0</div><div class="ptag">后手</div></div>
      </div>
      <div class="timerbar"><i id="pk-time" style="width:100%"></i></div>
      <div class="card q-card" id="pk-q"></div>`;

    showQ();

    function showQ() {
      const p = picked[st.idx];
      const who = st.turn;
      arena.querySelectorAll('.pk-player').forEach((el, i) => el.classList.toggle('active', i === who));
      const q = document.getElementById('pk-q');
      q.innerHTML = `
        <div class="q-top">${problemTags(p)}<span class="tag gray">第 ${st.idx + 1}/${picked.length} 题 · 轮到 ${esc(names[who])}</span></div>
        <div class="q-body">${renderMarkdown(p.problem_markdown)}</div>
        ${answerZoneHTML(p)}
        <div class="q-feedback" id="pk-fb"></div>
        ${solutionHTML(p)}
        <div class="q-actions"><button class="btn primary q-submit">提交</button></div>`;
      renderMath(q);

      // 限时
      st.left = LIMIT(p.stars);
      const tbar = document.getElementById('pk-time');
      clearInterval(st.timer);
      st.timer = setInterval(() => {
        st.left -= 1;
        tbar.style.width = `${Math.max(0, st.left / LIMIT(p.stars) * 100)}%`;
        if (st.left <= 0) { clearInterval(st.timer); settle(p, false, true); }
      }, 1000);

      const inputs = [...q.querySelectorAll('.ans-input')];
      const doJudge = () => {
        if (inputs.length) {
          const vals = inputs.map(i => i.value);
          if (!vals.some(v => v.trim())) { toast('先输入答案'); return; }
          const r = judgeAnswer(p.judge, vals);
          clearInterval(st.timer);
          settle(p, r.correct);
        } else {
          // PK 只用自动判分题，这里兜底自评
          clearInterval(st.timer);
          settle(p, true);
        }
      };
      q.querySelector('.q-submit').onclick = doJudge;
      inputs.forEach(inp => inp.addEventListener('keydown', e => { if (e.key === 'Enter') doJudge(); }));
    }

    function settle(p, correct, timeout = false) {
      clearInterval(st.timer);
      st.results.push({ p, correct, who: st.turn });
      let gained = 0;
      if (correct) {
        gained = p.stars * 10 + Math.floor(st.left / 3);
        st.scores[st.turn] += gained;
        document.getElementById(`pk-s${st.turn}`).textContent = st.scores[st.turn];
        addPoints(gained, 0);
      }
      const fb = document.getElementById('pk-fb');
      fb.className = `q-feedback ${correct ? 'ok' : 'bad'}`;
      fb.textContent = correct
        ? `✓ ${esc(st.turn === 0 ? '' : '')}答对 +${gained} 分！`
        : timeout ? `⏰ 超时！正确答案：${esc(p.judge.answers.join('，'))}` : `✗ 答错！正确答案：${esc(p.judge.answers.join('，'))}`;
      document.querySelector('[data-solution]')?.classList.add('open');
      st.turn = 1 - st.turn;
      st.idx += 1;
      setTimeout(() => {
        if (st.idx < picked.length) showQ();
        else end();
      }, 1400);
    }

    function end() {
      const win = st.scores[0] === st.scores[1] ? -1 : (st.scores[0] > st.scores[1] ? 0 : 1);
      recordPK(win === 0);
      document.getElementById('pk-q').innerHTML = `
        <div class="result-hero">
          <div class="big">${win < 0 ? '🤝' : '🏆'}</div>
          <div class="score">${win < 0 ? '平局！' : `${esc(names[win])} 获胜！`}</div>
          <p class="result-line">${esc(names[0])} ${st.scores[0]} : ${st.scores[1]} ${esc(names[1])}</p>
          <p class="result-line">总战绩：选手 1 胜 ${JSON.parse(localStorage.getItem('gaosi_calc_v1') || '{"pk":{}}').pk?.p1_win || 0} 局</p>
          <a class="btn primary" href="#/pk">再来一局</a>
        </div>`;
    }
  }
}
