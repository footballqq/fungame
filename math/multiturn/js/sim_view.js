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
    var preferSide = (typeof window !== 'undefined' && window.innerWidth >= 1080) && config.showST;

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
      + (config.showST ? '<button type="button" class="sim-layout-btn" data-act="toggleLayout" title="切换宽屏左右并排或上下堆叠布局">' + (preferSide ? '↕ 切为上下堆叠' : '↔ 切为宽屏并排') + '</button>' : '')
      + '    </div>'
      + '  </div>'
      + '  <div class="sim-controls-top">'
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
      + '  <div class="sim-stage-grid' + (preferSide ? ' layout-side' : '') + '" data-bind="stageGrid">'
      + '    <div class="sim-col-left">'
      + '      <div class="sim-track-wrap" style="margin-bottom:0;">'
      + '        <div class="sim-st-caption" style="padding:2px 6px 4px;">🏃 实景往返跑道（A ↔ B 水平跑动）</div>'
      + '        <svg class="sim-svg" viewBox="0 0 ' + RW + ' ' + RH + '" preserveAspectRatio="xMidYMid meet">'
      + '          <defs>'
      + '            <linearGradient id="roadGrad" x1="0" y1="0" x2="1" y2="0">'
      + '              <stop offset="0%" stop-color="#e0f2fe"/><stop offset="100%" stop-color="#fef3c7"/>'
      + '            </linearGradient>'
      + '          </defs>'
      + '          <rect x="' + rPadL + '" y="' + (trackY - 12) + '" width="' + trackW + '" height="24" rx="12" fill="url(#roadGrad)" stroke="#cbd5e1" stroke-width="1.5"/>'
      + '          <line x1="' + rPadL + '" y1="' + trackY + '" x2="' + (RW - rPadR) + '" y2="' + trackY + '" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="8 6"/>'
      +            trackTicksSvg
      + '          <g><circle cx="' + rPadL + '" cy="' + trackY + '" r="16" fill="#1d4ed8"/><text x="' + rPadL + '" y="' + (trackY + 5) + '" text-anchor="middle" fill="#fff" font-size="14" font-weight="800">A</text></g>'
      + '          <g><circle cx="' + (RW - rPadR) + '" cy="' + trackY + '" r="16" fill="#dc2626"/><text x="' + (RW - rPadR) + '" y="' + (trackY + 5) + '" text-anchor="middle" fill="#fff" font-size="14" font-weight="800">B</text></g>'
      + '          <g data-bind="trackMarks"></g>'
      + '          <g data-bind="runner1" transform="translate(' + rPadL + ', ' + (trackY - 28) + ')">'
      + '            <rect x="-38" y="-22" width="76" height="24" rx="12" fill="#2563eb" stroke="#fff" stroke-width="2"/>'
      + '            <text x="0" y="-6" text-anchor="middle" fill="#fff" font-size="12" font-weight="700" data-bind="r1Label">' + escapeHtml(config.name1) + ' →</text>'
      + '            <circle cx="0" cy="14" r="6" fill="#2563eb" stroke="#fff" stroke-width="2"/>'
      + '          </g>'
      + '          <g data-bind="runner2" transform="translate(' + (start2 === 'B' ? (RW - rPadR) : rPadL) + ', ' + (trackY + 28) + ')">'
      + '            <circle cx="0" cy="-14" r="6" fill="#e11d48" stroke="#fff" stroke-width="2"/>'
      + '            <rect x="-38" y="-2" width="76" height="24" rx="12" fill="#e11d48" stroke="#fff" stroke-width="2"/>'
      + '            <text x="0" y="14" text-anchor="middle" fill="#fff" font-size="12" font-weight="700" data-bind="r2Label">← ' + escapeHtml(config.name2) + '</text>'
      + '          </g>'
      + '        </svg>'
      + '      </div>'
      + '      <div class="sim-telemetry">'
      + '        <div class="tele-item"><span>当前时刻</span><b data-bind="tNow">0</b> ' + escapeHtml(config.unitTime) + '</div>'
      + '        <div class="tele-item tele-blue"><span>' + escapeHtml(config.name1) + '已走</span><b data-bind="d1Now">0</b> <em class="tele-sub">(<i data-bind="tr1Now" style="font-style:normal;">0</i>全程)</em></div>'
      + '        <div class="tele-item tele-red"><span>' + escapeHtml(config.name2) + '已走</span><b data-bind="d2Now">0</b> <em class="tele-sub">(<i data-bind="tr2Now" style="font-style:normal;">0</i>全程)</em></div>'
      + '        <div class="tele-item tele-green"><span>路程和 S和</span><b data-bind="sumTrNow">0</b> 全程</div>'
      + '        <div class="tele-item tele-purple"><span>路程差 S差</span><b data-bind="diffTrNow">0</b> 全程</div>'
      + '      </div>'
      + '      <div class="st-live-explain" style="border:1px solid #e2e8f0;border-radius:10px;margin-top:0;" data-bind="liveExplain"></div>'
      + '      <div class="sim-event-pills">' + pillsHtml + '</div>'
      + '    </div>'
      + (config.showST ? (
          '    <div class="sim-col-right">'
        + '      <div class="sim-st-wrap" style="margin-bottom:0;">'
        + '        <div class="sim-st-head">'
        + '          <div class="sim-st-caption">📈 柳卡图（位置—时间折线图）· 点击圆点直接定格</div>'
        + '          <button type="button" class="st-guide-toggle" data-act="toggleGuide">📖 看不懂图？30秒图解</button>'
        + '        </div>'
        + '        <div class="st-guide-box hidden" data-bind="stGuide">'
        + '          <div class="st-guide-grid">'
        + '            <div><b>① 竖轴（上下高度）= 位置：</b>把左边水平跑道<b>竖起来</b>！最底是 <b>A地(0)</b>，最顶是 <b>B地(全程)</b>。点往上走=从A去B，往下走=从B回A，撞顶/撞底就掉头！</div>'
        + '            <div><b>② 横轴（左右方向）= 时间：</b>从左往右时间流逝，一眼看清<b>每一刻</b>两人的位置。</div>'
        + '            <div><b>③ 蓝线/红线与陡缓 = 路线和速度：</b>蓝线=<b>' + escapeHtml(config.name1) + '</b>，红线=<b>' + escapeHtml(config.name2) + '</b>。<b>线越陡跑得越快</b>，平着走表示原地停留！</div>'
        + '            <div><b>④ 线条相交 = 碰面！</b><span style="color:#15803d;font-weight:700;">一上一下交叉=迎面</span>；<span style="color:#6d28d9;font-weight:700;">同向交叉=追及</span>；<span style="color:#b45309;font-weight:700;">顶底折角=端点重合(只算1次)</span>！</div>'
        + '          </div>'
        + '        </div>'
        + '        <div class="st-legend-row">'
        + '          <span class="lg-item"><i class="lg-line lg-blue"></i>' + escapeHtml(config.name1) + '(' + SM.fmtNum(config.v1) + '·' + (config.v1 > config.v2 ? '更陡更快' : (config.v1 < config.v2 ? '较缓' : '同速')) + ')</span>'
        + '          <span class="lg-item"><i class="lg-line lg-red"></i>' + escapeHtml(config.name2) + '(' + SM.fmtNum(config.v2) + '·' + (config.v2 > config.v1 ? '更陡更快' : (config.v2 < config.v1 ? '较缓' : '同速')) + ')</span>'
        + '          <span class="lg-item"><i class="lg-dot" style="background:#16a34a;"></i>迎面</span>'
        + '          <span class="lg-item"><i class="lg-dot" style="background:#7c3aed;"></i>追及</span>'
        + '          <span class="lg-item"><i class="lg-dot" style="background:#d97706;"></i>重合</span>'
        + '        </div>'
        + '        <svg class="sim-svg" viewBox="0 0 ' + SW + ' ' + SH + '" preserveAspectRatio="xMidYMid meet">'
        +            stGridSvg
        + '          <text x="' + (sPadL + 4) + '" y="' + (sPadT - 7) + '" font-size="11" font-weight="700" fill="#1e3a8a">↑ 位置（竖起来的跑道：下A上B）</text>'
        + '          <text x="' + (SW - sPadR) + '" y="' + (sPadT + plotH - 5) + '" text-anchor="end" font-size="11" font-weight="700" fill="#475569">时间 (' + escapeHtml(config.unitTime) + ') →</text>'
        + '          <line x1="' + sPadL + '" y1="' + sPadT + '" x2="' + sPadL + '" y2="' + (sPadT + plotH) + '" stroke="#475569" stroke-width="1.5"/>'
        + '          <line x1="' + sPadL + '" y1="' + (sPadT + plotH) + '" x2="' + (SW - sPadR) + '" y2="' + (sPadT + plotH) + '" stroke="#475569" stroke-width="1.5"/>'
        + '          <polyline points="' + poly1Str + '" fill="none" stroke="#93c5fd" stroke-width="2" stroke-dasharray="4 3"/>'
        + '          <polyline points="' + poly2Str + '" fill="none" stroke="#fda4af" stroke-width="2" stroke-dasharray="4 3"/>'
        + '          <polyline data-bind="activePoly1" points="" fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
        + '          <polyline data-bind="activePoly2" points="" fill="none" stroke="#e11d48" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
        + '          <line data-bind="scanLine" x1="' + sPadL + '" y1="' + sPadT + '" x2="' + sPadL + '" y2="' + (sPadT + plotH) + '" stroke="#0f172a" stroke-width="1.5" stroke-dasharray="3 3"/>'
        +            stEventsSvg
        + '          <circle data-bind="stDot1" cx="' + sPadL + '" cy="' + posToPlotY(0) + '" r="5" fill="#2563eb" stroke="#fff" stroke-width="2"/>'
        + '          <circle data-bind="stDot2" cx="' + sPadL + '" cy="' + posToPlotY(start2 === 'B' ? config.S : 0) + '" r="5" fill="#e11d48" stroke="#fff" stroke-width="2"/>'
        + '        </svg>'
        + '      </div>'
        + '    </div>'
      ) : '')
      + '  </div>'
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
    var elLiveExplain = container.querySelector('[data-bind="liveExplain"]');
    var elStGuide = container.querySelector('[data-bind="stGuide"]');
    var elStageGrid = container.querySelector('[data-bind="stageGrid"]');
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

      if (elLiveExplain) {
        var exactEv = simData.events.find(function (ev) { return Math.abs(ev.t - t) <= config.maxTime * 0.012; });
        var dir1Txt = p1.dir >= 0 ? '正从 A 走向 B（蓝线斜向上）' : '正从 B 返回 A（蓝线斜向下）';
        var dir2Txt = p2.dir >= 0 ? '正从 A 走向 B（红线斜向上）' : '正从 B 返回 A（红线斜向下）';
        if (exactEv) {
          if (exactEv.type === 'overlap') {
            elLiveExplain.innerHTML = '⭐ <b>当前定格：端点重合！</b>（t = ' + SM.fmtNum(exactEv.t) + ' ' + escapeHtml(config.unitTime) + '，恰好在 <b>' + (exactEv.atEndpoint || '端点') + ' 地</b>）—— 蓝线和红线同时撞在顶/底折角处！按公式既是第 ' + exactEv.meetIndex + ' 次迎面又是第 ' + exactEv.chaseIndex + ' 次追及，但在图上只是 1 个交点，所以只算 <b>1 次真实碰面</b>！';
          } else if (exactEv.type === 'meet') {
            elLiveExplain.innerHTML = '🟢 <b>当前定格：第 ' + exactEv.meetIndex + ' 次迎面相遇</b>（t = ' + SM.fmtNum(exactEv.t) + ' ' + escapeHtml(config.unitTime) + '，距 A 地 ' + SM.fmtNum(exactEv.distFromA) + ' ' + escapeHtml(config.unitDist) + '，距 B 地 ' + SM.fmtNum(exactEv.distFromB) + ' ' + escapeHtml(config.unitDist) + '）—— 蓝线与红线<b>一上一下面对面交叉</b>！此时两人合走 <b>' + SM.fmtNum(exactEv.sumTrips) + ' 个全程</b>。';
          } else {
            elLiveExplain.innerHTML = '🟣 <b>当前定格：第 ' + exactEv.chaseIndex + ' 次背后追及</b>（t = ' + SM.fmtNum(exactEv.t) + ' ' + escapeHtml(config.unitTime) + '，距 A 地 ' + SM.fmtNum(exactEv.distFromA) + ' ' + escapeHtml(config.unitDist) + '）—— 蓝线与红线<b>朝同一方向交叉</b>，更陡的线（快人）从背后追上了较缓的线！此时两人路程差 = <b>' + SM.fmtNum(exactEv.diffTrips) + ' 个全程</b>。';
          }
        } else if (t <= 1e-5) {
          elLiveExplain.innerHTML = '🚩 <b>准备出发（t = 0）：</b>' + escapeHtml(config.name1) + '站在 A 地（底部 0），' + escapeHtml(config.name2) + '站在 ' + (start2 === 'B' ? 'B 地（顶部全程）' : 'A 地（底部 0）') + '。点击“播放动画”或下方任意圆点开始观察！';
        } else {
          elLiveExplain.innerHTML = '🔍 <b>此刻画面（t = ' + SM.fmtNum(t) + ' ' + escapeHtml(config.unitTime) + '）：</b>' + escapeHtml(config.name1) + dir1Txt + '（距A ' + SM.fmtNum(p1.pos) + '）；' + escapeHtml(config.name2) + dir2Txt + '（距A ' + SM.fmtNum(p2.pos) + '）。';
        }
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
        } else if (act === 'toggleGuide' && elStGuide) {
          var isHidden = elStGuide.classList.toggle('hidden');
          actEl.textContent = isHidden ? '📖 看不懂图？30秒图解' : '📖 收起图解';
        } else if (act === 'toggleLayout' && elStageGrid) {
          var isSide = elStageGrid.classList.toggle('layout-side');
          actEl.textContent = isSide ? '↕ 切为上下堆叠' : '↔ 切为宽屏并排';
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

  /**
   * 创建“提前步行遇接送车”专属真实物理模拟器（L6 模型 A / P18）
   * 物理过程：
   *   - A地 = 工程师家(pos=0)，B地 = 单位(pos=1)
   *   - 平时汽车：7:30(t=0) 从B出发 → 8:00(t=30) 到家A → 8:30(t=60) 回到单位B
   *   - 今天实况：汽车同样7:30从B出发；工程师提前出门步行，7:45(t=15) 在中途 M(pos=0.5) 遇车上车；
   *     汽车立刻在 M 点掉头（绝不开到 A 家！），载着工程师一起 8:00(t=30) 回到单位 B，比平时早到 30 分钟！
   */
  function mountPickupSim(container, cfg) {
    if (!container) return null;
    var config = Object.assign({
      savedMin: 30,
      oneWayMin: 30,
      baseHour: 7,
      baseMin: 30,
      initialTime: 15
    }, cfg || {});

    var oneWay = config.oneWayMin;      // 平时单程 30 分
    var halfSaved = config.savedMin / 2; // 单程省 15 分
    var meetT = oneWay - halfSaved;      // 7:45 (t=15) 相遇上车并掉头
    var todayArriveT = meetT * 2;        // 8:00 (t=30) 今天到单位
    var normalArriveT = oneWay * 2;      // 8:30 (t=60) 平时到单位
    var meetPos = halfSaved / oneWay;    // 中途上车点 M 距 A 比例 (0.5)

    function fmtClock(tMin) {
      var total = config.baseHour * 60 + config.baseMin + Math.round(tMin);
      var h = Math.floor(total / 60);
      var m = total % 60;
      return h + ':' + (m < 10 ? ('0' + m) : m);
    }

    // 平时汽车位置 [0, 1]
    function normalCarPos(t) {
      if (t <= oneWay) return 1 - t / oneWay;
      return Math.min(1, (t - oneWay) / oneWay);
    }
    // 今天汽车位置 [0, 1]（在 meetT 于 M 点立刻掉头！）
    function todayCarPos(t) {
      if (t <= meetT) return 1 - t / oneWay;
      if (t <= todayArriveT) return meetPos + (t - meetT) / oneWay;
      return 1;
    }
    // 今天工程师位置 [0, 1]（7:30已出发或在路上匀速走向 M，meetT 上车合体回 B）
    function manPos(t) {
      if (t <= meetT) return (t / meetT) * meetPos;
      if (t <= todayArriveT) return todayCarPos(t);
      return 1;
    }

    var state = { t: config.initialTime, playing: false, rafId: null, lastTs: null, destroyed: false };
    var preferSide = (typeof window !== 'undefined' && window.innerWidth >= 1080);

    var RW = 720, RH = 148, rPadL = 62, rPadR = 62, trackW = RW - rPadL - rPadR, trackY = 78;
    var SW = 720, SH = 236, sPadL = 62, sPadR = 26, sPadT = 24, sPadB = 34, plotW = SW - sPadL - sPadR, plotH = SH - sPadT - sPadB;

    function pToX(p) { return rPadL + p * trackW; }
    function tToSX(t) { return sPadL + (t / normalArriveT) * plotW; }
    function pToSY(p) { return sPadT + plotH - p * plotH; }

    var mx = pToX(meetPos);
    var mSX = tToSX(meetT), mSY = pToSY(meetPos);
    var normalHomeSX = tToSX(oneWay), normalHomeSY = pToSY(0);
    var todayEndSX = tToSX(todayArriveT), todayEndSY = pToSY(1);
    var normalEndSX = tToSX(normalArriveT), normalEndSY = pToSY(1);

    // 平时汽车虚线轨迹、今天汽车实线轨迹、工程师实线轨迹
    var polyNormalCar = tToSX(0) + ',' + pToSY(1) + ' ' + normalHomeSX + ',' + normalHomeSY + ' ' + normalEndSX + ',' + normalEndSY;
    var polyTodayCar = tToSX(0) + ',' + pToSY(1) + ' ' + mSX + ',' + mSY + ' ' + todayEndSX + ',' + todayEndSY;
    var polyManWalk = tToSX(0) + ',' + pToSY(0) + ' ' + mSX + ',' + mSY;
    // 底部被省掉的三角形区域（M点 → 平时8:00到家A → 平时回程经过M点8:15）
    var passMBackSX = tToSX(oneWay + halfSaved);
    var savedTriPts = mSX + ',' + mSY + ' ' + normalHomeSX + ',' + normalHomeSY + ' ' + passMBackSX + ',' + mSY;

    container.innerHTML = ''
      + '<div class="sim-card">'
      + '  <div class="sim-header">'
      + '    <div class="sim-title-group">'
      + '      <span class="sim-mode-badge">🚗 接送车中途相遇立刻掉头（真实物理演示）</span>'
      + '      <span class="sim-param-chip chip-gold">平时 8:00 到家 · 8:30 回单位</span>'
      + '      <span class="sim-param-chip chip-green">今天 7:45 途中上车 · 8:00 回单位（早到30分）</span>'
      + '    </div>'
      + '    <div class="sim-counters">'
      + '      <button type="button" class="sim-layout-btn" data-act="toggleLayout">' + (preferSide ? '↕ 切为上下堆叠' : '↔ 切为宽屏并排') + '</button>'
      + '    </div>'
      + '  </div>'
      + '  <div class="sim-controls-top">'
      + '    <div class="sim-btn-row">'
      + '      <button type="button" class="btn btn-primary btn-sm" data-act="pPlay">▶ 播放动画</button>'
      + '      <button type="button" class="btn btn-secondary btn-sm" data-jump-t="0">7:30 发车</button>'
      + '      <button type="button" class="btn btn-secondary btn-sm" data-jump-t="' + meetT + '">⭐ 7:45 途中上车掉头</button>'
      + '      <button type="button" class="btn btn-secondary btn-sm" data-jump-t="' + todayArriveT + '">8:00 今天已到单位</button>'
      + '      <button type="button" class="btn btn-secondary btn-sm" data-jump-t="' + normalArriveT + '">8:30 平时才到</button>'
      + '    </div>'
      + '    <input type="range" class="sim-slider" data-act="pScrub" min="0" max="600" value="' + Math.round(state.t * 10) + '">'
      + '  </div>'
      + '  <div class="sim-stage-grid' + (preferSide ? ' layout-side' : '') + '" data-bind="pGrid">'
      + '    <div class="sim-col-left">'
      + '      <div class="sim-track-wrap" style="margin-bottom:0;">'
      + '        <div class="sim-st-caption" style="padding:2px 6px 4px;">🛣️ 实景公路：注意汽车在 M 点接到人立刻掉头，根本没开到 A 家！</div>'
      + '        <svg class="sim-svg" viewBox="0 0 ' + RW + ' ' + RH + '" preserveAspectRatio="xMidYMid meet">'
      + '          <rect x="' + rPadL + '" y="' + (trackY - 12) + '" width="' + trackW + '" height="24" rx="12" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.5"/>'
      + '          <rect x="' + rPadL + '" y="' + (trackY - 12) + '" width="' + (mx - rPadL).toFixed(1) + '" height="24" rx="12" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="6 4"/>'
      + '          <text x="' + ((rPadL + mx) / 2).toFixed(1) + '" y="' + (trackY + 34) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#b45309">← 汽车少开的一来一回（省30分 = 单程15分）→</text>'
      + '          <line x1="' + mx.toFixed(1) + '" y1="' + (trackY - 22) + '" x2="' + mx.toFixed(1) + '" y2="' + (trackY + 20) + '" stroke="#16a34a" stroke-width="2" stroke-dasharray="4 3"/>'
      + '          <circle cx="' + mx.toFixed(1) + '" cy="' + trackY + '" r="6" fill="#16a34a" stroke="#fff" stroke-width="2"/>'
      + '          <text x="' + mx.toFixed(1) + '" y="' + (trackY - 26) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#15803d">M 上车掉头点 (7:45)</text>'
      + '          <g><circle cx="' + rPadL + '" cy="' + trackY + '" r="18" fill="#1d4ed8"/><text x="' + rPadL + '" y="' + (trackY + 4) + '" text-anchor="middle" fill="#fff" font-size="12" font-weight="800">A家</text></g>'
      + '          <g><circle cx="' + (RW - rPadR) + '" cy="' + trackY + '" r="18" fill="#dc2626"/><text x="' + (RW - rPadR) + '" y="' + (trackY + 4) + '" text-anchor="middle" fill="#fff" font-size="12" font-weight="800">B单位</text></g>'
      + '          <g data-bind="pNormalCar" opacity="0.45"><rect x="-36" y="16" width="72" height="20" rx="10" fill="#64748b"/><text x="0" y="30" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="700">平时车(影)</text></g>'
      + '          <g data-bind="pMan"><rect x="-34" y="-48" width="68" height="22" rx="11" fill="#2563eb" stroke="#fff" stroke-width="1.5"/><text x="0" y="-33" text-anchor="middle" fill="#fff" font-size="11" font-weight="700" data-bind="pManLbl">工程师 →</text><circle cx="0" cy="-14" r="5" fill="#2563eb" stroke="#fff" stroke-width="1.5"/></g>'
      + '          <g data-bind="pCar"><rect x="-42" y="-22" width="84" height="24" rx="12" fill="#e11d48" stroke="#fff" stroke-width="2"/><text x="0" y="-6" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="800" data-bind="pCarLbl">← 单位车</text></g>'
      + '        </svg>'
      + '      </div>'
      + '      <div class="st-live-explain" style="border:1px solid #e2e8f0;border-radius:10px;margin-top:0;" data-bind="pExplain"></div>'
      + '    </div>'
      + '    <div class="sim-col-right">'
      + '      <div class="sim-st-wrap" style="margin-bottom:0;">'
      + '        <div class="sim-st-caption" style="padding:2px 6px 4px;">📈 对称柳卡图：一眼看穿底部“省掉的 30 分钟小三角”！</div>'
      + '        <div class="st-legend-row">'
      + '          <span class="lg-item"><i class="lg-line" style="background:#94a3b8;"></i>平时汽车(8:00到家→8:30回单位)</span>'
      + '          <span class="lg-item"><i class="lg-line lg-red"></i>今天汽车(7:45在M掉头→8:00回单位)</span>'
      + '          <span class="lg-item"><i class="lg-line lg-blue"></i>工程师步行段</span>'
      + '        </div>'
      + '        <svg class="sim-svg" viewBox="0 0 ' + SW + ' ' + SH + '" preserveAspectRatio="xMidYMid meet">'
      + '          <polygon points="' + savedTriPts + '" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="4 3"/>'
      + '          <text x="' + normalHomeSX + '" y="' + (mSY + 28) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#b45309">少走的往返 = 30分</text>'
      + '          <text x="' + normalHomeSX + '" y="' + (mSY + 44) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#b45309">(左15分 + 右15分)</text>'
      + '          <line x1="' + sPadL + '" y1="' + sPadT + '" x2="' + sPadL + '" y2="' + (sPadT + plotH) + '" stroke="#475569" stroke-width="1.5"/>'
      + '          <line x1="' + sPadL + '" y1="' + (sPadT + plotH) + '" x2="' + (SW - sPadR) + '" y2="' + (sPadT + plotH) + '" stroke="#475569" stroke-width="1.5"/>'
      + '          <text x="' + (sPadL - 6) + '" y="' + (pToSY(1) + 4) + '" text-anchor="end" font-size="11" font-weight="700" fill="#dc2626">B单位</text>'
      + '          <text x="' + (sPadL - 6) + '" y="' + (pToSY(0) + 4) + '" text-anchor="end" font-size="11" font-weight="700" fill="#1d4ed8">A家</text>'
      + '          <text x="' + tToSX(0) + '" y="' + (SH - 10) + '" text-anchor="middle" font-size="11" fill="#64748b">7:30</text>'
      + '          <text x="' + mSX + '" y="' + (SH - 10) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#15803d">7:45</text>'
      + '          <text x="' + normalHomeSX + '" y="' + (SH - 10) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#1e293b">8:00</text>'
      + '          <text x="' + passMBackSX + '" y="' + (SH - 10) + '" text-anchor="middle" font-size="11" fill="#64748b">8:15</text>'
      + '          <text x="' + normalEndSX + '" y="' + (SH - 10) + '" text-anchor="middle" font-size="11" fill="#64748b">8:30</text>'
      + '          <polyline points="' + polyNormalCar + '" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="6 4"/>'
      + '          <polyline points="' + polyManWalk + '" fill="none" stroke="#2563eb" stroke-width="3"/>'
      + '          <polyline points="' + polyTodayCar + '" fill="none" stroke="#e11d48" stroke-width="3"/>'
      + '          <circle cx="' + mSX + '" cy="' + mSY + '" r="6" fill="#16a34a" stroke="#fff" stroke-width="2"/>'
      + '          <text x="' + mSX + '" y="' + (mSY - 10) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#15803d">7:45 遇车掉头!</text>'
      + '          <line data-bind="pScan" x1="' + mSX + '" y1="' + sPadT + '" x2="' + mSX + '" y2="' + (sPadT + plotH) + '" stroke="#0f172a" stroke-width="1.5" stroke-dasharray="3 3"/>'
      + '          <circle data-bind="pDotCar" cx="' + mSX + '" cy="' + mSY + '" r="5.5" fill="#e11d48" stroke="#fff" stroke-width="2"/>'
      + '          <circle data-bind="pDotMan" cx="' + mSX + '" cy="' + mSY + '" r="4.5" fill="#2563eb" stroke="#fff" stroke-width="1.5"/>'
      + '        </svg>'
      + '      </div>'
      + '    </div>'
      + '  </div>'
      + '</div>';

    var elCar = container.querySelector('[data-bind="pCar"]');
    var elCarLbl = container.querySelector('[data-bind="pCarLbl"]');
    var elMan = container.querySelector('[data-bind="pMan"]');
    var elNormalCar = container.querySelector('[data-bind="pNormalCar"]');
    var elScan = container.querySelector('[data-bind="pScan"]');
    var elDotCar = container.querySelector('[data-bind="pDotCar"]');
    var elDotMan = container.querySelector('[data-bind="pDotMan"]');
    var elExplain = container.querySelector('[data-bind="pExplain"]');
    var elGrid = container.querySelector('[data-bind="pGrid"]');
    var btnPlay = container.querySelector('[data-act="pPlay"]');
    var slider = container.querySelector('[data-act="pScrub"]');

    function renderP() {
      if (state.destroyed) return;
      var t = Math.max(0, Math.min(normalArriveT, state.t));
      var cp = todayCarPos(t);
      var mp = manPos(t);
      var np = normalCarPos(t);

      elCar.setAttribute('transform', 'translate(' + pToX(cp).toFixed(1) + ', ' + trackY + ')');
      elNormalCar.setAttribute('transform', 'translate(' + pToX(np).toFixed(1) + ', ' + trackY + ')');
      if (t < meetT - 0.1) {
        elMan.style.display = '';
        elMan.setAttribute('transform', 'translate(' + pToX(mp).toFixed(1) + ', ' + trackY + ')');
        elCarLbl.textContent = '← 单位车';
        elExplain.innerHTML = '🚶 <b>' + fmtClock(t) + '（相遇前）：</b>工程师从 A 家步行走向单位，汽车 7:30 从 B 单位出发来接他，两人正面对面靠近！';
      } else if (Math.abs(t - meetT) <= 0.6) {
        elMan.style.display = 'none';
        elCarLbl.textContent = '🚗 载人掉头→';
        elExplain.innerHTML = '⭐ <b>7:45 关键瞬间（中途 M 点上车掉头！）：</b>汽车根本<b>没有开到 A 家</b>，而是在半路 M 点接到工程师立刻掉头！省掉了从 M 到 A 家的一来一回（30 分钟），单程省 15 分钟 → 比平时 8:00 提前 15 分，即 <b>7:45</b>！';
      } else if (t < todayArriveT - 0.1) {
        elMan.style.display = 'none';
        elCarLbl.textContent = '🚗 载人回单位→';
        elExplain.innerHTML = '🚗 <b>' + fmtClock(t) + '（提前返程中）：</b>工程师已经上车一起往 B 单位开，而灰色“平时车(影)”此时还在往 A 家开（还没到 8:00）！';
      } else if (t <= todayArriveT + 1) {
        elMan.style.display = 'none';
        elCarLbl.textContent = '✅ 已到单位！';
        elExplain.innerHTML = '🎉 <b>8:00（今天已到单位！）：</b>今天 8:00 就到了 B 单位！看灰色“平时车(影)”此时才刚刚开到 A 家，还要再开 30 分钟（到 8:30）才能回单位——所以今天整整早到了 <b>30 分钟</b>！';
      } else {
        elMan.style.display = 'none';
        elCarLbl.textContent = '✅ 早已到单位';
        elExplain.innerHTML = '⏱ <b>' + fmtClock(t) + '（对比平时）：</b>今天车早在 8:00 就停在单位了，平时车直到 <b>8:30</b> 才回到单位！';
      }

      var sx = tToSX(t);
      elScan.setAttribute('x1', sx.toFixed(1));
      elScan.setAttribute('x2', sx.toFixed(1));
      elDotCar.setAttribute('cx', sx.toFixed(1));
      elDotCar.setAttribute('cy', pToSY(cp).toFixed(1));
      elDotMan.setAttribute('cx', sx.toFixed(1));
      elDotMan.setAttribute('cy', pToSY(mp).toFixed(1));

      slider.value = Math.round(t * 10);
      btnPlay.textContent = state.playing ? '⏸ 暂停' : '▶ 播放动画';
    }

    function tickP(ts) {
      if (state.destroyed || !state.playing) return;
      if (state.lastTs == null) state.lastTs = ts;
      var dt = Math.min(0.1, (ts - state.lastTs) / 1000);
      state.lastTs = ts;
      state.t += dt * 7;
      if (state.t >= normalArriveT) {
        state.t = normalArriveT;
        state.playing = false;
        renderP();
        return;
      }
      renderP();
      state.rafId = requestAnimationFrame(tickP);
    }

    container.addEventListener('click', function (e) {
      var jt = e.target.closest('[data-jump-t]');
      if (jt) {
        state.playing = false;
        if (state.rafId) cancelAnimationFrame(state.rafId);
        state.t = Number(jt.getAttribute('data-jump-t')) || 0;
        renderP();
        return;
      }
      var actEl = e.target.closest('[data-act]');
      if (!actEl) return;
      var act = actEl.getAttribute('data-act');
      if (act === 'pPlay') {
        if (state.playing) {
          state.playing = false;
          if (state.rafId) cancelAnimationFrame(state.rafId);
          renderP();
        } else {
          if (state.t >= normalArriveT - 0.5) state.t = 0;
          state.playing = true;
          state.lastTs = null;
          renderP();
          state.rafId = requestAnimationFrame(tickP);
        }
      } else if (act === 'toggleLayout' && elGrid) {
        var isSide = elGrid.classList.toggle('layout-side');
        actEl.textContent = isSide ? '↕ 切为上下堆叠' : '↔ 切为宽屏并排';
      }
    });

    slider.addEventListener('input', function () {
      state.playing = false;
      if (state.rafId) cancelAnimationFrame(state.rafId);
      state.t = Number(slider.value) / 10;
      renderP();
    });

    renderP();

    var api = {
      destroy: function () {
        state.destroyed = true;
        if (state.rafId) cancelAnimationFrame(state.rafId);
      }
    };
    activeInstances.push(api);
    return api;
  }

  /**
   * 通用分段轨迹双联模拟器 (mountPiecewiseSim)
   * 适用于：中途停留（水平横线）、中途掉头、追上后合体变速、两日对比、队伍往返等所有非标准行程题
   * cfg: {
   *   title, S, maxTime, unitDist, unitTime, startLabel, endLabel, clockBaseMin(可选),
   *   runner1: { name, color, waypoints: [{t, pos}, ...] },
   *   runner2: { name, color, waypoints: [{t, pos}, ...] },
   *   ghosts: [ { name, color, waypoints: [{t, pos}, ...] } ],
   *   milestones: [ { t, label, explain, color } ]
   * }
   */
  function mountPiecewiseSim(container, cfg) {
    var SM = global.SimMath;
    if (!container || !cfg || !SM) return null;

    var S = Number(cfg.S) || 100;
    var maxTime = Number(cfg.maxTime) || 10;
    var unitDist = cfg.unitDist || '千米';
    var unitTime = cfg.unitTime || '小时';
    var startLabel = cfg.startLabel || 'A';
    var endLabel = cfg.endLabel || 'B';
    var r1 = cfg.runner1;
    var r2 = cfg.runner2;
    var ghosts = cfg.ghosts || [];
    var milestones = cfg.milestones || [];

    function sampleWaypoints(wps, t) {
      if (!wps || wps.length === 0) return { pos: 0, dir: 0, waiting: false };
      if (t <= wps[0].t) return { pos: wps[0].pos, dir: 0, waiting: false };
      for (var i = 0; i < wps.length - 1; i++) {
        var a = wps[i], b = wps[i + 1];
        if (t <= b.t + 1e-7) {
          var dt = b.t - a.t;
          var frac = dt <= 1e-7 ? 1 : Math.max(0, Math.min(1, (t - a.t) / dt));
          var pos = a.pos + (b.pos - a.pos) * frac;
          var diff = b.pos - a.pos;
          var waiting = Math.abs(diff) <= 1e-6;
          return { pos: pos, dir: waiting ? 0 : (diff > 0 ? 1 : -1), waiting: waiting };
        }
      }
      var last = wps[wps.length - 1];
      return { pos: last.pos, dir: 0, waiting: true };
    }

    function fmtT(t) {
      if (cfg.clockBaseMin != null) {
        var tot = Math.round(cfg.clockBaseMin + t);
        var h = Math.floor(tot / 60);
        var m = tot % 60;
        return h + ':' + (m < 10 ? ('0' + m) : m);
      }
      return SM.fmtNum(t) + ' ' + unitTime;
    }

    var state = { t: Number(cfg.initialTime) || 0, playing: false, rafId: null, lastTs: null, destroyed: false };
    var preferSide = (typeof window !== 'undefined' && window.innerWidth >= 1080);

    var RW = 720, RH = 136, rPadL = 62, rPadR = 62, trackW = RW - rPadL - rPadR, trackY = 74;
    var SW = 720, SH = 236, sPadL = 62, sPadR = 26, sPadT = 24, sPadB = 34, plotW = SW - sPadL - sPadR, plotH = SH - sPadT - sPadB;

    function pToX(p) { return rPadL + (p / S) * trackW; }
    function tToSX(t) { return sPadL + (t / maxTime) * plotW; }
    function pToSY(p) { return sPadT + plotH - (p / S) * plotH; }

    function wpsToPoly(wps) {
      return wps.map(function (pt) { return tToSX(pt.t).toFixed(1) + ',' + pToSY(pt.pos).toFixed(1); }).join(' ');
    }
    function clipWps(wps, curT, curPos) {
      var out = [];
      for (var i = 0; i < wps.length; i++) {
        if (wps[i].t <= curT + 1e-6) out.push(tToSX(wps[i].t).toFixed(1) + ',' + pToSY(wps[i].pos).toFixed(1));
        else break;
      }
      out.push(tToSX(curT).toFixed(1) + ',' + pToSY(curPos).toFixed(1));
      return out.join(' ');
    }

    var divCount = 4;
    var trackTicks = '';
    for (var i = 0; i <= divCount; i++) {
      var f = i / divCount;
      var tx = rPadL + f * trackW;
      trackTicks += '<line x1="' + tx.toFixed(1) + '" y1="' + (trackY - 6) + '" x2="' + tx.toFixed(1) + '" y2="' + (trackY + 6) + '" stroke="#94a3b8" stroke-width="1.5"/>';
      trackTicks += '<text x="' + tx.toFixed(1) + '" y="' + (trackY + 23) + '" text-anchor="middle" font-size="11" fill="#64748b">' + SM.fmtNum(f * S) + '</text>';
    }

    var stGrid = '';
    for (var gi = 0; gi <= divCount; gi++) {
      var gf = gi / divCount;
      var gy = pToSY(gf * S);
      stGrid += '<line x1="' + sPadL + '" y1="' + gy.toFixed(1) + '" x2="' + (SW - sPadR) + '" y2="' + gy.toFixed(1) + '" stroke="#e2e8f0" stroke-dasharray="4 4"/>';
      if (gi === 0 || gi === divCount || gi === 2) {
        var yl = gi === 0 ? startLabel : (gi === divCount ? endLabel : SM.fmtNum(gf * S));
        stGrid += '<text x="' + (sPadL - 8) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#475569">' + escapeHtml(yl) + '</text>';
      }
    }
    for (var ti = 0; ti <= 4; ti++) {
      var tt = (ti / 4) * maxTime;
      var sx = tToSX(tt);
      stGrid += '<line x1="' + sx.toFixed(1) + '" y1="' + sPadT + '" x2="' + sx.toFixed(1) + '" y2="' + (sPadT + plotH) + '" stroke="#f1f5f9"/>';
      stGrid += '<text x="' + sx.toFixed(1) + '" y="' + (SH - 10) + '" text-anchor="middle" font-size="11" fill="#64748b">' + escapeHtml(fmtT(tt)) + '</text>';
    }

    var ghostsSvg = ghosts.map(function (g) {
      return '<polyline points="' + wpsToPoly(g.waypoints) + '" fill="none" stroke="' + (g.color || '#94a3b8') + '" stroke-width="2" stroke-dasharray="5 4"/>';
    }).join('');

    var msDotsSvg = milestones.map(function (ms) {
      var sp = sampleWaypoints(r1.waypoints, ms.t);
      var cx = tToSX(ms.t), cy = pToSY(ms.pos != null ? ms.pos : sp.pos);
      var col = ms.color || '#16a34a';
      return '<g data-pw-jump="' + ms.t + '" style="cursor:pointer;">'
        + '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="5.5" fill="' + col + '" stroke="#fff" stroke-width="2"/>'
        + '<text x="' + cx.toFixed(1) + '" y="' + (cy < sPadT + 20 ? (cy + 16) : (cy - 9)).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="' + col + '">' + escapeHtml(ms.short || ms.label) + '</text>'
        + '</g>';
    }).join('');

    var msBtns = milestones.map(function (ms) {
      return '<button type="button" class="ev-pill ev-pill-meet" data-pw-jump="' + ms.t + '">' + escapeHtml(ms.label) + '</button>';
    }).join('');

    container.innerHTML = ''
      + '<div class="sim-card">'
      + '  <div class="sim-header">'
      + '    <div class="sim-title-group">'
      + '      <span class="sim-mode-badge">🎬 ' + escapeHtml(cfg.title || '真实物理分段轨迹演示') + '</span>'
      + '      <span class="sim-param-chip">全程 ' + SM.fmtNum(S) + ' ' + escapeHtml(unitDist) + '</span>'
      + '      <span class="sim-param-chip chip-blue">' + escapeHtml(r1.name) + '</span>'
      + '      <span class="sim-param-chip chip-red">' + escapeHtml(r2.name) + '</span>'
      + '    </div>'
      + '    <div class="sim-counters">'
      + '      <button type="button" class="sim-layout-btn" data-act="toggleLayout">' + (preferSide ? '↕ 切为上下堆叠' : '↔ 切为宽屏并排') + '</button>'
      + '    </div>'
      + '  </div>'
      + '  <div class="sim-controls-top">'
      + '    <div class="sim-btn-row">'
      + '      <button type="button" class="btn btn-primary btn-sm" data-act="pwPlay">▶ 播放动画</button>'
      + '      <button type="button" class="btn btn-secondary btn-sm" data-act="pwReset">↺ 重置</button>'
      + '    </div>'
      + '    <input type="range" class="sim-slider" data-act="pwScrub" min="0" max="1000" value="0">'
      + '  </div>'
      + '  <div class="sim-stage-grid' + (preferSide ? ' layout-side' : '') + '" data-bind="pwGrid">'
      + '    <div class="sim-col-left">'
      + '      <div class="sim-track-wrap" style="margin-bottom:0;">'
      + '        <div class="sim-st-caption" style="padding:2px 6px 4px;">🛣️ 实景跑道（严格按真实停留/掉头/变速轨迹运动）</div>'
      + '        <svg class="sim-svg" viewBox="0 0 ' + RW + ' ' + RH + '" preserveAspectRatio="xMidYMid meet">'
      + '          <rect x="' + rPadL + '" y="' + (trackY - 12) + '" width="' + trackW + '" height="24" rx="12" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.5"/>'
      + '          <line x1="' + rPadL + '" y1="' + trackY + '" x2="' + (RW - rPadR) + '" y2="' + trackY + '" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="8 6"/>'
      +            trackTicks
      + '          <g><circle cx="' + rPadL + '" cy="' + trackY + '" r="17" fill="#1d4ed8"/><text x="' + rPadL + '" y="' + (trackY + 4) + '" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="800">' + escapeHtml(startLabel) + '</text></g>'
      + '          <g><circle cx="' + (RW - rPadR) + '" cy="' + trackY + '" r="17" fill="#dc2626"/><text x="' + (RW - rPadR) + '" y="' + (trackY + 4) + '" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="800">' + escapeHtml(endLabel) + '</text></g>'
      + '          <g data-bind="pwR1" transform="translate(' + rPadL + ', ' + (trackY - 28) + ')">'
      + '            <rect x="-40" y="-22" width="80" height="24" rx="12" fill="#2563eb" stroke="#fff" stroke-width="2"/>'
      + '            <text x="0" y="-6" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700" data-bind="pwR1Lbl">' + escapeHtml(r1.name) + '</text>'
      + '            <circle cx="0" cy="14" r="5.5" fill="#2563eb" stroke="#fff" stroke-width="2"/>'
      + '          </g>'
      + '          <g data-bind="pwR2" transform="translate(' + rPadL + ', ' + (trackY + 28) + ')">'
      + '            <circle cx="0" cy="-14" r="5.5" fill="#e11d48" stroke="#fff" stroke-width="2"/>'
      + '            <rect x="-40" y="-2" width="80" height="24" rx="12" fill="#e11d48" stroke="#fff" stroke-width="2"/>'
      + '            <text x="0" y="14" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="700" data-bind="pwR2Lbl">' + escapeHtml(r2.name) + '</text>'
      + '          </g>'
      + '        </svg>'
      + '      </div>'
      + '      <div class="st-live-explain" style="border:1px solid #e2e8f0;border-radius:10px;margin-top:0;" data-bind="pwExplain"></div>'
      + '      <div class="sim-event-pills">' + msBtns + '</div>'
      + '    </div>'
      + '    <div class="sim-col-right">'
      + '      <div class="sim-st-wrap" style="margin-bottom:0;">'
      + '        <div class="sim-st-caption" style="padding:2px 6px 4px;">📈 真实分段柳卡图（水平横线 = 原地停留；折角 = 掉头或变速）</div>'
      + '        <div class="st-legend-row">'
      + '          <span class="lg-item"><i class="lg-line lg-blue"></i>' + escapeHtml(r1.name) + '</span>'
      + '          <span class="lg-item"><i class="lg-line lg-red"></i>' + escapeHtml(r2.name) + '</span>'
      + ghosts.map(function (g) { return '<span class="lg-item"><i class="lg-line" style="background:' + (g.color || '#94a3b8') + ';"></i>' + escapeHtml(g.name) + '(虚线)</span>'; }).join('')
      + '        </div>'
      + '        <svg class="sim-svg" viewBox="0 0 ' + SW + ' ' + SH + '" preserveAspectRatio="xMidYMid meet">'
      +            stGrid
      + '          <line x1="' + sPadL + '" y1="' + sPadT + '" x2="' + sPadL + '" y2="' + (sPadT + plotH) + '" stroke="#475569" stroke-width="1.5"/>'
      + '          <line x1="' + sPadL + '" y1="' + (sPadT + plotH) + '" x2="' + (SW - sPadR) + '" y2="' + (sPadT + plotH) + '" stroke="#475569" stroke-width="1.5"/>'
      +            ghostsSvg
      + '          <polyline points="' + wpsToPoly(r1.waypoints) + '" fill="none" stroke="#93c5fd" stroke-width="2" stroke-dasharray="4 3"/>'
      + '          <polyline points="' + wpsToPoly(r2.waypoints) + '" fill="none" stroke="#fda4af" stroke-width="2" stroke-dasharray="4 3"/>'
      + '          <polyline data-bind="pwP1" points="" fill="none" stroke="#2563eb" stroke-width="3"/>'
      + '          <polyline data-bind="pwP2" points="" fill="none" stroke="#e11d48" stroke-width="3"/>'
      + '          <line data-bind="pwScan" x1="' + sPadL + '" y1="' + sPadT + '" x2="' + sPadL + '" y2="' + (sPadT + plotH) + '" stroke="#0f172a" stroke-width="1.5" stroke-dasharray="3 3"/>'
      +            msDotsSvg
      + '          <circle data-bind="pwD1" cx="' + sPadL + '" cy="' + pToSY(0) + '" r="5" fill="#2563eb" stroke="#fff" stroke-width="2"/>'
      + '          <circle data-bind="pwD2" cx="' + sPadL + '" cy="' + pToSY(0) + '" r="5" fill="#e11d48" stroke="#fff" stroke-width="2"/>'
      + '        </svg>'
      + '      </div>'
      + '    </div>'
      + '  </div>'
      + '</div>';

    var elR1 = container.querySelector('[data-bind="pwR1"]');
    var elR2 = container.querySelector('[data-bind="pwR2"]');
    var elR1Lbl = container.querySelector('[data-bind="pwR1Lbl"]');
    var elR2Lbl = container.querySelector('[data-bind="pwR2Lbl"]');
    var elP1 = container.querySelector('[data-bind="pwP1"]');
    var elP2 = container.querySelector('[data-bind="pwP2"]');
    var elScan = container.querySelector('[data-bind="pwScan"]');
    var elD1 = container.querySelector('[data-bind="pwD1"]');
    var elD2 = container.querySelector('[data-bind="pwD2"]');
    var elExp = container.querySelector('[data-bind="pwExplain"]');
    var elGrid = container.querySelector('[data-bind="pwGrid"]');
    var btnPlay = container.querySelector('[data-act="pwPlay"]');
    var slider = container.querySelector('[data-act="pwScrub"]');

    function renderPW() {
      if (state.destroyed) return;
      var t = Math.max(0, Math.min(maxTime, state.t));
      var s1 = sampleWaypoints(r1.waypoints, t);
      var s2 = sampleWaypoints(r2.waypoints, t);

      elR1.setAttribute('transform', 'translate(' + pToX(s1.pos).toFixed(1) + ', ' + (trackY - 28) + ')');
      elR2.setAttribute('transform', 'translate(' + pToX(s2.pos).toFixed(1) + ', ' + (trackY + 28) + ')');
      elR1Lbl.textContent = s1.waiting ? (r1.name + ' ⏸') : (s1.dir > 0 ? (r1.name + ' →') : ('← ' + r1.name));
      elR2Lbl.textContent = s2.waiting ? (r2.name + ' ⏸') : (s2.dir > 0 ? (r2.name + ' →') : ('← ' + r2.name));

      var sx = tToSX(t);
      elScan.setAttribute('x1', sx.toFixed(1));
      elScan.setAttribute('x2', sx.toFixed(1));
      elP1.setAttribute('points', clipWps(r1.waypoints, t, s1.pos));
      elP2.setAttribute('points', clipWps(r2.waypoints, t, s2.pos));
      elD1.setAttribute('cx', sx.toFixed(1));
      elD1.setAttribute('cy', pToSY(s1.pos).toFixed(1));
      elD2.setAttribute('cx', sx.toFixed(1));
      elD2.setAttribute('cy', pToSY(s2.pos).toFixed(1));

      var hit = milestones.find(function (m) { return Math.abs(m.t - t) <= maxTime * 0.025; });
      if (hit && hit.explain) {
        elExp.innerHTML = '⭐ <b>' + escapeHtml(hit.label) + '：</b>' + escapeHtml(hit.explain);
      } else {
        elExp.innerHTML = '🔍 <b>当前时刻 ' + escapeHtml(fmtT(t)) + '：</b>'
          + escapeHtml(r1.name) + '位于 ' + SM.fmtNum(s1.pos) + ' ' + escapeHtml(unitDist) + (s1.waiting ? '（停留/等待中）' : '') + '；'
          + escapeHtml(r2.name) + '位于 ' + SM.fmtNum(s2.pos) + ' ' + escapeHtml(unitDist) + (s2.waiting ? '（停留/等待中）' : '') + '。';
      }

      slider.value = Math.round((t / maxTime) * 1000);
      btnPlay.textContent = state.playing ? '⏸ 暂停' : '▶ 播放动画';
      container.querySelectorAll('[data-pw-jump]').forEach(function (b) {
        if (b.classList.contains('ev-pill')) {
          b.classList.toggle('active', Math.abs(Number(b.getAttribute('data-pw-jump')) - t) <= maxTime * 0.02);
        }
      });
    }

    function tickPW(ts) {
      if (state.destroyed || !state.playing) return;
      if (state.lastTs == null) state.lastTs = ts;
      var dt = Math.min(0.1, (ts - state.lastTs) / 1000);
      state.lastTs = ts;
      state.t += (dt / 8) * maxTime;
      if (state.t >= maxTime) {
        state.t = maxTime;
        state.playing = false;
        renderPW();
        return;
      }
      renderPW();
      state.rafId = requestAnimationFrame(tickPW);
    }

    container.addEventListener('click', function (e) {
      var jp = e.target.closest('[data-pw-jump]');
      if (jp) {
        state.playing = false;
        if (state.rafId) cancelAnimationFrame(state.rafId);
        state.t = Number(jp.getAttribute('data-pw-jump')) || 0;
        renderPW();
        return;
      }
      var actEl = e.target.closest('[data-act]');
      if (!actEl) return;
      var act = actEl.getAttribute('data-act');
      if (act === 'pwPlay') {
        if (state.playing) {
          state.playing = false;
          if (state.rafId) cancelAnimationFrame(state.rafId);
          renderPW();
        } else {
          if (state.t >= maxTime - 1e-4) state.t = 0;
          state.playing = true;
          state.lastTs = null;
          renderPW();
          state.rafId = requestAnimationFrame(tickPW);
        }
      } else if (act === 'pwReset') {
        state.playing = false;
        if (state.rafId) cancelAnimationFrame(state.rafId);
        state.t = 0;
        renderPW();
      } else if (act === 'toggleLayout' && elGrid) {
        var isSide = elGrid.classList.toggle('layout-side');
        actEl.textContent = isSide ? '↕ 切为上下堆叠' : '↔ 切为宽屏并排';
      }
    });

    slider.addEventListener('input', function () {
      state.playing = false;
      if (state.rafId) cancelAnimationFrame(state.rafId);
      state.t = (Number(slider.value) / 1000) * maxTime;
      renderPW();
    });

    renderPW();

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
    mountPickupSim: mountPickupSim,
    mountPiecewiseSim: mountPiecewiseSim,
    destroyAll: destroyAll
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SimView;
  } else {
    global.SimView = SimView;
  }
})(typeof window !== 'undefined' ? window : globalThis);
