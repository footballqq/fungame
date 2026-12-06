/**
 * 电灯拉线开关实验室 · UI 控制器与动态讲解渲染
 */
(function () {
  'use strict';

  const Engine = window.BulbMathEngine;
  const Data = window.BulbLessonData;
  const audio = new window.BulbAudio();

  const THEME_STORAGE_KEY = 'electric_bulb_theme';

  const state = {
    theme: 'cream',           // 默认护眼米色，可一键切换 'dark' 黑色观灯模式
    factors: [2, 3, 5],
    pulled: [],               // 默认初始全亮（防剧透，鼓励自主探索）
    activePresetId: 'classic_235',
    filterCount: 'all',       // 'all' | '0' | '1' | ...
    pairMode: false,
    selectedPairK: null,
    periodBlock: 1,
    totalN: 2010,
    demoTimer: null,
    crtPair: [3, 5],
    crtSelectedCell: null,
    solvedQuizzes: new Set()
  };

  let toastTimer = null;

  function showToast(msg, isWarn = false) {
    const box = document.getElementById('toastBox');
    if (!box) return;
    box.textContent = msg;
    box.className = 'toast-box show' + (isWarn ? ' warn' : '');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      box.classList.remove('show');
    }, 2800);
  }

  function getFactorStyle(idx) {
    const base = Data.FACTOR_PALETTE[idx % Data.FACTOR_PALETTE.length];
    return {
      ...base,
      text: state.theme === 'dark' ? base.textDark : base.textLight
    };
  }

  function applyTheme(theme, persist = true) {
    state.theme = theme === 'dark' ? 'dark' : 'cream';
    if (state.theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    const btn = document.getElementById('btnThemeToggle');
    if (btn) {
      btn.textContent = state.theme === 'dark' ? '☀️ 米色护眼' : '🌙 深色观灯';
    }
    if (persist) {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, state.theme);
      } catch (_) {}
    }
  }

  function stopDemo() {
    if (state.demoTimer) {
      clearTimeout(state.demoTimer);
      state.demoTimer = null;
    }
  }

  /* ==================== 核心状态变更 ==================== */

  function applyFactors(rawList, options = {}) {
    stopDemo();
    const res = Engine.normalizeFactors(rawList);
    if (!res.valid) {
      showToast(res.error, true);
      audio.playWrong();
      return false;
    }

    state.factors = res.factors;
    state.pulled = options.initialPulled ? options.initialPulled.filter(f => res.factors.includes(f)) : [];
    state.filterCount = 'all';
    state.periodBlock = 1;
    state.activePresetId = options.presetId || null;

    // 默认自动将总灯数 N 调整为最小公倍数 LCM（除非预设明确指定如 2010）
    state.totalN = options.customN || res.period;

    // 检查互补配对是否依然可用
    const pairCheck = Engine.analyzeComplementaryPair(state.factors, state.pulled);
    if (!pairCheck.supported) {
      state.pairMode = false;
      state.selectedPairK = null;
    } else if (state.pairMode) {
      state.selectedPairK = 1;
    }

    // 同步输入框与滑块
    document.getElementById('inputFactors').value = state.factors.join(', ');
    document.getElementById('inputTotalN').value = state.totalN;

    // 如果当前组合至少有 2 个大于 1 的步长，自动同步 CRT 演示表中的前两个步长（若 <= 12）
    const crtCandidates = state.factors.filter(f => f > 1 && f <= 12);
    if (crtCandidates.length >= 2) {
      state.crtPair = [crtCandidates[0], crtCandidates[1]];
      state.crtSelectedCell = null;
    }

    renderAll(true);
    if (!options.silentToast) {
      showToast(`已切换为步长 [${state.factors.join(', ')}]，最小公倍数 LCM = ${res.period}，总灯数 N = ${state.totalN}`);
    }
    return true;
  }

  function toggleFactor(factor) {
    stopDemo();
    const idx = state.pulled.indexOf(factor);
    let nowActive = false;
    if (idx >= 0) {
      state.pulled.splice(idx, 1);
      nowActive = false;
    } else {
      state.pulled.push(factor);
      nowActive = true;
    }
    audio.playPull(nowActive);
    renderAll(true, factor);
  }

  function pullAllFactors() {
    stopDemo();
    state.pulled = [...state.factors];
    state.filterCount = 'all';
    audio.playPull(true);
    renderAll(true);
  }

  function resetAllBulbs() {
    stopDemo();
    state.pulled = [];
    state.filterCount = 'all';
    audio.playReset();
    renderAll(true);
  }

  function runAutoDemo() {
    stopDemo();
    state.filterCount = 'all';
    state.pulled = [];
    audio.playReset();
    renderAll(true);

    const steps = [...state.factors];
    let stepIdx = 0;

    function nextStep() {
      if (stepIdx >= steps.length) {
        state.demoTimer = null;
        showToast('逐步演示完成！可以开启互补配对或查看下方统计与原理解析。');
        return;
      }
      const f = steps[stepIdx++];
      state.pulled.push(f);
      audio.playPull(true);
      renderAll(true, f);
      state.demoTimer = setTimeout(nextStep, 950);
    }

    state.demoTimer = setTimeout(nextStep, 550);
  }

  function setCustomN(val) {
    const period = Engine.lcmArray(state.factors);
    const num = Math.max(1, Math.min(1000000, parseInt(val, 10) || period));
    state.totalN = num;
    document.getElementById('inputTotalN').value = num;

    const maxBlock = Math.max(1, Math.ceil(num / period));
    if (state.periodBlock > maxBlock) {
      state.periodBlock = maxBlock;
    }
    renderAll();
  }

  function togglePairMode() {
    const periodRes = Engine.analyzePeriod(state.factors, state.pulled);
    if (!periodRes.pairInfo.supported) {
      state.pairMode = false;
      state.selectedPairK = null;
      showToast(periodRes.pairInfo.reason, true);
      audio.playWrong();
      renderPairBanner(periodRes);
      return;
    }
    state.pairMode = !state.pairMode;
    state.selectedPairK = state.pairMode ? 1 : null;
    audio.playPair();
    renderAll();
  }

  /* ==================== 渲染函数 ==================== */

  function renderPresets() {
    const wrap = document.getElementById('presetList');
    wrap.innerHTML = Data.PRESET_SCENARIOS.map(p => {
      const isActive = state.activePresetId === p.id;
      return `
        <button type="button" class="preset-btn ${isActive ? 'active' : ''}" data-preset-id="${p.id}" title="${p.desc}">
          <span>${p.name}</span>
          <span class="preset-tag">${p.badge}</span>
        </button>
      `;
    }).join('');

    wrap.querySelectorAll('.preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const preset = Data.PRESET_SCENARIOS.find(item => item.id === btn.dataset.presetId);
        if (!preset) return;
        applyFactors(preset.factors, {
          presetId: preset.id,
          customN: preset.defaultN
        });
      });
    });
  }

  function renderHeaderAndProblem(periodRes) {
    const L = periodRes.period;
    document.getElementById('headerLcmChip').innerHTML = `周期 LCM = <strong>${L}</strong>`;
    document.getElementById('headerTotalNChip').innerHTML = `总灯数 N = <strong>${state.totalN}</strong>`;

    const factorText = state.factors.join('、');
    const isClassic = state.factors.join(',') === '2,3,5' && state.totalN === 2010;
    const problemEl = document.getElementById('dynamicProblemText');
    problemEl.innerHTML = `
      有 <strong class="hl-sky">${state.totalN}</strong> 盏初始<strong class="hl-amber">全亮</strong>的电灯，编号为 1, 2, …, ${state.totalN}。
      现在依次把编号为 <strong class="hl-amber">${factorText}</strong> 的倍数的电灯拉线各拉一下（每拉一下，亮变灭、灭变亮）。
      <strong>请问：全部拉完后，还有多少盏灯是亮着的？</strong>
      ${isClassic ? '<span style="color:var(--ink-muted);font-size:12.5px">（2010 盏灯经典奥数真题）</span>' : `<span style="color:var(--ink-muted);font-size:12.5px">（当前单周期最小公倍数 LCM = ${L}）</span>`}
    `;

    const coprime = Engine.analyzeCoprimality(state.factors);
    const noteEl = document.getElementById('configStatusNote');
    if (coprime.isPairwiseCoprime) {
      noteEl.innerHTML = `当前步长 <strong>[${state.factors.join(', ')}]</strong> 两两互质，最小公倍数 <strong class="hl-amber">LCM = ${L}</strong>。${coprime.hasTwo ? '因包含 2 且与其他数互质，全部拉完后必定一半亮、一半灭！' : '不含 2，全部拉完后亮灭数量不相等，快拉拉看！'}`;
    } else {
      const pairStr = coprime.conflictPairs.map(p => `gcd(${p.a}, ${p.b}) = ${p.gcd}`).join('，');
      noteEl.innerHTML = `当前步长 <strong>[${state.factors.join(', ')}]</strong> <strong class="hl-rose">不两两互质</strong>（${pairStr}），最小公倍数自动设为 <strong class="hl-amber">LCM = ${L}</strong>，独立期望公式不适用！`;
    }
  }

  function renderSwitchButtons() {
    const wrap = document.getElementById('factorButtonsWrap');
    wrap.innerHTML = state.factors.map((f, idx) => {
      const style = getFactorStyle(idx);
      const isPulled = state.pulled.includes(f);
      const activeCss = isPulled
        ? `background:${style.bg};border-color:${style.border};color:${style.text};box-shadow:0 0 14px ${style.bg};`
        : '';
      return `
        <button type="button" class="factor-switch-btn" data-factor="${f}" style="${activeCss}">
          <span class="switch-dot" style="background:${style.dot}"></span>
          <span>拉 ${f} 的倍数</span>
          <span class="switch-state">${isPulled ? '已拉' : '未拉'}</span>
        </button>
      `;
    }).join('');

    wrap.querySelectorAll('.factor-switch-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        toggleFactor(parseInt(btn.dataset.factor, 10));
      });
    });
  }

  function renderFilterBar(periodRes) {
    const bar = document.getElementById('filterBar');
    const maxC = state.factors.length;
    let html = '<span class="filter-label">高亮筛选：</span>';
    html += `<button type="button" class="filter-pill ${state.filterCount === 'all' ? 'active' : ''}" data-filter="all">全部 (${periodRes.period})</button>`;

    for (let c = 0; c <= maxC; c++) {
      const cnt = periodRes.countBuckets[c] || 0;
      const stateWord = c % 2 === 0 ? '亮' : '灭';
      html += `
        <button type="button" class="filter-pill ${state.filterCount === String(c) ? 'active' : ''}" data-filter="${c}">
          拉 ${c} 次·${stateWord} (${cnt})
        </button>
      `;
    }
    bar.innerHTML = html;

    bar.querySelectorAll('.filter-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        state.filterCount = btn.dataset.filter;
        renderAll();
      });
    });

    const pairBtn = document.getElementById('btnPairMode');
    if (periodRes.pairInfo.supported) {
      pairBtn.textContent = `⇄ k 与 k+${periodRes.pairInfo.offset} 互补配对`;
      pairBtn.className = 'btn btn-sm ' + (state.pairMode ? 'btn-sky' : '');
    } else {
      pairBtn.textContent = '⇄ 当前组合无半周期互补配对';
      pairBtn.className = 'btn btn-sm btn-ghost';
    }
  }

  function renderPairBanner(periodRes) {
    const banner = document.getElementById('pairInfoBanner');
    if (!periodRes.pairInfo.supported) {
      if (state.pairMode) {
        banner.classList.remove('hidden');
        banner.innerHTML = `ℹ️ ${periodRes.pairInfo.reason}`;
      } else {
        banner.classList.add('hidden');
      }
      return;
    }

    if (!state.pairMode) {
      banner.classList.add('hidden');
      return;
    }

    banner.classList.remove('hidden');
    const d = periodRes.pairInfo.offset;
    const k = state.selectedPairK || 1;
    const k2 = k + d;
    const offset = (state.periodBlock - 1) * periodRes.period;
    const b1 = periodRes.bulbs[k - 1];
    const b2 = periodRes.bulbs[k2 - 1];
    const s1 = b1.isOn ? '<strong class="hl-amber">亮</strong>' : '<strong style="color:var(--ink-muted)">灭</strong>';
    const s2 = b2.isOn ? '<strong class="hl-amber">亮</strong>' : '<strong style="color:var(--ink-muted)">灭</strong>';

    banner.innerHTML = `
      💡 <strong>互补配对视角（相差 ${d}）：</strong>
      点击或悬停任意灯泡可切换配对。当前高亮：第 <strong class="hl-sky">${offset + k}</strong> 盏（拉 ${b1.count} 次 · ${s1}）与 第 <strong class="hl-sky">${offset + k2}</strong> 盏（拉 ${b2.count} 次 · ${s2}）。
      ${periodRes.pairInfo.reason}
    `;
  }

  function renderBulbGrid(periodRes, scaleRes, animatePull = false, triggerFactor = null) {
    const grid = document.getElementById('bulbGrid');
    const L = periodRes.period;
    const offset = (state.periodBlock - 1) * L;
    const isLastIncomplete = scaleRes.r > 0 && state.periodBlock === scaleRes.maxBlock;

    // 灯数 > 45 时切换紧凑网格
    grid.classList.toggle('compact', L > 45);

    // 余数截断提示条
    const remBanner = document.getElementById('remainderBanner');
    if (scaleRes.r > 0) {
      remBanner.classList.remove('hidden');
      if (isLastIncomplete) {
        remBanner.innerHTML = `⚠️ 当前正在查看最后一个不完整周期（总灯数 N = ${scaleRes.totalN}，余数 r = ${scaleRes.r}）：前 <strong>${scaleRes.r}</strong> 盏计入总数，虚线暗框内编号大于 ${scaleRes.totalN} 的灯不存在。`;
      } else {
        remBanner.innerHTML = `ℹ️ 当前总灯数 N = ${scaleRes.totalN} 存在余数 <strong>r = ${scaleRes.r}</strong>，可将下方周期滑块拖到第 ${scaleRes.maxBlock} 组查看余数截断边界。`;
      }
    } else {
      remBanner.classList.add('hidden');
    }

    const factorColorMap = {};
    state.factors.forEach((f, idx) => {
      factorColorMap[f] = getFactorStyle(idx);
    });

    const d = periodRes.pairInfo.offset;

    const html = periodRes.bulbs.map(b => {
      const actualNum = offset + b.pos;
      const exceedsN = actualNum > scaleRes.totalN;

      let isDimmed = false;
      if (state.filterCount !== 'all' && String(b.count) !== state.filterCount) {
        isDimmed = true;
      }

      let isPairActive = false;
      if (state.pairMode && periodRes.pairInfo.supported && state.selectedPairK !== null) {
        if (b.pos === state.selectedPairK || b.pos === state.selectedPairK + d) {
          isPairActive = true;
        } else {
          isDimmed = true;
        }
      }

      const shouldPop = animatePull && (triggerFactor === null || b.pos % triggerFactor === 0);

      const badgesHtml = b.hitFactors.length > 0
        ? b.hitFactors.map(f => {
            const st = factorColorMap[f];
            return `<span class="factor-badge" style="background:${st.bg};color:${st.text};border-color:${st.border}">×${f}</span>`;
          }).join('')
        : '<span class="badge-none">无拉动</span>';

      let cls = 'bulb-card ';
      cls += b.isOn ? 'bulb-card-on ' : 'bulb-card-off ';
      if (isDimmed) cls += 'bulb-dimmed ';
      if (isPairActive) cls += 'bulb-pair-active ';
      if (shouldPop) cls += 'animate-pull ';
      if (exceedsN) cls += 'bulb-remainder-excluded ';
      if (state.pairMode && periodRes.pairInfo.supported) cls += 'clickable ';

      return `
        <div class="${cls}" data-pos="${b.pos}">
          <div class="bulb-top">
            <span class="bulb-num">${actualNum}</span>
            <span class="bulb-cnt">${b.count}次</span>
          </div>
          <svg class="bulb-svg ${b.isOn ? 'bulb-svg-on' : 'bulb-svg-off'}" viewBox="0 0 24 24" fill="${b.isOn ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${b.isOn ? '1' : '1.8'}" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 2a7 7 0 0 0-4.95 11.95c.65.65 1.15 1.48 1.35 2.41L8.5 17h7l.1-.64c.2-.93.7-1.76 1.35-2.41A7 7 0 0 0 12 2z"/>
            <path stroke-linecap="round" stroke-linejoin="round" d="M9.5 19.5h5M10.5 22h3"/>
          </svg>
          <div class="bulb-badges">${badgesHtml}</div>
        </div>
      `;
    }).join('');

    grid.innerHTML = html;

    if (state.pairMode && periodRes.pairInfo.supported) {
      grid.querySelectorAll('.bulb-card').forEach(card => {
        const pos = parseInt(card.dataset.pos, 10);
        const selectPair = () => {
          const baseK = pos <= d ? pos : pos - d;
          if (state.selectedPairK !== baseK) {
            state.selectedPairK = baseK;
            renderBulbGrid(periodRes, scaleRes, false);
            renderPairBanner(periodRes);
          }
        };
        card.addEventListener('click', selectPair);
        card.addEventListener('mouseenter', selectPair);
      });
    }
  }

  function renderStatsAndScaling(periodRes, scaleRes) {
    const L = periodRes.period;
    const p = state.periodBlock;
    const startNum = (p - 1) * L + 1;
    const endNum = p * L;

    document.getElementById('currentBlockBadge').textContent = `第 ${p} 组 (${startNum} ~ ${endNum})`;
    document.getElementById('sliderLabel').textContent = `第 ${p} 组（编号 ${startNum} ~ ${endNum}）`;

    const slider = document.getElementById('periodSlider');
    slider.min = 1;
    slider.max = scaleRes.maxBlock;
    slider.value = p;
    slider.disabled = scaleRes.maxBlock <= 1;

    document.getElementById('sliderMinLabel').textContent = `第 1 组 (1~${L})`;
    const midBlock = Math.max(1, Math.ceil(scaleRes.maxBlock / 2));
    document.getElementById('sliderMidLabel').textContent = scaleRes.maxBlock > 2 ? `第 ${midBlock} 组` : '';
    document.getElementById('sliderMaxLabel').textContent = `第 ${scaleRes.maxBlock} 组 (${(scaleRes.maxBlock - 1) * L + 1}~${scaleRes.maxBlock * L})`;

    // 快捷 N 按钮（始终包含 LCM 本身、10×LCM+5 测余数，以及在 L=30 时包含 2010 与 2015）
    const quickBtns = [{ label: `LCM=${L}`, val: L }];
    if (L === 30) {
      quickBtns.push({ label: '2010', val: 2010 }, { label: '2015', val: 2015 });
    } else {
      quickBtns.push({ label: `${L * 5}`, val: L * 5 }, { label: `${L * 5 + Math.min(5, Math.max(1, L - 1))}`, val: L * 5 + Math.min(5, Math.max(1, L - 1)) });
    }
    const quickWrap = document.getElementById('quickNButtons');
    quickWrap.innerHTML = quickBtns.map(b =>
      `<button type="button" class="btn btn-sm" data-quick-n="${b.val}">${b.label}</button>`
    ).join('');
    quickWrap.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => setCustomN(btn.dataset.quickN));
    });

    document.getElementById('calcQ').textContent = scaleRes.q;
    document.getElementById('calcR').textContent = scaleRes.r;
    document.getElementById('calcROn').textContent = scaleRes.remainderOn;

    const formulaBox = document.getElementById('calcFormulaBox');
    if (scaleRes.r === 0) {
      formulaBox.innerHTML = `
        <strong>整周期缩放：</strong>${scaleRes.totalN} = ${L} × <strong class="hl-sky">${scaleRes.q}</strong>（无余数）<br>
        当前总亮灯数 = 单周期亮灯 <strong class="hl-amber">${periodRes.onCount}</strong> × ${scaleRes.q} = <strong class="hl-amber" style="font-size:15px">${scaleRes.totalOn} 盏</strong>
      `;
    } else {
      formulaBox.innerHTML = `
        <strong>带余数缩放：</strong>${scaleRes.totalN} = ${L} × <strong class="hl-sky">${scaleRes.q}</strong> + <strong class="hl-amber">${scaleRes.r}</strong><br>
        当前总亮灯数 = ${periodRes.onCount} × ${scaleRes.q} + 前 ${scaleRes.r} 盏中亮灯(${scaleRes.remainderOn}) = <strong class="hl-amber" style="font-size:15px">${scaleRes.totalOn} 盏</strong>
      `;
    }

    // 右侧统计面板
    document.getElementById('statPeriodOnLabel').textContent = `单周期亮灯 (${L}盏中)`;
    document.getElementById('statPeriodOffLabel').textContent = `单周期灭灯 (${L}盏中)`;
    document.getElementById('statPeriodOn').textContent = periodRes.onCount;
    document.getElementById('statPeriodOff').textContent = periodRes.offCount;
    document.getElementById('statNLabel').textContent = scaleRes.totalN;
    document.getElementById('statTotalOn').textContent = scaleRes.totalOn;

    const onPct = ((scaleRes.totalOn / scaleRes.totalN) * 100).toFixed(1);
    document.getElementById('statRatioNote').textContent =
      `亮灯占比 ${onPct}%（亮 ${scaleRes.totalOn} 盏 / 灭 ${scaleRes.totalOff} 盏）`;

    // 拉动次数柱状条
    const barsWrap = document.getElementById('distBarsWrap');
    let barsHtml = '';
    for (let c = 0; c <= state.factors.length; c++) {
      const cnt = periodRes.countBuckets[c] || 0;
      const pct = ((cnt / L) * 100).toFixed(1);
      const isOn = c % 2 === 0;
      barsHtml += `
        <div class="dist-row">
          <span class="dist-label">拉 ${c} 次 (${isOn ? '亮' : '灭'})</span>
          <div class="dist-track">
            <div class="dist-fill ${isOn ? 'on' : 'off'}" style="width:${pct}%"></div>
          </div>
          <span class="dist-val">${cnt} 盏</span>
        </div>
      `;
    }
    barsWrap.innerHTML = barsHtml;
  }

  function renderLiveExpectationLesson() {
    const exp = Engine.computeExpectationAnalysis(state.factors, state.pulled);
    const summaryEl = document.getElementById('liveExpectationSummary');
    const tbody = document.getElementById('liveEvoTableBody');

    const seqText = exp.evaluatedFactors.join(', ');
    const prefixNote = exp.isPreviewAll
      ? `（当前尚未手动拉动开关，下表预览全部拉完 [${seqText}] 的完整演变）`
      : `（按当前已拉开关 [${seqText}] 实时计算）`;

    if (exp.formulaApplicable) {
      const termFormula = exp.multiplierTerms.map(t => `(${t.p} − 2)`).join(' × ');
      summaryEl.innerHTML = `
        <strong>单周期 N = ${exp.period}</strong> ${prefixNote}<br>
        ✅ 当前开关两两互质，满足中国剩余定理独立性！代入亮灭差公式：
        <strong class="hl-amber">L − D = ${termFormula}${exp.period !== exp.evaluatedFactors.reduce((a, b) => a * b, 1) ? ` × (${exp.period} ÷ ${exp.evaluatedFactors.reduce((a, b) => a * b, 1)})` : ''} = ${exp.formulaDiff}</strong>，
        与实际模拟结果（亮 ${exp.actualOn} − 灭 ${exp.actualOff} = <strong>${exp.actualDiff}</strong>）完全一致！
      `;
    } else {
      const conflicts = exp.coprimeInfo.conflictPairs.length > 0
        ? exp.coprimeInfo.conflictPairs
        : exp.configCoprimeInfo.conflictPairs;
      const conflictStr = conflicts.map(c => `${c.a} 与 ${c.b} 有公因数 ${c.gcd}`).join('；');
      summaryEl.innerHTML = `
        <strong>单周期 N = ${exp.period}</strong> ${prefixNote}<br>
        ⚠️ 当前开关<strong class="hl-rose">不两两互质</strong>（${conflictStr}），各次拉线不再相互独立，因此不能直接用连乘公式 ∏(p<sub>i</sub> − 2)，但下表给出了精确的逐步亮灭实测：最终亮 <strong class="hl-amber">${exp.actualOn}</strong> 盏、灭 <strong>${exp.actualOff}</strong> 盏（差值 ${exp.actualDiff}）。
      `;
    }

    tbody.innerHTML = exp.steps.map(s => {
      const netStr = s.stepIndex === 0
        ? '—'
        : (s.netChange > 0 ? `<span class="hl-emerald">+${s.netChange}</span>` : (s.netChange < 0 ? `<span class="hl-rose">${s.netChange}</span>` : '0'));
      return `
        <tr>
          <td>第 ${s.stepIndex} 步</td>
          <td><strong>${s.label}</strong></td>
          <td>${s.stepIndex === 0 ? '—' : s.pulledCount + ' 盏'}</td>
          <td>${s.stepIndex === 0 ? '—' : s.turnedOff + ' 盏'}</td>
          <td>${s.stepIndex === 0 ? '—' : s.turnedOn + ' 盏'}</td>
          <td>${netStr}</td>
          <td><strong class="hl-amber">${s.onCount}</strong> : ${s.offCount}</td>
        </tr>
      `;
    }).join('');
  }

  function renderInclusionExclusion() {
    const ie = Engine.computeInclusionExclusion(state.factors, state.pulled);
    const vennTitle = document.getElementById('vennTitle');
    const vennWrap = document.getElementById('vennSvgWrap');
    const vennLegend = document.getElementById('vennLegend');
    const summaryEl = document.getElementById('ieFormulaSummary');
    const bucketWrap = document.getElementById('ieBucketList');
    if (!vennWrap || !summaryEl) return;

    const seqText = ie.evaluatedFactors.join(', ');
    const modeNote = ie.isPreviewAll ? '（预览全部拉完）' : '（当前已拉开关）';
    vennTitle.textContent = `⭕ 韦恩图 · 周期 ${ie.period} 盏 · 步长 [${seqText}] ${modeNote}`;

    // 1. 渲染韦恩图 SVG（支持 2 圈与 3 圈，自适应米色/黑色双主题）
    const isDark = state.theme === 'dark';
    const vBg = isDark ? 'rgba(15,23,42,0.75)' : '#fffdf8';
    const vStroke = isDark ? 'rgba(148,163,184,0.28)' : 'rgba(120,113,108,0.34)';
    const vOnMain = isDark ? '#fbbf24' : '#b45309';
    const vOnSub = isDark ? '#fde68a' : '#92400e';
    const vOffMain = isDark ? '#cbd5e1' : '#334155';
    const vOffSub = isDark ? '#94a3b8' : '#64748b';
    const vCenterMain = isDark ? '#f8fafc' : '#1c1917';
    const vCenterSub = isDark ? '#fda4af' : '#be123c';

    if (ie.venn && ie.venn.k === 3) {
      const [f0, f1, f2] = ie.venn.factors;
      const r = ie.venn.regions;
      const c0 = getFactorStyle(state.factors.indexOf(f0));
      const c1 = getFactorStyle(state.factors.indexOf(f1));
      const c2 = getFactorStyle(state.factors.indexOf(f2));

      vennWrap.innerHTML = `
        <svg class="venn-svg" viewBox="0 0 360 300" role="img" aria-label="三集合容斥原理韦恩图">
          <rect x="6" y="6" width="348" height="288" rx="14" fill="${vBg}" stroke="${vStroke}" stroke-dasharray="5 4"/>
          <text x="18" y="26" fill="${vOnSub}" font-size="11.5" font-weight="700">圈外(拉0次·亮)：${r[0].length} 盏</text>

          <circle cx="145" cy="126" r="76" fill="${c0.bg}" stroke="${c0.border}" stroke-width="2"/>
          <circle cx="215" cy="126" r="76" fill="${c1.bg}" stroke="${c1.border}" stroke-width="2"/>
          <circle cx="180" cy="190" r="76" fill="${c2.bg}" stroke="${c2.border}" stroke-width="2"/>

          <text x="92" y="62" fill="${c0.text}" font-size="12" font-weight="800">×${f0} 倍数</text>
          <text x="225" y="62" fill="${c1.text}" font-size="12" font-weight="800">×${f1} 倍数</text>
          <text x="155" y="282" fill="${c2.text}" font-size="12" font-weight="800">×${f2} 倍数</text>

          <!-- 拉 1 次（灭） -->
          <text x="112" y="116" text-anchor="middle" fill="${vOffMain}" font-size="14" font-weight="800">${r[1].length}</text>
          <text x="112" y="130" text-anchor="middle" fill="${vOffSub}" font-size="9.5">只拉×${f0}</text>

          <text x="248" y="116" text-anchor="middle" fill="${vOffMain}" font-size="14" font-weight="800">${r[2].length}</text>
          <text x="248" y="130" text-anchor="middle" fill="${vOffSub}" font-size="9.5">只拉×${f1}</text>

          <text x="180" y="232" text-anchor="middle" fill="${vOffMain}" font-size="14" font-weight="800">${r[4].length}</text>
          <text x="180" y="246" text-anchor="middle" fill="${vOffSub}" font-size="9.5">只拉×${f2}</text>

          <!-- 拉 2 次（亮，暖金色高亮） -->
          <text x="180" y="106" text-anchor="middle" fill="${vOnMain}" font-size="15" font-weight="800">${r[3].length}</text>
          <text x="180" y="119" text-anchor="middle" fill="${vOnSub}" font-size="9.5">拉2次·亮</text>

          <text x="140" y="176" text-anchor="middle" fill="${vOnMain}" font-size="15" font-weight="800">${r[5].length}</text>
          <text x="140" y="189" text-anchor="middle" fill="${vOnSub}" font-size="9.5">拉2次·亮</text>

          <text x="220" y="176" text-anchor="middle" fill="${vOnMain}" font-size="15" font-weight="800">${r[6].length}</text>
          <text x="220" y="189" text-anchor="middle" fill="${vOnSub}" font-size="9.5">拉2次·亮</text>

          <!-- 拉 3 次（灭） -->
          <text x="180" y="152" text-anchor="middle" fill="${vCenterMain}" font-size="15" font-weight="800">${r[7].length}</text>
          <text x="180" y="164" text-anchor="middle" fill="${vCenterSub}" font-size="9">3次·灭</text>
        </svg>
      `;
      vennLegend.innerHTML = '<span>🟡 琥珀色数字 = 偶数次拉动（亮）</span><span>⚪ 深灰数字 = 奇数次拉动（灭）</span>';
    } else if (ie.venn && ie.venn.k === 2) {
      const [f0, f1] = ie.venn.factors;
      const r = ie.venn.regions;
      const c0 = getFactorStyle(state.factors.indexOf(f0));
      const c1 = getFactorStyle(state.factors.indexOf(f1));

      vennWrap.innerHTML = `
        <svg class="venn-svg" viewBox="0 0 360 220" role="img" aria-label="双集合容斥原理韦恩图">
          <rect x="6" y="6" width="348" height="208" rx="14" fill="${vBg}" stroke="${vStroke}" stroke-dasharray="5 4"/>
          <text x="18" y="26" fill="${vOnSub}" font-size="11.5" font-weight="700">圈外(拉0次·亮)：${r[0].length} 盏</text>

          <circle cx="138" cy="118" r="72" fill="${c0.bg}" stroke="${c0.border}" stroke-width="2"/>
          <circle cx="222" cy="118" r="72" fill="${c1.bg}" stroke="${c1.border}" stroke-width="2"/>

          <text x="84" y="56" fill="${c0.text}" font-size="12" font-weight="800">×${f0} 倍数</text>
          <text x="230" y="56" fill="${c1.text}" font-size="12" font-weight="800">×${f1} 倍数</text>

          <text x="108" y="116" text-anchor="middle" fill="${vOffMain}" font-size="16" font-weight="800">${r[1].length}</text>
          <text x="108" y="132" text-anchor="middle" fill="${vOffSub}" font-size="10">只拉×${f0}·灭</text>

          <text x="252" y="116" text-anchor="middle" fill="${vOffMain}" font-size="16" font-weight="800">${r[2].length}</text>
          <text x="252" y="132" text-anchor="middle" fill="${vOffSub}" font-size="10">只拉×${f1}·灭</text>

          <text x="180" y="116" text-anchor="middle" fill="${vOnMain}" font-size="16" font-weight="800">${r[3].length}</text>
          <text x="180" y="132" text-anchor="middle" fill="${vOnSub}" font-size="10">拉2次·亮</text>
        </svg>
      `;
      vennLegend.innerHTML = '<span>🟡 琥珀色数字 = 偶数次拉动（亮）</span><span>⚪ 深灰数字 = 奇数次拉动（灭）</span>';
    } else {
      vennWrap.innerHTML = `<div class="inset-box" style="margin:8px 0;font-size:12.5px;color:var(--ink-muted)">当前有 ${ie.evaluatedFactors.length} 个有效开关，韦恩图最适合 2 个或 3 个开关时直观展示；右侧已为你自动算出完整的奇偶容斥公式与分层灯数！</div>`;
      vennLegend.innerHTML = '';
    }

    // 2. 渲染实时奇偶容斥算式
    const termLines = ie.levels.map(lv => {
      const sign = lv.parityCoeff > 0 ? `+ ${lv.parityCoeff}` : `− ${Math.abs(lv.parityCoeff)}`;
      const detail = lv.subsets.map(s => `|${s.factors.map(x => '×' + x).join('∩')}|=${s.count}`).join('，');
      return `<div><strong>${lv.size} 重交集</strong>（系数 ${sign}）：${detail} → 合计 <strong>${lv.sumCount}</strong></div>`;
    }).join('');

    const formulaExpr = [
      String(ie.period),
      ...ie.levels.map(lv => {
        const op = lv.parityCoeff > 0 ? '+' : '−';
        const absC = Math.abs(lv.parityCoeff);
        return absC === 1 ? `${op} ${lv.sumCount}` : `${op} ${absC}×${lv.sumCount}`;
      })
    ].join(' ');

    summaryEl.innerHTML = `
      ${termLines}
      <div class="callout-box emerald" style="margin-top:10px;padding:9px 12px">
        <strong>奇偶容斥一步算出亮灯数（不管互不互质都精确！）：</strong><br>
        亮灯 = ${formulaExpr} = <strong class="hl-amber" style="font-size:15px">${ie.parityFormulaOn} 盏</strong>
      </div>
    `;

    // 3. 渲染剥洋葱精确分层列表
    bucketWrap.innerHTML = ie.exactBuckets.map(b => {
      const sample = b.bulbs.length === 0
        ? '无'
        : (b.bulbs.length <= 10 ? b.bulbs.join(', ') : b.bulbs.slice(0, 10).join(', ') + ` … 等共 ${b.bulbs.length} 盏`);
      return `
        <div class="ie-bucket-item ${b.isOn ? 'is-on' : 'is-off'}">
          <strong>拉 ${b.count} 次（${b.isOn ? '亮' : '灭'}）：${b.bulbs.length} 盏</strong>
          <div style="color:var(--ink-muted);margin-top:2px">示例编号：${sample}</div>
        </div>
      `;
    }).join('');
  }

  function renderCrtInspector(crt, ra, rb) {
    const inspector = document.getElementById('crtInspector');
    if (!inspector) return;
    const cell = crt.grid[ra][rb];

    if (cell.numbers.length > 0) {
      const n = cell.numbers[0];
      const qa = Math.floor(n / crt.a);
      const qb = Math.floor(n / crt.b);
      const multA = ra === 0 ? `<strong class="hl-amber">是 ${crt.a} 的倍数（会被 ×${crt.a} 拉到）</strong>` : `不是 ${crt.a} 的倍数`;
      const multB = rb === 0 ? `<strong class="hl-amber">是 ${crt.b} 的倍数（会被 ×${crt.b} 拉到）</strong>` : `不是 ${crt.b} 的倍数`;
      inspector.innerHTML = `
        ✅ <strong>已选中身份证 (÷${crt.a} 余 ${ra}，÷${crt.b} 余 ${rb}) → 唯一对应数字：<span class="hl-amber" style="font-size:15px">${n}</span></strong><br>
        除法验算：<strong>${n} = ${crt.a} × ${qa} + ${ra}</strong>（${multA}），同时 <strong>${n} = ${crt.b} × ${qb} + ${rb}</strong>（${multB}）。
      `;
    } else {
      const g = crt.gcd;
      const raModG = ra % g;
      const rbModG = rb % g;
      let bulbHint = '';
      if (rb === 0) {
        bulbHint = `<br>💡 <strong>对拉灯的意义：</strong>第 0 列代表所有 ×${crt.b} 的倍数，这里为空说明拉 ×${crt.b} 时<strong>一盏都抓不到“÷${crt.a} 余 ${ra}”这一行的灯</strong>（开关偏心了，不再独立，因此不能用概率连乘公式！）。`;
      } else if (ra === 0) {
        bulbHint = `<br>💡 <strong>对拉灯的意义：</strong>第 0 行代表所有 ×${crt.a} 的倍数，这里为空说明 ×${crt.a} 的倍数里<strong>根本不存在“÷${crt.b} 余 ${rb}”的灯</strong>（两者余数互相绑定，不再独立，因此不能用概率连乘公式！）。`;
      } else {
        bulbHint = `<br>💡 <strong>对拉灯的意义：</strong>表格出现空格说明 ×${crt.a} 与 ×${crt.b} 不相互独立，无法套用概率连乘公式，需改用容斥原理计算。`;
      }
      inspector.innerHTML = `
        ❌ <strong>已选中空格 (÷${crt.a} 余 ${ra}，÷${crt.b} 余 ${rb}) → 为什么这里永远不可能有数字？</strong><br>
        因为 <strong>${crt.a} 和 ${crt.b} 不互质</strong>，它们有共同的因数 <strong>gcd = ${g}</strong>！<br>
        • 如果一个数除以 ${crt.a} 余 ${ra}，那么它除以 ${g} 必然余 <strong class="hl-rose">${raModG}</strong>；<br>
        • 但如果它除以 ${crt.b} 余 ${rb}，它除以 ${g} 却必须余 <strong class="hl-sky">${rbModG}</strong>！<br>
        同一个数除以 ${g} <strong>不可能既余 ${raModG} 又余 ${rbModG}</strong>，所以这是一张“自相矛盾的身份证”，永远是空的！${bulbHint}
      `;
    }
  }

  function renderCrtDemo() {
    const [a, b] = state.crtPair;
    const crt = Engine.buildCrtGrid(a, b);
    const summary = document.getElementById('crtSummaryText');
    const wrap = document.getElementById('crtTableWrap');

    // 更新 CRT 快捷按钮高亮态
    document.querySelectorAll('.crt-pair-btn').forEach(btn => {
      const ba = parseInt(btn.dataset.a, 10);
      const bb = parseInt(btn.dataset.b, 10);
      btn.classList.toggle('btn-sky', ba === a && bb === b);
    });

    if (crt.isCoprime) {
      summary.innerHTML = `
        ✅ <strong>${crt.a} 与 ${crt.b} 互质</strong>（最大公约数 gcd = 1，最小公倍数 LCM = ${crt.lcm}）：
        1~${crt.lcm} 的 ${crt.lcm} 个数把 ${crt.a} × ${crt.b} = <strong>${crt.totalCells}</strong> 个身份证坑位<strong>100% 填满</strong>，每格恰好 1 个数！任意点一格看验算。
      `;
    } else {
      summary.innerHTML = `
        ⚠️ <strong>${crt.a} 与 ${crt.b} 不互质</strong>（最大公约数 gcd = ${crt.gcd}，最小公倍数 LCM = ${crt.lcm}）：
        共 ${crt.totalCells} 个格子，1~${crt.lcm} 只填了 <strong>${crt.filledCells}</strong> 格，多达 <strong class="hl-rose">${crt.emptyCells} 个格子永远为空</strong>！点击任意灰色“空”格查看矛盾原因。
      `;
    }

    // 确定默认高亮格：互质时选 (2, 3) 或 (1, 1)；非互质时选第一个空格直观展示矛盾
    if (
      !state.crtSelectedCell ||
      state.crtSelectedCell.ra >= crt.a ||
      state.crtSelectedCell.rb >= crt.b
    ) {
      let defRa = Math.min(2, crt.a - 1);
      let defRb = Math.min(3, crt.b - 1);
      if (!crt.isCoprime) {
        outer: for (let ra = 0; ra < crt.a; ra++) {
          for (let rb = 0; rb < crt.b; rb++) {
            if (crt.grid[ra][rb].numbers.length === 0) {
              defRa = ra;
              defRb = rb;
              break outer;
            }
          }
        }
      }
      state.crtSelectedCell = { ra: defRa, rb: defRb };
    }

    let tableHtml = `<table class="crt-table"><thead><tr><th>mod ${crt.a} \\ mod ${crt.b}</th>`;
    for (let rb = 0; rb < crt.b; rb++) {
      tableHtml += `<th>÷${crt.b} 余 ${rb}</th>`;
    }
    tableHtml += '</tr></thead><tbody>';

    for (let ra = 0; ra < crt.a; ra++) {
      tableHtml += `<tr><th>÷${crt.a} 余 ${ra}</th>`;
      for (let rb = 0; rb < crt.b; rb++) {
        const nums = crt.grid[ra][rb].numbers;
        const isSel = state.crtSelectedCell.ra === ra && state.crtSelectedCell.rb === rb;
        const baseCls = nums.length > 0 ? 'crt-cell-filled' : 'crt-cell-empty';
        const selCls = isSel ? ' crt-cell-selected' : '';
        tableHtml += `<td class="${baseCls} crt-clickable${selCls}" data-ra="${ra}" data-rb="${rb}">${nums.length > 0 ? nums.join(', ') : '空'}</td>`;
      }
      tableHtml += '</tr>';
    }
    tableHtml += '</tbody></table>';
    wrap.innerHTML = tableHtml;

    wrap.querySelectorAll('td.crt-clickable').forEach(td => {
      td.addEventListener('click', () => {
        state.crtSelectedCell = {
          ra: parseInt(td.dataset.ra, 10),
          rb: parseInt(td.dataset.rb, 10)
        };
        renderCrtDemo();
      });
    });

    renderCrtInspector(crt, state.crtSelectedCell.ra, state.crtSelectedCell.rb);
  }

  function renderQuizzes() {
    const grid = document.getElementById('quizGrid');
    grid.innerHTML = Data.QUIZ_CHALLENGES.map(q => {
      const isSolved = state.solvedQuizzes.has(q.id);
      return `
        <article class="quiz-card ${isSolved ? 'solved' : ''}" data-quiz-id="${q.id}">
          <div class="quiz-top">
            <span class="quiz-tag">${q.tag}</span>
            <span class="quiz-status">${isSolved ? '✅ 已攻克' : '待挑战'}</span>
          </div>
          <h3 class="quiz-title">${q.title}</h3>
          <p class="quiz-prompt">${q.prompt}</p>
          <div class="quiz-input-row">
            <input type="number" class="quiz-answer-input" placeholder="填数字" aria-label="${q.title} 答案">
            <span style="font-size:12.5px;color:var(--ink-muted)">${q.unit}</span>
            <button type="button" class="btn btn-sm btn-amber btn-check-quiz">验证答案</button>
            <button type="button" class="btn btn-sm btn-ghost btn-hint-quiz">💡 提示</button>
            <button type="button" class="btn btn-sm btn-sky btn-load-preset" data-preset="${q.presetId}">🔬 去实验台验证</button>
          </div>
          <div class="quiz-feedback ${isSolved ? 'show ok' : ''}">${isSolved ? '🎉 回答正确！' + q.explanation : ''}</div>
        </article>
      `;
    }).join('');

    updateQuizProgress();

    grid.querySelectorAll('.quiz-card').forEach(card => {
      const qId = card.dataset.quizId;
      const qData = Data.QUIZ_CHALLENGES.find(item => item.id === qId);
      const input = card.querySelector('.quiz-answer-input');
      const fb = card.querySelector('.quiz-feedback');
      const statusEl = card.querySelector('.quiz-status');

      card.querySelector('.btn-check-quiz').addEventListener('click', () => {
        const val = parseInt(input.value, 10);
        if (Number.isNaN(val)) {
          fb.className = 'quiz-feedback show err';
          fb.textContent = '请先输入一个整数再提交验证哦！';
          audio.playWrong();
          return;
        }
        if (val === qData.answer) {
          state.solvedQuizzes.add(qId);
          card.classList.add('solved');
          statusEl.textContent = '✅ 已攻克';
          fb.className = 'quiz-feedback show ok';
          fb.textContent = '🎉 回答完全正确！' + qData.explanation;
          audio.playCorrect();
          updateQuizProgress();
        } else {
          fb.className = 'quiz-feedback show err';
          fb.textContent = `还差一点点哦（你填的是 ${val}）。可以点击“去实验台验证”亲手拉一拉开关，或者点“提示”获得启发！`;
          audio.playWrong();
        }
      });

      card.querySelector('.btn-hint-quiz').addEventListener('click', () => {
        fb.className = 'quiz-feedback show hint';
        fb.textContent = '💡 思路提示：' + qData.hint;
      });

      card.querySelector('.btn-load-preset').addEventListener('click', () => {
        const preset = Data.PRESET_SCENARIOS.find(p => p.id === qData.presetId);
        if (preset) {
          applyFactors(preset.factors, { presetId: preset.id, customN: preset.defaultN });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });
  }

  function updateQuizProgress() {
    const chip = document.getElementById('quizProgressChip');
    chip.innerHTML = `已完成 <strong>${state.solvedQuizzes.size} / ${Data.QUIZ_CHALLENGES.length}</strong> 关`;
  }

  function renderAll(animatePull = false, triggerFactor = null) {
    const periodRes = Engine.analyzePeriod(state.factors, state.pulled);
    const scaleRes = Engine.scaleToTotalN(periodRes, state.totalN);

    renderPresets();
    renderHeaderAndProblem(periodRes);
    renderSwitchButtons();
    renderFilterBar(periodRes);
    renderPairBanner(periodRes);
    renderBulbGrid(periodRes, scaleRes, animatePull, triggerFactor);
    renderStatsAndScaling(periodRes, scaleRes);
    renderInclusionExclusion();
    renderLiveExpectationLesson();
    renderCrtDemo();
  }

  /* ==================== 事件绑定与初始化 ==================== */

  function bindEvents() {
    document.getElementById('btnApplyFactors').addEventListener('click', () => {
      const raw = document.getElementById('inputFactors').value;
      const parts = raw.split(/[,，\s;；]+/).filter(Boolean).map(Number);
      applyFactors(parts, { presetId: null });
    });

    document.getElementById('inputFactors').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        document.getElementById('btnApplyFactors').click();
      }
    });

    document.getElementById('btnAutoDemo').addEventListener('click', runAutoDemo);
    document.getElementById('btnPullAll').addEventListener('click', pullAllFactors);
    document.getElementById('btnResetBulbs').addEventListener('click', resetAllBulbs);
    document.getElementById('btnPairMode').addEventListener('click', togglePairMode);

    document.getElementById('periodSlider').addEventListener('input', (e) => {
      state.periodBlock = parseInt(e.target.value, 10) || 1;
      const periodRes = Engine.analyzePeriod(state.factors, state.pulled);
      const scaleRes = Engine.scaleToTotalN(periodRes, state.totalN);
      renderBulbGrid(periodRes, scaleRes, false);
      renderStatsAndScaling(periodRes, scaleRes);
      renderPairBanner(periodRes);
    });

    document.getElementById('inputTotalN').addEventListener('change', (e) => {
      setCustomN(e.target.value);
    });

    document.getElementById('btnThemeToggle').addEventListener('click', () => {
      const next = state.theme === 'dark' ? 'cream' : 'dark';
      applyTheme(next, true);
      renderAll(false);
      showToast(next === 'dark' ? '已切换为深色观灯模式（突出灯泡暖光效果）' : '已切换为米色护眼模式（清晰阅读）');
    });

    document.getElementById('btnMute').addEventListener('click', (e) => {
      audio.setMuted(!audio.muted);
      e.currentTarget.textContent = audio.muted ? '🔇 音效关' : '🔊 音效开';
    });

    // 深度课堂标签页切换
    document.querySelectorAll('.lesson-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const target = tab.dataset.tab;
        document.querySelectorAll('.lesson-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.lesson-pane').forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        const pane = document.getElementById(`pane-${target}`);
        if (pane) pane.classList.add('active');
      });
    });

    // CRT 余数表快捷切换按钮
    document.querySelectorAll('.crt-pair-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const a = parseInt(btn.dataset.a, 10);
        const b = parseInt(btn.dataset.b, 10);
        state.crtPair = [a, b];
        state.crtSelectedCell = null;
        renderCrtDemo();
      });
    });
  }

  window.addEventListener('DOMContentLoaded', () => {
    let savedTheme = 'cream';
    try {
      const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === 'dark' || stored === 'cream') savedTheme = stored;
    } catch (_) {}
    applyTheme(savedTheme, false);
    bindEvents();
    renderQuizzes();
    renderAll(false);
  });
})();
