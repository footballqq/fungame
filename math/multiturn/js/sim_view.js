/* ==========================================================================
   多次往返行程小大师 - 双联动态可视化播放器 (sim_view.js)
   包含：
   1. ShuttlePlayer：实景往返跑道 + S-T时空折线图（柳卡图）同步联动播放器
   2. BusPlayer：定时发车间隔（双向公交车队 + 行人相遇/追及）动态演示器
   ========================================================================== */
(function (global) {
  'use strict';

  var activeInstances = [];

  function destroyAll() {
    while (activeInstances.length > 0) {
      var inst = activeInstances.pop();
      if (inst && typeof inst.destroy === 'function') inst.destroy();
    }
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * 创建多次往返双联动态模拟器
   * @param {HTMLElement} container
   * @param {object} cfg
   *   S, v1, v2, mode('opposite'|'same'), maxTime,
   *   unitDist('千米'|'米'|'份'), unitTime('小时'|'分钟'|'秒'),
   *   name1('甲'), name2('乙'), icon1('🏃'), icon2('🚴'),
   *   divisions(可选刻度等分数), highlightEventOrder(可选高亮事件),
   *   showST(默认true), compact(默认false), onTimeUpdate(回调)
   */
  function mountShuttle(container, cfg) {
    var SM = global.SimMath;
    var AFX = global.AudioFX;
    if (!container || !SM) return null;

    var config = Object.assign({
      S: 100,
      v1: 20,
      v2: 30,
      mode: 'opposite',
      maxTime: 10,
      unitDist: '千米',
      unitTime: '小时',
      name1: '甲',
      name2: '乙',
      icon1: '🚗',
      icon2: '🚙',
      divisions: 5,
      showST: true,
      compact: false,
      autoPlay: false
    }, cfg || {});

    var simData = SM.computeEvents(config);
    var state = {
      t: Number(config.initialTime) || 0,
      playing: !!config.autoPlay,
      speed: 1,
      rafId: null,
      lastTs: null,
      destroyed: false,
      lastEventOrderSounded: -1
    };

    var start1 = 'A';
    var start2 = config.mode === 'same' ? 'A' : 'B';
    var pts1 = SM.buildPolylinePoints(config.S, config.v1, config.maxTime, start1);
    var pts2 = SM.buildPolylinePoints(config.S, config.v2, config.maxTime, start2);

    // SVG 尺寸常量
    var RW = 720, RH = 136;
    var rPadL = 56, rPadR = 56;
    var trackW = RW - rPadL - rPadR;
    var trackY = 74;

    var SW = 720, SH = config.compact ? 196 : 230;
    var sPadL = 56, sPadR = 26, sPadT = 22, sPadB = 34;
    var plotW = SW - sPadL - sPadR;
    var plotH = SH - sPadT - sPadB;

    function posToTrackX(pos) {
      return rPadL + (pos / config.S) * trackW;
    }
    function tToPlotX(t) {
      return sPadL + (t / config.maxTime) * plotW;
    }
    function posToPlotY(pos) {
      // A 在下方 (pos=0 -> sPadT + plotH), B 在上方 (pos=S -> sPadT)
      return sPadT + plotH - (pos / config.S) * plotH;
    }

    // 预构建静态刻度与 S-T 完整背景折线
    var divCount = Math.max(2, Math.min(14, Number(config.divisions) || 5));
    var trackTicksSvg = '';
    for (var i = 0; i <= divCount; i++) {
      var frac = i / divCount;
      var tx = rPadL + frac * trackW;
      var val = SM.fmtNum(frac * config.S);
      trackTicksSvg += '<line x1="' + tx.toFixed(1) + '" y1="' + (trackY - 6) + '" x2="' + tx.toFixed(1) + '" y2="' + (trackY + 6) + '" stroke="#94a3b8" stroke-width="1.5"/>';
      trackTicksSvg += '<text x="' + tx.toFixed(1) + '" y="' + (trackY + 23) + '" text-anchor="middle" font-size="11" fill="#64748b">' + val + '</text>';
    }

    var stGridSvg = '';
    for (var gi = 0; gi <= divCount; gi++) {
      var gFrac = gi / divCount;
      var gy = posToPlotY(gFrac * config.S);
      stGridSvg += '<line x1="' + sPadL + '" y1="' + gy.toFixed(1) + '" x2="' + (SW - sPadR) + '" y2="' + gy.toFixed(1) + '" stroke="#e2e8f0" stroke-dasharray="4 4"/>';
      if (gi === 0 || gi === divCount || gi === Math.floor(divCount / 2)) {
        var yLbl = gi === 0 ? 'A (0)' : (gi === divCount ? ('B (' + SM.fmtNum(config.S) + ')') : SM.fmtNum(gFrac * config.S));
        stGridSvg += '<text x="' + (sPadL - 8) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#475569">' + yLbl + '</text>';
      }
    }
    var timeTicks = 5;
    for (var ti = 0; ti <= timeTicks; ti++) {
      var tt = (ti / timeTicks) * config.maxTime;
      var sx = tToPlotX(tt);
      stGridSvg += '<line x1="' + sx.toFixed(1) + '" y1="' + sPadT + '" x2="' + sx.toFixed(1) + '" y2="' + (sPadT + plotH) + '" stroke="#f1f5f9"/>';
      stGridSvg += '<text x="' + sx.toFixed(1) + '" y="' + (SH - 10) + '" text-anchor="middle" font-size="11" fill="#64748b">' + SM.fmtNum(tt) + config.unitTime + '</text>';
    }

    var poly1Str = pts1.map(function (p) { return tToPlotX(p.t).toFixed(1) + ',' + posToPlotY(p.pos).toFixed(1); }).join(' ');
    var poly2Str = pts2.map(function (p) { return tToPlotX(p.t).toFixed(1) + ',' + posToPlotY(p.pos).toFixed(1); }).join(' ');

    // 事件标记（S-T 图上的可点击交点）
    var maxRenderDots = 40;
    var stEventsSvg = '';
    simData.events.slice(0, maxRenderDots).forEach(function (ev) {
      var ex = tToPlotX(ev.t);
      var ey = posToPlotY(ev.pos);
      var color = ev.type === 'overlap' ? '#d97706' : (ev.type === 'meet' ? '#16a34a' : '#7c3aed');
      var r = ev.type === 'overlap' ? 6.5 : 5;
      stEventsSvg += '<g class="st-event-node" data-ev-time="' + ev.t + '" data-ev-order="' + ev.order + '" style="cursor:pointer;">';
      stEventsSvg += '<circle cx="' + ex.toFixed(1) + '" cy="' + ey.toFixed(1) + '" r="' + r + '" fill="' + color + '" stroke="#fff" stroke-width="2"/>';
      if (simData.events.length <= 16 || ev.order <= 6 || ev.type === 'overlap') {
        var dy = ey < sPadT + 22 ? 16 : -10;
        stEventsSvg += '<text x="' + ex.toFixed(1) + '" y="' + (ey + dy).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="' + color + '">' + escapeHtml(ev.shortLabel) + '</text>';
      }
      stEventsSvg += '</g>';
    });

    // 事件胶囊列表（最多展示前 18 个）
    var pillsHtml = '<button type="button" class="ev-pill ev-pill-start" data-jump-t="0">出发 (t=0)</button>';
    simData.events.slice(0, 18).forEach(function (ev) {
      var cls = ev.type === 'overlap' ? 'ev-pill-overlap' : (ev.type === 'meet' ? 'ev-pill-meet' : 'ev-pill-chase');
      pillsHtml += '<button type="button" class="ev-pill ' + cls + '" data-jump-t="' + ev.t + '" data-ev-order="' + ev.order + '">'
        + escapeHtml(ev.shortLabel) + ' · t=' + SM.fmtNum(ev.t) + ' · 距A ' + SM.fmtNum(ev.distFromA)
        + '</button>';
    });
    if (simData.events.length > 18) {
      pillsHtml += '<span class="ev-pill-more">…共 ' + simData.events.length + ' 次碰面</span>';
    }

    var modeLabel = config.mode === 'same' ? '同时同地（同从 A 出发）' : '同时异地（A、B 两端相向）';

    container.innerHTML = ''
      + '<div class="sim-card">'
      + '  <div class="sim-header">'
      + '    <div class="sim-title-group">'
      + '      <span class="sim-mode-badge">' + modeLabel + '</span>'
      + '      <span class="sim-param-chip">全程 ' + SM.fmtNum(config.S) + ' ' + escapeHtml(config.unitDist) + '</span>'
      + '      <span class="sim-param-chip chip-blue">' + escapeHtml(config.name1) + ' ' + SM.fmtNum(config.v1) + ' ' + escapeHtml(config.unitDist) + '/' + escapeHtml(config.unitTime) + '</span>'
      + '      <span class="sim-param-chip chip-red">' + escapeHtml(config.name2) + ' ' + SM.fmtNum(config.v2) + ' ' + escapeHtml(config.unitDist) + '/' + escapeHtml(config.unitTime) + '</span>'
      + '    </div>'
      + '    <div class="sim-counters">'
      + '      <span class="cnt-badge cnt-meet">迎面 <b data-bind="meetNow">0</b>/' + simData.stats.meetCount + '</span>'
      + '      <span class="cnt-badge cnt-chase">追及 <b data-bind="chaseNow">0</b>/' + simData.stats.chaseCount + '</span>'
      + (simData.stats.overlapCount > 0 ? '<span class="cnt-badge cnt-overlap">端点重合 <b data-bind="overlapNow">0</b>/' + simData.stats.overlapCount + '</span>' : '')
      + '      <span class="cnt-badge cnt-total">实碰 <b data-bind="totalNow">0</b>/' + simData.stats.totalUnique + '</span>'
      + '    </div>'
      + '  </div>'
      + '  <div class="sim-track-wrap">'
      + '    <svg class="sim-svg" viewBox="0 0 ' + RW + ' ' + RH + '" preserveAspectRatio="xMidYMid meet">'
      + '      <defs>'
      + '        <linearGradient id="roadGrad" x1="0" y1="0" x2="1" y2="0">'
      + '          <stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#fef3c7"/>'
      + '        </linearGradient>'
      + '      </defs>'
      + '      <rect x="' + rPadL + '" y="' + (trackY - 12) + '" width="' + trackW + '" height="24" rx="12" fill="url(#roadGrad)" stroke="#cbd5e1" stroke-width="1.5"/>'
      + '      <line x1="' + rPadL + '" y1="' + trackY + '" x2="' + (RW - rPadR) + '" y2="' + trackY + '" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="8 6"/>'
      +        trackTicksSvg
      + '      <g><circle cx="' + rPadL + '" cy="' + trackY + '" r="16" fill="#1d4ed8"/><text x="' + rPadL + '" y="' + (trackY + 5) + '" text-anchor="middle" fill="#fff" font-size="14" font-weight="800">A</text></g>'
      + '      <g><circle cx="' + (RW - rPadR) + '" cy="' + trackY + '" r="16" fill="#dc2626"/><text x="' + (RW - rPadR) + '" y="' + (trackY + 5) + '" text-anchor="middle" fill="#fff" font-size="14" font-weight="800">B</text></g>'
      + '      <g data-bind="trackMarks"></g>'
      + '      <g data-bind="runner1" transform="translate(' + rPadL + ', ' + (trackY - 28) + ')">'
      + '        <rect x="-26" y="-22" width="52" height="24" rx="12" fill="#2563eb" stroke="#fff" stroke-width="2"/>'
      + '        <text x="0" y="-6" text-anchor="middle" fill="#fff" font-size="12" font-weight="700" data-bind="r1Label">' + escapeHtml(config.name1) + ' →</text>'
      + '        <circle cx="0" cy="14" r="6" fill="#2563eb" stroke="#fff" stroke-width="2"/>'
      + '      </g>'
      + '      <g data-bind="runner2" transform="translate(' + (start2 === 'B' ? (RW - rPadR) : rPadL) + ', ' + (trackY + 28) + ')">'
      + '        <circle cx="0" cy="-14" r="6" fill="#e11d48" stroke="#fff" stroke-width="2"/>'
      + '        <rect x="-26" y="-2" width="52" height="24" rx="12" fill="#e11d48" stroke="#fff" stroke-width="2"/>'
      + '        <text x="0" y="14" text-anchor="middle" fill="#fff" font-size="12" font-weight="700" data-bind="r2Label">← ' + escapeHtml(config.name2) + '</text>'
      + '      </g>'
      + '    </svg>'
      + '  </div>'
      + '  <div class="sim-telemetry">'
      + '    <div class="tele-item"><span>当前时刻</span><b data-bind="tNow">0</b> ' + escapeHtml(config.unitTime) + '</div>'
      + '    <div class="tele-item tele-blue"><span>' + escapeHtml(config.name1) + '已走</span><b data-bind="d1Now">0</b> (<span data-bind="tr1Now">0</span>全程)</div>'
      + '    <div class="tele-item tele-red"><span>' + escapeHtml(config.name2) + '已走</span><b data-bind="d2Now">0</b> (<span data-bind="tr2Now">0</span>全程)</div>'
      + '    <div class="tele-item tele-green"><span>路程和 S和</span><b data-bind="sumTrNow">0</b> 全程</div>'
      + '    <div class="tele-item tele-purple"><span>路程差 S差</span><b data-bind="diffTrNow">0</b> 全程</div>'
      + '  </div>'
      + (config.showST ? (
          '  <div class="sim-st-wrap">'
        + '    <div class="sim-st-caption">📈 S-T 时空折线图（柳卡图）· 点击任意交点可直接定格观察</div>'
        + '    <svg class="sim-svg" viewBox="0 0 ' + SW + ' ' + SH + '" preserveAspectRatio="xMidYMid meet">'
        +        stGridSvg
        + '      <line x1="' + sPadL + '" y1="' + sPadT + '" x2="' + sPadL + '" y2="' + (sPadT + plotH) + '" stroke="#475569" stroke-width="1.5"/>'
        + '      <line x1="' + sPadL + '" y1="' + (sPadT + plotH) + '" x2="' + (SW - sPadR) + '" y2="' + (sPadT + plotH) + '" stroke="#475569" stroke-width="1.5"/>'
        + '      <polyline points="' + poly1Str + '" fill="none" stroke="#93c5fd" stroke-width="2" stroke-dasharray="4 3"/>'
        + '      <polyline points="' + poly2Str + '" fill="none" stroke="#fda4af" stroke-width="2" stroke-dasharray="4 3"/>'
        + '      <polyline data-bind="activePoly1" points="" fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
        + '      <polyline data-bind="activePoly2" points="" fill="none" stroke="#e11d48" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
        + '      <line data-bind="scanLine" x1="' + sPadL + '" y1="' + sPadT + '" x2="' + sPadL + '" y2="' + (sPadT + plotH) + '" stroke="#0f172a" stroke-width="1.5" stroke-dasharray="3 3"/>'
        +        stEventsSvg
        + '      <circle data-bind="stDot1" cx="' + sPadL + '" cy="' + posToPlotY(0) + '" r="5" fill="#2563eb" stroke="#fff" stroke-width="2"/>'
        + '      <circle data-bind="stDot2" cx="' + sPadL + '" cy="' + posToPlotY(start2 === 'B' ? config.S : 0) + '" r="5" fill="#e11d48" stroke="#fff" stroke-width="2"/>'
        + '    </svg>'
        + '  </div>'
      ) : '')
      + '  <div class="sim-controls">'
      + '    <div class="sim-btn-row">'
      + '      <button type="button" class="btn btn-primary btn-sm" data-act="togglePlay">▶ 播放动画</button>'
      + '      <button type="button" class="btn btn-secondary btn-sm" data-act="prevEv">⏮ 上一事件</button>'
      + '      <button type="button" class="btn btn-secondary btn-sm" data-act="nextEv">⏭ 下一事件</button>'
      + '      <button type="button" class="btn btn-secondary btn-sm" data-act="reset">↺ 重置</button>'
      + '      <select class="sim-speed-select" data-act="speed" aria-label="播放倍速">'
      + '        <option value="0.5">0.5× 慢放</option>'
      + '        <option value="1" selected>1× 正常</option>'
      + '        <option value="2">2× 快进</option>'
      + '        <option value="4">4× 极速</option>'
      + '      </select>'
      + '    </div>'
      + '    <input type="range" class="sim-slider" data-act="scrub" min="0" max="1000" value="0" aria-label="时间进度条">'
      + '  </div>'
      + '  <div class="sim-event-pills">' + pillsHtml + '</div>'
      + '</div>';

    var elRunner1 = container.querySelector('[data-bind="runner1"]');
    var elRunner2 = container.querySelector('[data-bind="runner2"]');
    var elR1Label = container.querySelector('[data-bind="r1Label"]');
    var elR2Label = container.querySelector('[data-bind="r2Label"]');
    var elTrackMarks = container.querySelector('[data-bind="trackMarks"]');
    var elTNow = container.querySelector('[data-bind="tNow"]');
    var elD1Now = container.querySelector('[data-bind="d1Now"]');
    var elD2Now = container.querySelector('[data-bind="d2Now"]');
    var elTr1Now = container.querySelector('[data-bind="tr1Now"]');
    var elTr2Now = container.querySelector('[data-bind="tr2Now"]');
    var elSumTrNow = container.querySelector('[data-bind="sumTrNow"]');
    var elDiffTrNow = container.querySelector('[data-bind="diffTrNow"]');
    var elMeetNow = container.querySelector('[data-bind="meetNow"]');
    var elChaseNow = container.querySelector('[data-bind="chaseNow"]');
    var elOverlapNow = container.querySelector('[data-bind="overlapNow"]');
    var elTotalNow = container.querySelector('[data-bind="totalNow"]');
    var elActivePoly1 = container.querySelector('[data-bind="activePoly1"]');
    var elActivePoly2 = container.querySelector('[data-bind="activePoly2"]');
    var elScanLine = container.querySelector('[data-bind="scanLine"]');
    var elStDot1 = container.querySelector('[data-bind="stDot1"]');
    var elStDot2 = container.querySelector('[data-bind="stDot2"]');
    var btnPlay = container.querySelector('[data-act="togglePlay"]');
    var slider = container.querySelector('[data-act="scrub"]');

    function clipPolyline(pts, curT, posNow) {
      var out = [];
      for (var i = 0; i < pts.length; i++) {
        if (pts[i].t <= curT + 1e-7) {
          out.push(tToPlotX(pts[i].t).toFixed(1) + ',' + posToPlotY(pts[i].pos).toFixed(1));
        } else {
          break;
        }
      }
      out.push(tToPlotX(curT).toFixed(1) + ',' + posToPlotY(posNow).toFixed(1));
      return out.join(' ');
    }

    function renderFrame(triggerSound) {
      if (state.destroyed) return;
      var t = Math.max(0, Math.min(config.maxTime, state.t));
      var p1 = SM.getPositionAt(config.S, config.v1, t, start1);
      var p2 = SM.getPositionAt(config.S, config.v2, t, start2);

      var x1 = posToTrackX(p1.pos);
      var x2 = posToTrackX(p2.pos);
      elRunner1.setAttribute('transform', 'translate(' + x1.toFixed(1) + ', ' + (trackY - 28) + ')');
      elRunner2.setAttribute('transform', 'translate(' + x2.toFixed(1) + ', ' + (trackY + 28) + ')');
      elR1Label.textContent = p1.dir >= 0 ? (config.name1 + ' →') : ('← ' + config.name1);
      elR2Label.textContent = p2.dir >= 0 ? (config.name2 + ' →') : ('← ' + config.name2);

      elTNow.textContent = SM.fmtNum(t);
      elD1Now.textContent = SM.fmtNum(p1.dist);
      elD2Now.textContent = SM.fmtNum(p2.dist);
      elTr1Now.textContent = SM.fmtNum(p1.trips);
      elTr2Now.textContent = SM.fmtNum(p2.trips);
      elSumTrNow.textContent = SM.fmtNum((p1.dist + p2.dist) / config.S);
      elDiffTrNow.textContent = SM.fmtNum(Math.abs(p1.dist - p2.dist) / config.S);

      var mNow = 0, cNow = 0, oNow = 0, totNow = 0;
      var marksHtml = '';
      var latestEv = null;
      for (var i = 0; i < simData.events.length; i++) {
        var ev = simData.events[i];
        if (ev.t <= t + config.maxTime * 1e-4) {
          totNow++;
          if (ev.isMeet) mNow++;
          if (ev.isChase) cNow++;
          if (ev.type === 'overlap') oNow++;
          latestEv = ev;
          if (totNow <= 14) {
            var mx = posToTrackX(ev.pos);
            var col = ev.type === 'overlap' ? '#d97706' : (ev.type === 'meet' ? '#16a34a' : '#7c3aed');
            var isLatest = (Math.abs(ev.t - t) <= config.maxTime * 0.015);
            marksHtml += '<circle cx="' + mx.toFixed(1) + '" cy="' + trackY + '" r="' + (isLatest ? 8 : 4.5) + '" fill="' + col + '" stroke="#fff" stroke-width="1.8" opacity="' + (isLatest ? '1' : '0.75') + '"/>';
            if (isLatest) {
              marksHtml += '<text x="' + mx.toFixed(1) + '" y="' + (trackY - 12) + '" text-anchor="middle" font-size="11" font-weight="800" fill="' + col + '">' + escapeHtml(ev.shortLabel) + '</text>';
            }
          }
        }
      }
      elTrackMarks.innerHTML = marksHtml;
      elMeetNow.textContent = mNow;
      elChaseNow.textContent = cNow;
      if (elOverlapNow) elOverlapNow.textContent = oNow;
      elTotalNow.textContent = totNow;

      if (triggerSound && latestEv && latestEv.order > state.lastEventOrderSounded && AFX) {
        state.lastEventOrderSounded = latestEv.order;
        if (latestEv.type === 'overlap') AFX.overlap();
        else if (latestEv.type === 'meet') AFX.meet();
        else AFX.chase();
      }

      if (elScanLine) {
        var sx = tToPlotX(t);
        elScanLine.setAttribute('x1', sx.toFixed(1));
        elScanLine.setAttribute('x2', sx.toFixed(1));
        elActivePoly1.setAttribute('points', clipPolyline(pts1, t, p1.pos));
        elActivePoly2.setAttribute('points', clipPolyline(pts2, t, p2.pos));
        elStDot1.setAttribute('cx', sx.toFixed(1));
        elStDot1.setAttribute('cy', posToPlotY(p1.pos).toFixed(1));
        elStDot2.setAttribute('cx', sx.toFixed(1));
        elStDot2.setAttribute('cy', posToPlotY(p2.pos).toFixed(1));
      }

      slider.value = Math.round((t / config.maxTime) * 1000);
      btnPlay.textContent = state.playing ? '⏸ 暂停' : (t >= config.maxTime - 1e-5 ? '↺ 重播' : '▶ 播放动画');

      // 高亮当前最接近的事件胶囊
      var pills = container.querySelectorAll('.ev-pill');
      pills.forEach(function (pl) {
        var jt = Number(pl.getAttribute('data-jump-t'));
        pl.classList.toggle('active', Math.abs(jt - t) <= config.maxTime * 0.008);
      });

      if (typeof config.onTimeUpdate === 'function') {
        config.onTimeUpdate(t, p1, p2, latestEv);
      }
    }

    function tick(ts) {
      if (state.destroyed || !state.playing) return;
      if (state.lastTs == null) state.lastTs = ts;
      var dtSec = Math.min(0.1, (ts - state.lastTs) / 1000);
      state.lastTs = ts;

      // 默认完整播完约 9 秒（受倍速调节）
      var durationSec = 9;
      state.t += (dtSec / durationSec) * config.maxTime * state.speed;
      if (state.t >= config.maxTime) {
        state.t = config.maxTime;
        state.playing = false;
        renderFrame(true);
        return;
      }
      renderFrame(true);
      state.rafId = requestAnimationFrame(tick);
    }

    function startPlay() {
      if (state.t >= config.maxTime - 1e-5) {
        state.t = 0;
        state.lastEventOrderSounded = -1;
      }
      state.playing = true;
      state.lastTs = null;
      renderFrame(false);
      state.rafId = requestAnimationFrame(tick);
    }

    function pausePlay() {
      state.playing = false;
      if (state.rafId) cancelAnimationFrame(state.rafId);
      state.rafId = null;
      renderFrame(false);
    }

    function jumpTo(targetT) {
      pausePlay();
      state.t = Math.max(0, Math.min(config.maxTime, targetT));
      state.lastEventOrderSounded = 999999;
      renderFrame(false);
    }

    container.addEventListener('click', function (e) {
      var actEl = e.target.closest('[data-act]');
      if (actEl) {
        var act = actEl.getAttribute('data-act');
        if (act === 'togglePlay') {
          if (state.playing) pausePlay(); else startPlay();
        } else if (act === 'reset') {
          state.lastEventOrderSounded = -1;
          jumpTo(0);
        } else if (act === 'nextEv') {
          var next = simData.events.find(function (ev) { return ev.t > state.t + config.maxTime * 0.002; });
          jumpTo(next ? next.t : config.maxTime);
        } else if (act === 'prevEv') {
          var prev = null;
          for (var i = simData.events.length - 1; i >= 0; i--) {
            if (simData.events[i].t < state.t - config.maxTime * 0.002) {
              prev = simData.events[i];
              break;
            }
          }
          jumpTo(prev ? prev.t : 0);
        }
        return;
      }
      var pill = e.target.closest('[data-jump-t]');
      if (pill) {
        jumpTo(Number(pill.getAttribute('data-jump-t')));
        return;
      }
      var node = e.target.closest('[data-ev-time]');
      if (node) {
        jumpTo(Number(node.getAttribute('data-ev-time')));
      }
    });

    slider.addEventListener('input', function () {
      pausePlay();
      state.t = (Number(slider.value) / 1000) * config.maxTime;
      state.lastEventOrderSounded = 999999;
      renderFrame(false);
    });

    var speedSel = container.querySelector('[data-act="speed"]');
    speedSel.addEventListener('change', function () {
      state.speed = Number(speedSel.value) || 1;
    });

    renderFrame(false);
    if (state.playing) startPlay();

    var api = {
      jumpTo: jumpTo,
      play: startPlay,
      pause: pausePlay,
      getData: function () { return simData; },
      destroy: function () {
        state.destroyed = true;
        if (state.rafId) cancelAnimationFrame(state.rafId);
      }
    };
    activeInstances.push(api);
    return api;
  }

  /**
   * 创建定时发车间隔车队动态演示器（拓展14 / 超越05 / 超越07 专属模型）
   */
  function mountBusSim(container, cfg) {
    var SM = global.SimMath;
    if (!container || !SM) return null;
    var config = Object.assign({
      tMeet: 6,
      tChase: 12,
      title: '定时发车间隔车队演示'
    }, cfg || {});

    var res = SM.calcBusInterval(config.tMeet, config.tChase) || { dispatchInterval: 8, speedRatioBusToMan: 3 };
    var T = res.dispatchInterval;
    // 归一化：设车距 D = 180px，则车速 vBus = 180 / T，人速 vMan = vBus / ratio
    var D = 180;
    var vBus = D / T;
    var vMan = res.speedRatioBusToMan ? (vBus / res.speedRatioBusToMan) : (vBus / 3);
    var maxTime = Math.max(config.tChase * 2, 24);

    var state = { t: 0, playing: true, rafId: null, lastTs: null, destroyed: false };

    var W = 720, H = 190;
    container.innerHTML = ''
      + '<div class="sim-card">'
      + '  <div class="sim-header">'
      + '    <div class="sim-title-group">'
      + '      <span class="sim-mode-badge">🚌 发车间隔恒定车距模型</span>'
      + '      <span class="sim-param-chip chip-green">迎面间隔 ' + SM.fmtNum(config.tMeet) + ' 分</span>'
      + '      <span class="sim-param-chip chip-purple">背后追及 ' + SM.fmtNum(config.tChase) + ' 分</span>'
      + '      <span class="sim-param-chip chip-gold">发车间隔 T = ' + SM.fmtNum(T) + ' 分</span>'
      + '    </div>'
      + '  </div>'
      + '  <div class="sim-track-wrap">'
      + '    <svg class="sim-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet">'
      + '      <rect x="20" y="28" width="680" height="54" rx="10" fill="#f1f5f9" stroke="#cbd5e1"/>'
      + '      <rect x="20" y="102" width="680" height="54" rx="10" fill="#fefce8" stroke="#fde68a"/>'
      + '      <text x="30" y="46" font-size="11" fill="#64748b">← 迎面开来的公交车队（车距恒为 D）</text>'
      + '      <text x="30" y="120" font-size="11" fill="#92400e">→ 背后追来的公交车队（车距恒为 D）</text>'
      + '      <g data-bind="meetBuses"></g>'
      + '      <g data-bind="chaseBuses"></g>'
      + '      <g transform="translate(360, 92)">'
      + '        <line x1="0" y1="-64" x2="0" y2="66" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="4 3"/>'
      + '        <circle cx="0" cy="0" r="14" fill="#2563eb" stroke="#fff" stroke-width="2"/>'
      + '        <text x="0" y="4" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">行人→</text>'
      + '      </g>'
      + '    </svg>'
      + '  </div>'
      + '  <div class="sim-telemetry">'
      + '    <div class="tele-item"><span>已过时间</span><b data-bind="bt">0</b> 分</div>'
      + '    <div class="tele-item tele-green"><span>迎面遇到</span><b data-bind="bm">0</b> 辆（每 ' + SM.fmtNum(config.tMeet) + ' 分1辆）</div>'
      + '    <div class="tele-item tele-purple"><span>背后超过</span><b data-bind="bc">0</b> 辆（每 ' + SM.fmtNum(config.tChase) + ' 分1辆）</div>'
      + '    <div class="tele-item"><span>调和平均公式</span><b>2×' + SM.fmtNum(config.tMeet) + '×' + SM.fmtNum(config.tChase) + '÷(' + SM.fmtNum(config.tMeet) + '+' + SM.fmtNum(config.tChase) + ') = ' + SM.fmtNum(T) + ' 分</b></div>'
      + '  </div>'
      + '  <div class="sim-controls">'
      + '    <div class="sim-btn-row">'
      + '      <button type="button" class="btn btn-primary btn-sm" data-act="bToggle">⏸ 暂停</button>'
      + '      <button type="button" class="btn btn-secondary btn-sm" data-act="bReset">↺ 重置</button>'
      + '    </div>'
      + '  </div>'
      + '</div>';

    var elMeetBuses = container.querySelector('[data-bind="meetBuses"]');
    var elChaseBuses = container.querySelector('[data-bind="chaseBuses"]');
    var elBt = container.querySelector('[data-bind="bt"]');
    var elBm = container.querySelector('[data-bind="bm"]');
    var elBc = container.querySelector('[data-bind="bc"]');
    var btnToggle = container.querySelector('[data-act="bToggle"]');

    function drawBus(x, y, fill, label) {
      return '<g transform="translate(' + x.toFixed(1) + ',' + y + ')">'
        + '<rect x="-22" y="-12" width="44" height="24" rx="6" fill="' + fill + '" stroke="#fff" stroke-width="1.5"/>'
        + '<text x="0" y="4" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">' + label + '</text>'
        + '</g>';
    }

    function renderBus() {
      if (state.destroyed) return;
      var t = state.t;
      // 以行人为参考系：迎面车相对速度 vBus + vMan 向左；背后车相对速度 vBus - vMan 向右
      var vRelMeet = vBus + vMan;
      var vRelChase = Math.max(0.01, vBus - vMan);
      var offMeet = (vRelMeet * t) % D;
      var offChase = (vRelChase * t) % D;

      var mHtml = '';
      for (var x = 360 - offMeet - 3 * D; x <= 740; x += D) {
        if (x >= 30 && x <= 690) mHtml += drawBus(x, 62, '#16a34a', '← 车');
      }
      var cHtml = '';
      for (var cx = 360 + offChase - 3 * D; cx <= 740; cx += D) {
        if (cx >= 30 && cx <= 690) cHtml += drawBus(cx, 136, '#7c3aed', '车 →');
      }
      elMeetBuses.innerHTML = mHtml;
      elChaseBuses.innerHTML = cHtml;
      elBt.textContent = SM.fmtNum(t);
      elBm.textContent = Math.floor(t / config.tMeet + 1e-6);
      elBc.textContent = Math.floor(t / config.tChase + 1e-6);
      btnToggle.textContent = state.playing ? '⏸ 暂停' : '▶ 播放';
    }

    function tickBus(ts) {
      if (state.destroyed || !state.playing) return;
      if (state.lastTs == null) state.lastTs = ts;
      var dt = Math.min(0.1, (ts - state.lastTs) / 1000);
      state.lastTs = ts;
      state.t = (state.t + dt * 2.2) % maxTime;
      renderBus();
      state.rafId = requestAnimationFrame(tickBus);
    }

    container.addEventListener('click', function (e) {
      var act = e.target.closest('[data-act]');
      if (!act) return;
      var k = act.getAttribute('data-act');
      if (k === 'bToggle') {
        state.playing = !state.playing;
        state.lastTs = null;
        renderBus();
        if (state.playing) state.rafId = requestAnimationFrame(tickBus);
      } else if (k === 'bReset') {
        state.t = 0;
        renderBus();
      }
    });

    renderBus();
    state.rafId = requestAnimationFrame(tickBus);

    var api = {
      destroy: function () {
        state.destroyed = true;
        if (state.rafId) cancelAnimationFrame(state.rafId);
      }
    };
    activeInstances.push(api);
    return api;
  }

  var SimView = {
    mountShuttle: mountShuttle,
    mountBusSim: mountBusSim,
    destroyAll: destroyAll
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SimView;
  } else {
    global.SimView = SimView;
  }
})(typeof window !== 'undefined' ? window : globalThis);
