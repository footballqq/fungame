import { DiagonalLab3D } from './scene3d.js';
import {
  ORIGINAL_PROBLEM,
  THINKING_QUESTIONS,
  SOLUTION_STEPS,
  DEEP_TIMELINE_643,
  generateRandomChallenge
} from './quiz_data.js';
import { soundEngine } from './audio.js';

export function initApp() {
  const container = document.getElementById('canvas-container');
  const topCanvas = document.getElementById('topdown-canvas');

  let lab = null;
  let currentMode = 'study'; // 'study' | 'lab'
  let currentStudyTab = 'quiz'; // 'quiz' | 'solution' | 'challenge'
  const solvedIds = new Set();
  let randomChallenge = generateRandomChallenge();

  // Toast 提示工具
  let toastTimer = null;
  function showToast(msg, type = 'info') {
    const toast = document.getElementById('toast-box');
    if (!toast) return;
    toast.textContent = msg;
    toast.className = `toast-box show toast-${type}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2600);
  }

  // 更新 3D 状态回调
  function handleLabProgress(state, activeIdx, events) {
    const { cubes } = state.data;
    const t = state.t;

    const statusCube = document.getElementById('status-cube');
    const statusLayer = document.getElementById('status-layer');
    const statusEvent = document.getElementById('status-event');

    if (t <= 0) {
      statusCube.textContent = `第 0 / ${cubes.length} 个正方体`;
      statusLayer.textContent = '起点 (0, 0, 0)';
      statusEvent.textContent = '点击播放或拖动进度条';
      statusEvent.className = 'status-badge badge-neutral';
    } else {
      const curCube = cubes[Math.max(0, activeIdx)];
      statusCube.textContent = `第 ${curCube.index + 1} / ${cubes.length} 个正方体`;
      statusLayer.textContent = `第 ${curCube.iy + 1} 层 (高 y=${curCube.iy + 1})`;

      let nearEvent = null;
      for (const ev of events) {
        if (Math.abs(t - ev.t) < 0.035) {
          nearEvent = ev;
          break;
        }
      }

      if (t >= 0.999) {
        statusEvent.textContent = `到达终点 · 共穿过 ${cubes.length} 个`;
        statusEvent.className = 'status-badge badge-success';
      } else if (nearEvent) {
        if (nearEvent.type === 'face') {
          statusEvent.textContent = '经过：穿面 (进入新格子)';
          statusEvent.className = 'status-badge badge-blue';
        } else if (nearEvent.type === 'edge') {
          statusEvent.textContent = '⚡ 穿棱！(同时穿2个面)';
          statusEvent.className = 'status-badge badge-amber';
        } else {
          statusEvent.textContent = '✨ 穿顶点！(同时穿3个面)';
          statusEvent.className = 'status-badge badge-rose';
        }
      } else {
        statusEvent.textContent = `当前坐标格 (${curCube.ix + 1}, ${curCube.iz + 1}, 第${curCube.iy + 1}层)`;
        statusEvent.className = 'status-badge badge-neutral';
      }
    }

    document.getElementById('progress-slider').value = Math.round(t * 1000);
    document.getElementById('progress-pct').textContent = `${Math.round(t * 100)}%`;

    const iconPlay = document.getElementById('icon-play');
    const iconPause = document.getElementById('icon-pause');
    iconPlay.classList.toggle('hidden', state.isPlaying);
    iconPause.classList.toggle('hidden', !state.isPlaying);
  }

  function updateFormulaPanel() {
    const { a, b, c, totalN, topN, gcds, counts } = lab.state.data;
    document.getElementById('top-dim-label').textContent = `${a} × ${b}`;
    document.getElementById('metric-top').textContent = topN;
    document.getElementById('metric-3d').textContent = totalN;

    const badge = document.getElementById('comparison-badge');
    if (totalN === topN && c === 1) {
      badge.className = 'insight-badge insight-emerald';
      badge.innerHTML = '✅ <strong>高 = 1，单层一一对应</strong>：俯视图每个格子下只有 1 个正方体，只看俯视图就行！';
    } else if (totalN === topN && c > 1) {
      badge.className = 'insight-badge insight-amber';
      badge.innerHTML = '⚠️ <strong>巧合相等！</strong>高 &gt; 1 本会换层，但因对角线恰好<strong>穿棱/穿顶点</strong>抵消了增量。';
    } else {
      const diff = totalN - topN;
      badge.className = 'insight-badge insight-rose';
      badge.innerHTML = `🚨 <strong>注意！高 &gt; 1 发生换层</strong>：俯视图标有 <strong>×2/×3</strong> 的格子上下摞了多个正方体，只看俯视图会漏算 <strong>${diff}</strong> 个！`;
    }

    document.getElementById('formula-substituted').innerHTML =
      `N = ${a} + ${b} + ${c} - ${gcds.gab} - ${gcds.gbc} - ${gcds.gca} + ${gcds.gabc} = <span class="formula-result">${totalN}</span>`;

    document.getElementById('count-face').textContent = counts.face;
    document.getElementById('count-edge').textContent = counts.edge;
    document.getElementById('count-vertex').textContent = counts.vertex;
  }

  function applyDimsToLab(a, b, c, resetCam = false, targetT = null, autoPlay = false, viewType = null) {
    document.getElementById('slider-a').value = a;
    document.getElementById('slider-b').value = b;
    document.getElementById('slider-c').value = c;
    document.getElementById('val-a').textContent = a;
    document.getElementById('val-b').textContent = b;
    document.getElementById('val-c').textContent = c;

    lab.applyDimensions(a, b, c, resetCam);
    updateFormulaPanel();

    if (targetT !== null) {
      lab.setProgress(targetT);
    }
    lab.setPlaying(autoPlay);
    if (viewType) {
      setActiveViewButton(viewType);
      lab.animateCameraTo(viewType);
    } else if (resetCam) {
      setActiveViewButton('3d');
    }
  }

  function setActiveViewButton(viewType) {
    document.querySelectorAll('.view-btn').forEach((btn) => btn.classList.remove('active'));
    const activeBtn = document.getElementById(`view-${viewType}`);
    if (activeBtn) activeBtn.classList.add('active');
  }

  function switchMode(mode) {
    currentMode = mode;
    const studyOverlay = document.getElementById('study-overlay');
    const labUi = document.querySelectorAll('.lab-only-ui');
    const btnModeStudy = document.getElementById('mode-study-btn');
    const btnModeLab = document.getElementById('mode-lab-btn');

    if (mode === 'study') {
      studyOverlay.classList.remove('hidden');
      labUi.forEach((el) => el.classList.add('lab-dimmed'));
      btnModeStudy.classList.add('active');
      btnModeLab.classList.remove('active');
    } else {
      studyOverlay.classList.add('hidden');
      labUi.forEach((el) => el.classList.remove('lab-dimmed'));
      btnModeLab.classList.add('active');
      btnModeStudy.classList.remove('active');
    }
  }

  function jumpToDemo(demo) {
    soundEngine.playClick();
    switchMode('lab');
    const shouldPlay = demo.t < 0.99;
    applyDimsToLab(demo.a, demo.b, demo.c, false, shouldPlay ? 0 : demo.t, !shouldPlay && demo.t === 0, demo.view || '3d');
    if (demo.t > 0 && demo.t < 1) {
      lab.setProgress(demo.t);
      lab.setPlaying(false);
    }
    showToast(`已切换到 ${demo.a} × ${demo.b} × ${demo.c} 3D 演示`, 'info');
  }

  // 渲染原题、考一考与分步解答
  function renderStudyPanel() {
    document.getElementById('problem-title').textContent = ORIGINAL_PROBLEM.title;
    document.getElementById('problem-badge').textContent = ORIGINAL_PROBLEM.badge;
    document.getElementById('problem-statement').innerHTML = ORIGINAL_PROBLEM.statement;
    document.getElementById('problem-hint').textContent = `💡 思考提示：${ORIGINAL_PROBLEM.hint}`;

    renderQuizList();
    renderSolutionSteps();
    renderDeepPrinciples();
    renderRandomChallenge();
    updateScoreBadge();
  }

  function updateScoreBadge() {
    const el = document.getElementById('quiz-score-badge');
    if (el) {
      el.textContent = `思维闯关：${solvedIds.size} / ${THINKING_QUESTIONS.length}`;
    }
  }

  function renderQuizList() {
    const containerEl = document.getElementById('quiz-list');
    containerEl.innerHTML = '';

    THINKING_QUESTIONS.forEach((q, idx) => {
      const card = document.createElement('div');
      card.className = 'quiz-card';
      card.id = `quiz-card-${q.id}`;

      const head = document.createElement('div');
      head.className = 'quiz-card-head';
      head.innerHTML = `<span class="quiz-tag">${q.tag}</span><span class="quiz-status" id="status-${q.id}">${solvedIds.has(q.id) ? '✅ 已过关' : '待思考'}</span>`;

      const prompt = document.createElement('p');
      prompt.className = 'quiz-prompt';
      prompt.textContent = `${idx + 1}. ${q.prompt}`;

      const body = document.createElement('div');
      body.className = 'quiz-body';

      const feedback = document.createElement('div');
      feedback.className = 'quiz-feedback hidden';
      feedback.id = `fb-${q.id}`;

      if (q.type === 'choice') {
        const optGrid = document.createElement('div');
        optGrid.className = 'quiz-options';
        q.options.forEach((opt) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'quiz-opt-btn';
          btn.innerHTML = `<span class="opt-key">${opt.id}</span><span>${opt.text}</span>`;
          btn.addEventListener('click', () => {
            optGrid.querySelectorAll('.quiz-opt-btn').forEach((b) => b.classList.remove('selected', 'correct', 'wrong'));
            btn.classList.add('selected');
            if (opt.id === q.answer) {
              btn.classList.add('correct');
              solvedIds.add(q.id);
              document.getElementById(`status-${q.id}`).textContent = '✅ 已过关';
              feedback.className = 'quiz-feedback fb-ok';
              feedback.innerHTML = `<strong>回答正确！</strong>${q.explanation}`;
              soundEngine.playSuccess();
              updateScoreBadge();
            } else {
              btn.classList.add('wrong');
              feedback.className = 'quiz-feedback fb-err';
              feedback.innerHTML = '<strong>再想一想！</strong>建议点击下方“在 3D 中验证”亲自观察一下再作答。';
              soundEngine.playError();
            }
          });
          optGrid.appendChild(btn);
        });
        body.appendChild(optGrid);
      } else {
        const numWrap = document.createElement('div');
        numWrap.className = 'quiz-num-wrap';
        const input = document.createElement('input');
        input.type = 'number';
        input.className = 'quiz-num-input';
        input.placeholder = q.placeholder || '输入整数';
        const submitBtn = document.createElement('button');
        submitBtn.type = 'button';
        submitBtn.className = 'btn-study-primary';
        submitBtn.textContent = '提交答案';
        submitBtn.addEventListener('click', () => {
          const val = parseInt(input.value, 10);
          if (Number.isNaN(val)) {
            showToast('请先输入一个整数答案', 'warn');
            return;
          }
          if (val === q.answer) {
            solvedIds.add(q.id);
            document.getElementById(`status-${q.id}`).textContent = '✅ 已过关';
            feedback.className = 'quiz-feedback fb-ok';
            feedback.innerHTML = `<strong>太棒了，完全正确！</strong>${q.explanation}`;
            soundEngine.playSuccess();
            updateScoreBadge();
          } else {
            feedback.className = 'quiz-feedback fb-err';
            feedback.innerHTML = `<strong>答案 ${val} 不太对哦。</strong>提示：先算 a+b+c = 26，再分别减去两两的最大公约数，最后加回三者的最大公约数。`;
            soundEngine.playError();
          }
        });
        numWrap.appendChild(input);
        numWrap.appendChild(submitBtn);
        body.appendChild(numWrap);
      }

      const actions = document.createElement('div');
      actions.className = 'quiz-card-actions';
      if (q.demo) {
        const demoBtn = document.createElement('button');
        demoBtn.type = 'button';
        demoBtn.className = 'btn-demo-link';
        demoBtn.textContent = `🧊 ${q.demo.label}`;
        demoBtn.addEventListener('click', () => jumpToDemo(q.demo));
        actions.appendChild(demoBtn);
      }

      card.appendChild(head);
      card.appendChild(prompt);
      card.appendChild(body);
      card.appendChild(feedback);
      card.appendChild(actions);
      containerEl.appendChild(card);
    });
  }

  function renderSolutionSteps() {
    const containerEl = document.getElementById('solution-steps-list');
    containerEl.innerHTML = '';

    SOLUTION_STEPS.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'step-card';

      const head = document.createElement('div');
      head.className = 'step-card-head';
      head.innerHTML = `
        <div>
          <h4 class="step-title">${item.title}</h4>
          <p class="step-summary">${item.summary}</p>
        </div>
        <button type="button" class="btn-reveal">👀 揭示这一步</button>
      `;

      const content = document.createElement('div');
      content.className = 'step-content hidden';
      content.innerHTML = item.body;

      if (item.demo) {
        const demoBtn = document.createElement('button');
        demoBtn.type = 'button';
        demoBtn.className = 'btn-demo-link';
        demoBtn.textContent = `🧊 ${item.demo.label}`;
        demoBtn.addEventListener('click', () => jumpToDemo(item.demo));
        content.appendChild(demoBtn);
      }

      const revealBtn = head.querySelector('.btn-reveal');
      revealBtn.addEventListener('click', () => {
        soundEngine.playClick();
        const isHidden = content.classList.toggle('hidden');
        revealBtn.textContent = isHidden ? '👀 揭示这一步' : '🔼 收起';
      });

      card.appendChild(head);
      card.appendChild(content);
      containerEl.appendChild(card);
    });
  }

  function renderDeepPrinciples() {
    const box = document.getElementById('deep-principles-box');
    if (!box) return;

    const rowsHtml = DEEP_TIMELINE_643.map(
      (r) => `
      <tr class="tl-row tl-${r.type}" data-t="${r.tVal}">
        <td>${r.step}</td>
        <td><strong>${r.tLabel}</strong></td>
        <td><code>${r.coord}</code></td>
        <td><span class="tl-pill tl-pill-${r.type}">${r.event}</span></td>
        <td>${r.note}</td>
        <td><button type="button" class="btn-tl-jump" data-t="${r.tVal}">🎯 定位</button></td>
      </tr>
    `
    ).join('');

    box.innerHTML = `
      <div class="deep-card">
        <h3 class="deep-title">⏱️ 一、为什么公式减 gcd(a, b) 而不是 gcd(a, b) - 1？</h3>
        <p>穿过一条内部棱，确实相当于<strong>“省了” 1 个正方体</strong>。很多人疑惑 <code>3 × 2 × 2</code> 内部只穿了 1 条棱，为什么公式里却减了 <code>gcd(3,2)+gcd(2,2)+gcd(2,3) = 4</code>？</p>
        <p>秘密在于：标准公式把<strong>终点顶点 (t = 1)</strong> 也算进了“穿墙时刻”集合中！</p>
        <div class="deep-grid-3">
          <div class="deep-mini-box">
            <strong>穿长墙集合 A (x=1,2,3)</strong>
            <div>A = { 1/3, 2/3, <strong>1</strong> } → |A| = 3</div>
          </div>
          <div class="deep-mini-box">
            <strong>穿宽墙集合 B (b=1,2)</strong>
            <div>B = { <strong>1/2</strong>, <strong>1</strong> } → |B| = 2</div>
          </div>
          <div class="deep-mini-box">
            <strong>穿高墙集合 C (c=1,2)</strong>
            <div>C = { <strong>1/2</strong>, <strong>1</strong> } → |C| = 2</div>
          </div>
        </div>
        <p style="margin-top:10px;">用容斥求并集 <strong>|A ∪ B ∪ C|</strong>：先全加得 7；再减两两重合（<code>A∩B={1}</code>、<code>A∩C={1}</code>、<code>B∩C={1/2, 1}</code>，共减 4）；此时终点 <code>t=1</code> 被加 3 次又减 3 次变成 0 次，最后 <code>+gcd(3,2,2) = +1</code> 补回终点，得 <strong>4 个去重时刻</strong> {1/3, 1/2, 2/3, 1}！</p>
        <div class="formula-box" style="margin-top:8px;">
          只算内部穿墙：N = 1 + (a-1) + (b-1) + (c-1) - (gcd(a,b)-1) - (gcd(b,c)-1) - (gcd(c,a)-1) + (gcd(a,b,c)-1)<br>
          常数项 1 - 3 + 3 - 1 = 0 恰好全部抵消，化简后就是标准公式！
        </div>
        <div class="quiz-card-actions">
          <button type="button" class="btn-demo-link" id="deep-demo-322">🧊 在 3D 中查看 3×2×2 的 t = 1/2 穿棱</button>
        </div>
      </div>

      <div class="deep-card">
        <h3 class="deep-title">✂️ 二、6 × 4 × 3 案例：“拐弯走 + 抄近道”与 8 步时刻表</h3>
        <p><code>6 × 4 × 3</code> 内部<strong>没有穿过任何顶点</strong>，但<strong>穿过了 3 条内部棱</strong>：</p>
        <ul class="deep-ul">
          <li><strong>不抄近道基准</strong>：起点自带 1 格 + 跨过 5 面长墙 + 3 面宽墙 + 2 面高墙 = <strong>11 格</strong>。</li>
          <li><strong>半路抄近道（穿棱省格子）</strong>：长与宽同时撞墙 <code>gcd(6,4)-1 = 1</code> 次（t=1/2）；长与高同时撞墙 <code>gcd(6,3)-1 = 2</code> 次（t=1/3, 2/3）；宽与高互质撞不到（0 次）。共省掉 <strong>3 格</strong>，最终 11 - 3 = <strong>8 格</strong>！</li>
        </ul>
        <div class="tl-table-wrap">
          <table class="tl-table">
            <thead>
              <tr>
                <th>步</th><th>时刻 t</th><th>坐标 (长, 宽, 高)</th><th>穿越事件</th><th>说明</th><th>3D 联动</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>

      <div class="deep-card">
        <h3 class="deep-title">📐 三、为什么 gcd 决定了撞上几条内部棱？（相似性 + 整除）</h3>
        <p>把三维压扁成二维看：<strong>最大公约数 g 决定了整条对角线能被精准切成 g 段一模一样的最小重复单元</strong>，衔接点恰好落在 <code>1/g, 2/g, ..., (g-1)/g</code> 处。</p>
        <div class="deep-grid-2">
          <div class="deep-mini-box ok-box">
            <strong>✅ 6 × 4 俯视图（gcd = 2，整除锁定格点）</strong>
            <div>切一半得到最小整数单元 <strong>3 × 2</strong>。相似性把中点锁定在红线上，公约数 2 保证中点坐标 <strong>(3, 2) 全是整数</strong>，红线必然精准穿过这个网格交叉点（即 3D 中的一条竖直内部棱）！</div>
          </div>
          <div class="deep-mini-box warn-box">
            <strong>⚠️ 5 × 3 俯视图（gcd = 1，无法整除）</strong>
            <div>按相似性同样可以切一半，中点 (2.5, 1.5) 也确实在红线上，但因为 2.5 和 1.5 不是整数，这个点悬在格子中间，<strong>不是</strong>网格交叉点，所以半路不会穿棱！</div>
          </div>
        </div>
        <p class="deep-summary-line">💡 <strong>一句话总结</strong>：<strong>相似性</strong>把等分点锁定在<strong>红线上</strong>，<strong>公约数（整除）</strong>把等分点锁定在<strong>网格交叉点上</strong>，两者一重合，对角线就必然精准穿棱！</p>
      </div>
    `;

    document.getElementById('deep-demo-322').addEventListener('click', () => {
      jumpToDemo({ a: 3, b: 2, c: 2, t: 0.5, view: '3d' });
    });

    box.querySelectorAll('.btn-tl-jump').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tVal = parseFloat(btn.dataset.t);
        jumpToDemo({ a: 6, b: 4, c: 3, t: tVal, view: '3d' });
      });
    });
  }

  function renderRandomChallenge() {
    const box = document.getElementById('random-challenge-box');
    const { a, b, c, totalN, topN, gcds } = randomChallenge;

    box.innerHTML = `
      <div class="challenge-prompt-card">
        <div class="challenge-dims">随机挑战尺寸：<strong>${a} × ${b} × ${c}</strong></div>
        <p>请你先不用 3D 模型，试着用容斥公式或周期缩放心算一下：这个 <strong>${a} × ${b} × ${c}</strong> 的长方体，体对角线一共穿过多少个 1 × 1 × 1 的小正方体？</p>
        <div class="quiz-num-wrap">
          <input type="number" id="challenge-input" class="quiz-num-input" placeholder="输入你的计算结果" />
          <button type="button" id="challenge-submit" class="btn-study-primary">检验答案</button>
          <button type="button" id="challenge-new" class="btn-study-secondary">🎲 换一题</button>
        </div>
        <div id="challenge-feedback" class="quiz-feedback hidden"></div>
        <div class="quiz-card-actions">
          <button type="button" id="challenge-3d-btn" class="btn-demo-link">🧊 直接在 3D 实验室中构建 ${a}×${b}×${c} 并验证</button>
        </div>
      </div>
    `;

    document.getElementById('challenge-submit').addEventListener('click', () => {
      const val = parseInt(document.getElementById('challenge-input').value, 10);
      const fb = document.getElementById('challenge-feedback');
      if (Number.isNaN(val)) {
        showToast('请先输入一个整数答案', 'warn');
        return;
      }
      if (val === totalN) {
        fb.className = 'quiz-feedback fb-ok';
        fb.innerHTML = `<strong>算得又快又准！答案就是 ${totalN} 个！</strong><br>拆解：${a} + ${b} + ${c} - ${gcds.gab} - ${gcds.gbc} - ${gcds.gca} + ${gcds.gabc} = ${totalN}（俯视图只有 ${topN} 格，3D 换层多了 ${totalN - topN} 个）。`;
        soundEngine.playSuccess();
      } else {
        fb.className = 'quiz-feedback fb-err';
        fb.innerHTML = `<strong>${val} 不对哦！</strong>再检查一下：gcd(${a},${b})=${gcds.gab}，gcd(${b},${c})=${gcds.gbc}，gcd(${c},${a})=${gcds.gca}，gcd(${a},${b},${c})=${gcds.gabc}。或者点下方去 3D 里数一数！`;
        soundEngine.playError();
      }
    });

    document.getElementById('challenge-new').addEventListener('click', () => {
      soundEngine.playClick();
      randomChallenge = generateRandomChallenge();
      renderRandomChallenge();
    });

    document.getElementById('challenge-3d-btn').addEventListener('click', () => {
      jumpToDemo({ a, b, c, t: 0, view: '3d' });
    });
  }

  // 初始化 3D 实验室
  lab = new DiagonalLab3D(container, topCanvas, handleLabProgress);
  updateFormulaPanel();
  renderStudyPanel();

  // 顶部模式切换
  document.getElementById('mode-study-btn').addEventListener('click', () => {
    soundEngine.playClick();
    switchMode('study');
  });
  document.getElementById('mode-lab-btn').addEventListener('click', () => {
    soundEngine.playClick();
    switchMode('lab');
  });
  document.getElementById('btn-start-lab-from-problem').addEventListener('click', () => {
    soundEngine.playClick();
    switchMode('lab');
  });

  // 音效开关
  document.getElementById('btn-mute').addEventListener('click', (e) => {
    const muted = soundEngine.toggleMute();
    e.currentTarget.textContent = muted ? '🔇 静音' : '🔊 音效';
    showToast(muted ? '已关闭音效' : '已开启音效', 'info');
  });

  // Study 子标签切换
  document.querySelectorAll('.study-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playClick();
      currentStudyTab = btn.dataset.tab;
      document.querySelectorAll('.study-tab-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.study-tab-pane').forEach((pane) => {
        pane.classList.toggle('hidden', pane.id !== `pane-${currentStudyTab}`);
      });
    });
  });

  // 3D 预设按钮
  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playClick();
      const a = parseInt(btn.dataset.a, 10);
      const b = parseInt(btn.dataset.b, 10);
      const c = parseInt(btn.dataset.c, 10);
      document.querySelectorAll('.preset-btn').forEach((bEl) => bEl.classList.remove('active'));
      btn.classList.add('active');
      applyDimsToLab(a, b, c, true, 0, true, '3d');
    });
  });

  // 长宽高滑块
  ['a', 'b', 'c'].forEach((dim) => {
    document.getElementById(`slider-${dim}`).addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      const next = { a: lab.state.a, b: lab.state.b, c: lab.state.c, [dim]: val };
      applyDimsToLab(next.a, next.b, next.c, false);
    });
  });

  // 视角切换
  ['3d', 'top', 'front', 'side'].forEach((viewType) => {
    document.getElementById(`view-${viewType}`).addEventListener('click', () => {
      soundEngine.playClick();
      setActiveViewButton(viewType);
      lab.animateCameraTo(viewType);
    });
  });

  // 显示开关
  document.getElementById('toggle-grid').addEventListener('change', (e) => {
    lab.state.showUncrossedGrid = e.target.checked;
    if (lab.uncrossedGridObj) lab.uncrossedGridObj.visible = e.target.checked;
  });

  document.getElementById('toggle-layer-color').addEventListener('change', (e) => {
    lab.state.colorByLayer = e.target.checked;
    lab.updateCubeColors();
    lab.updateProgressVisuals();
  });

  document.getElementById('toggle-markers').addEventListener('change', (e) => {
    lab.state.showMarkers = e.target.checked;
    lab.updateProgressVisuals();
  });

  // 播放控制
  document.getElementById('btn-play').addEventListener('click', () => {
    soundEngine.playClick();
    if (!lab.state.isPlaying && lab.state.t >= 0.999) {
      lab.setProgress(0);
    }
    lab.setPlaying(!lab.state.isPlaying);
    lab.updateProgressVisuals();
  });

  document.getElementById('btn-reset').addEventListener('click', () => {
    soundEngine.playClick();
    lab.setPlaying(false);
    lab.setProgress(0);
  });

  document.getElementById('btn-prev').addEventListener('click', () => {
    soundEngine.playStep();
    lab.setPlaying(false);
    const { cubes } = lab.state.data;
    let targetT = 0;
    for (let i = cubes.length - 1; i >= 0; i--) {
      const mid = (cubes[i].tStart + cubes[i].tEnd) / 2;
      if (mid < lab.state.t - 0.005) {
        targetT = mid;
        break;
      }
    }
    lab.setProgress(targetT);
  });

  document.getElementById('btn-next').addEventListener('click', () => {
    soundEngine.playStep();
    lab.setPlaying(false);
    const { cubes } = lab.state.data;
    let targetT = 1;
    for (let i = 0; i < cubes.length; i++) {
      const mid = (cubes[i].tStart + cubes[i].tEnd) / 2;
      if (mid > lab.state.t + 0.005) {
        targetT = mid;
        break;
      }
    }
    lab.setProgress(targetT);
  });

  document.getElementById('progress-slider').addEventListener('input', (e) => {
    lab.setPlaying(false);
    lab.setProgress(parseInt(e.target.value, 10) / 1000);
  });

  const SPEEDS = [0.5, 1, 2];
  document.getElementById('btn-speed').addEventListener('click', (e) => {
    soundEngine.playClick();
    const nextIdx = (SPEEDS.indexOf(lab.state.speed) + 1) % SPEEDS.length;
    lab.state.speed = SPEEDS[nextIdx];
    e.currentTarget.textContent = `${lab.state.speed}x`;
  });

  // 移动端面板抽屉
  const leftPanel = document.getElementById('left-panel');
  const rightPanel = document.getElementById('right-panel');
  document.getElementById('toggle-left-btn').addEventListener('click', () => {
    leftPanel.classList.toggle('open');
    rightPanel.classList.remove('open');
  });
  document.getElementById('toggle-right-btn').addEventListener('click', () => {
    rightPanel.classList.toggle('open');
    leftPanel.classList.remove('open');
  });

  // 支持 URL 参数直达实验室模式 ?mode=lab
  const params = new URLSearchParams(window.location.search);
  const initMode = params.get('mode') === 'lab' ? 'lab' : 'study';
  switchMode(initMode);
}
