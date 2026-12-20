/* ==========================================================================
   排列组合小大师 - 互动计数可视化渲染引擎 (comb_view.js)
   5 大可视化组件：
   1. mountSlotCompare   : 有序 A vs 无序 C 槽位对比与样本列举
   2. mountParallelGeo   : 平行线点阵 SVG 交互画板（点击任意 3 点实时测共线）
   3. mountLexVisualizer : 字典序逐位锁定 + “0 的回归”高亮表
   4. mountZeroRepeat    : 含 0 与重复数字占位/消序分步演示
   5. mountDrawerAssign  : 双维度分组分配（4色5数 2+1+1+1 / 奇偶与余数抽屉）
   ========================================================================== */
(function (global) {
  'use strict';

  var CombMath = global.CombMath;
  var AudioFX = global.AudioFX;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function destroyAll() {
    // 预留统一清理接口，与主控架构保持一致
  }

  /* ---------- 1. 有序 A vs 无序 C 槽位对比器 ---------- */
  function mountSlotCompare(container, cfg) {
    var n = Math.max(2, Math.min(12, Number(cfg.n) || 5));
    var m = Math.max(1, Math.min(n, Number(cfg.m) || 3));
    var labels = cfg.labels || ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸', '子', '丑'].slice(0, n);
    var slotNames = cfg.slotNames || Array.from({ length: m }, function (_, i) { return '位置 ' + (i + 1); });

    var pVal = CombMath.perm(n, m);
    var cVal = CombMath.comb(n, m);
    var fVal = CombMath.fact(m);
    var samples = CombMath.samplePermAndComb(labels, m, 24);

    var pSlots = slotNames.map(function (name, i) {
      return '<div class="slot-card">' + (n - i) + ' 种<small>' + esc(name) + '</small></div>';
    }).join('');

    var cSlots = '<div class="slot-card comb-card">' + n + ' 选 ' + m + '<small>不看先后顺序</small></div>'
      + '<div class="slot-card comb-card">÷ ' + fVal + '<small>消去内部 ' + m + '! 顺序</small></div>';

    var pChips = samples.perms.map(function (s, idx) {
      return '<span class="sample-chip ' + (idx < fVal ? 'hl' : '') + '">' + esc(s) + '</span>';
    }).join('') + (pVal > samples.perms.length ? '<span class="sample-chip">… 共 ' + pVal + ' 种</span>' : '');

    var cChips = samples.combs.map(function (s, idx) {
      return '<span class="sample-chip ' + (idx === 0 ? 'hl' : '') + '">' + esc(s) + '</span>';
    }).join('') + (cVal > samples.combs.length ? '<span class="sample-chip">… 共 ' + cVal + ' 种</span>' : '');

    container.innerHTML = ''
      + '<div class="sim-box">'
      + '  <div class="sim-guide-bar">🔍 <b>图解导读：</b>左侧看“交换位置会变吗？”（如早/中/晚值日、往返车票 → 变了，用 <b>A</b>）；右侧看“换顺序算同一种吗？”（如选比赛队员、握手 → 没变，用 <b>C</b>）。黄色高亮是同一组元素的全部内部排法！</div>'
      + '  <div class="slot-stage">'
      + '    <div class="slot-panel">'
      + '      <h4><span>📌 有序排列 A(' + n + ', ' + m + ')</span><span class="tag tag-blue">= ' + pVal + ' 种</span></h4>'
      + '      <div class="slot-row">' + pSlots + '</div>'
      + '      <div style="font-size:12.5px;color:var(--ink-secondary);">同一组元素调换顺序算<strong>不同</strong>结果（高亮的 ' + fVal + ' 个其实是同一批人）：</div>'
      + '      <div class="sample-chips">' + pChips + '</div>'
      + '    </div>'
      + '    <div class="slot-panel">'
      + '      <h4><span>🧺 无序组合 C(' + n + ', ' + m + ')</span><span class="tag tag-green">= ' + cVal + ' 种</span></h4>'
      + '      <div class="slot-row">' + cSlots + '</div>'
      + '      <div style="font-size:12.5px;color:var(--ink-secondary);">把内部 ' + fVal + ' 种顺序合并成 1 组：<b>C(' + n + ',' + m + ') = A(' + n + ',' + m + ') ÷ A(' + m + ',' + m + ')</b></div>'
      + '      <div class="sample-chips">' + cChips + '</div>'
      + '    </div>'
      + '  </div>'
      + '  <div class="sim-banner">💡 核心换算桥：A(' + n + ', ' + m + ') = C(' + n + ', ' + m + ') × A(' + m + ', ' + m + ') ⇒ ' + pVal + ' = ' + cVal + ' × ' + fVal + '（先选出来，再排排队！）</div>'
      + '</div>';
  }

  /* ---------- 2. 平行线几何点阵 SVG 交互画板 ---------- */
  function mountParallelGeo(container, cfg) {
    var topN = Math.max(2, Math.min(10, Number(cfg.topN) || 7));
    var botN = Math.max(2, Math.min(10, Number(cfg.botN) || 5));
    var info = CombMath.parallelLineTriangles(topN, botN);

    var pts = [];
    var W = 620, H = 190;
    var padX = 56;
    function addRow(count, y, rowTag, prefix) {
      var span = W - padX * 2;
      for (var i = 0; i < count; i++) {
        var x = count === 1 ? W / 2 : padX + (span * i) / (count - 1);
        pts.push({ id: prefix + (i + 1), row: rowTag, x: Math.round(x), y: y });
      }
    }
    addRow(topN, 52, 'top', 'A');
    addRow(botN, 142, 'bot', 'B');

    var selected = cfg.initialSelected || [0, 1, topN]; // 默认选上2下1构成合法三角形

    function renderGeo() {
      var selPts = selected.map(function (idx) { return pts[idx]; }).filter(Boolean);
      var shapeHtml = '';
      var verdictHtml = '👆 请点击图中任意 <strong>3 个点</strong>，亲自测试能不能连成三角形！';

      if (selPts.length === 3) {
        var allSameRow = (selPts[0].row === selPts[1].row && selPts[1].row === selPts[2].row);
        if (allSameRow) {
          var xs = selPts.map(function (p) { return p.x; }).sort(function (a, b) { return a - b; });
          shapeHtml = '<line x1="' + xs[0] + '" y1="' + selPts[0].y + '" x2="' + xs[2] + '" y2="' + selPts[0].y + '" stroke="#e11d48" stroke-width="5" stroke-dasharray="6 4"/>';
          verdictHtml = '❌ <b>三点共线！</b>你选的 3 个点都在同一条直线上，压扁成一条线段，<strong>不能</strong>组成三角形——这就是排除法要减掉的非法情况！';
        } else {
          var pStr = selPts.map(function (p) { return p.x + ',' + p.y; }).join(' ');
          shapeHtml = '<polygon points="' + pStr + '" fill="rgba(37,99,235,0.18)" stroke="#1d4ed8" stroke-width="3"/>';
          var topCnt = selPts.filter(function (p) { return p.row === 'top'; }).length;
          verdictHtml = '✅ <b>成功连出合法三角形！</b>当前组合是 <strong>上 ' + topCnt + ' 下 ' + (3 - topCnt) + '</strong>，不共线！';
        }
      }

      var ptsHtml = pts.map(function (p, idx) {
        var isSel = selected.indexOf(idx) !== -1;
        var fill = isSel ? '#d97706' : (p.row === 'top' ? '#2563eb' : '#0f766e');
        return '<g class="geo-pt-g" data-pt-idx="' + idx + '" style="cursor:pointer;">'
          + '<circle class="geo-pt" cx="' + p.x + '" cy="' + p.y + '" r="' + (isSel ? 10 : 7.5) + '" fill="' + fill + '" stroke="#fff" stroke-width="2.5"/>'
          + '<text x="' + p.x + '" y="' + (p.row === 'top' ? p.y - 16 : p.y + 24) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#334155">' + p.id + '</text>'
          + '</g>';
      }).join('');

      container.innerHTML = ''
        + '<div class="sim-box">'
        + '  <div class="sim-guide-bar">📐 <b>动手画三角形：</b>上直线有 <b>' + topN + '</b> 个点，下直线有 <b>' + botN + '</b> 个点（共 ' + info.totalPts + ' 点）。点击任意 3 个点，看看“选在同一条线上”会发生什么！</div>'
        + '  <div class="geo-svg-wrap">'
        + '    <svg viewBox="0 0 ' + W + ' ' + H + '">'
        + '      <line x1="24" y1="52" x2="' + (W - 24) + '" y2="52" stroke="#cbd5e1" stroke-width="2.5"/>'
        + '      <line x1="24" y1="142" x2="' + (W - 24) + '" y2="142" stroke="#cbd5e1" stroke-width="2.5"/>'
        + shapeHtml
        + ptsHtml
        + '    </svg>'
        + '    <div style="margin-top:8px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">'
        + '      <button class="btn btn-secondary btn-sm" data-geo-demo="valid21">演示：上2下1（合法）</button>'
        + '      <button class="btn btn-secondary btn-sm" data-geo-demo="valid12">演示：上1下2（合法）</button>'
        + '      <button class="btn btn-secondary btn-sm" data-geo-demo="invalid">演示：同线3点（非法共线）</button>'
        + '    </div>'
        + '  </div>'
        + '  <div class="sim-banner">' + verdictHtml + '</div>'
        + '  <div class="geo-stat-grid">'
        + '    <div class="geo-stat">🥋 方法一：排除法（整体 − 共线）<b>C(' + info.totalPts + ',3) − C(' + topN + ',3) − C(' + botN + ',3) = ' + info.allTri + ' − ' + info.badTop + ' − ' + info.badBot + ' = ' + info.byExclude + '</b></div>'
        + '    <div class="geo-stat">🧮 方法二：分类法（上2下1 + 上1下2）<b>C(' + topN + ',2)×C(' + botN + ',1) + C(' + topN + ',1)×C(' + botN + ',2) = ' + info.top2Bot1 + ' + ' + info.top1Bot2 + ' = ' + info.byClassify + '</b></div>'
        + '  </div>'
        + '</div>';

      container.querySelectorAll('[data-pt-idx]').forEach(function (el) {
        el.onclick = function () {
          var idx = Number(el.getAttribute('data-pt-idx'));
          if (AudioFX) AudioFX.pop();
          var pos = selected.indexOf(idx);
          if (pos !== -1) selected.splice(pos, 1);
          else {
            if (selected.length >= 3) selected.shift();
            selected.push(idx);
          }
          renderGeo();
        };
      });

      container.querySelectorAll('[data-geo-demo]').forEach(function (btn) {
        btn.onclick = function () {
          var mode = btn.getAttribute('data-geo-demo');
          if (AudioFX) AudioFX.click();
          if (mode === 'valid21') selected = [0, 1, topN];
          else if (mode === 'valid12') selected = [0, topN, topN + 1];
          else selected = [0, 1, Math.min(2, topN - 1)];
          renderGeo();
        };
      });
    }

    renderGeo();
  }

  /* ---------- 3. 字典序逐位锁定演示器（专治“0 的回归”） ---------- */
  function mountLexVisualizer(container, cfg) {
    var pool = cfg.pool || [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    var targetStr = String(cfg.target || '5687');
    var res = CombMath.lexRank(pool, targetStr);
    var highlightStep = cfg.highlightStep != null ? cfg.highlightStep : -1;

    var rowsHtml = res.steps.map(function (st, idx) {
      var boxes = '';
      for (var p = 0; p < res.targetStr.length; p++) {
        if (p < idx) {
          boxes += '<span class="d-box d-fixed">' + st.fixedPrefix[p] + '</span>';
        } else if (p === idx) {
          var rngText = st.smallerChoices.length > 0 ? st.smallerChoices.join(',') : '无';
          boxes += '<span class="d-box d-range">' + esc(rngText) + '</span>';
        } else {
          boxes += '<span class="d-box d-free">_</span>';
        }
      }
      var formula = st.choiceCount === 0
        ? '0 个'
        : (st.remSlots === 0
            ? (st.choiceCount + ' 个')
            : (st.choiceCount + ' × A(' + st.remPoolCount + ', ' + st.remSlots + ') = ' + st.choiceCount + ' × ' + st.perChoice + ' = ' + st.count));
      var zeroTag = st.zeroReturned ? '<span class="zero-pill">🔥 0回归！剩 ' + st.remPoolCount + ' 个数</span>' : '';
      var trStyle = (highlightStep === idx) ? 'style="background:#fef9c3;"' : '';
      return '<tr ' + trStyle + '>'
        + '<td>第 ' + (idx + 1) + ' 步</td>'
        + '<td><div class="digit-boxes">' + boxes + '</div>' + zeroTag + '</td>'
        + '<td>比 ' + st.curDigit + ' 小且未用：<b>' + st.choiceCount + '</b> 种</td>'
        + '<td><b>' + formula + '</b></td>'
        + '</tr>';
    }).join('');

    var targetBoxes = res.targetStr.split('').map(function (ch) {
      return '<span class="d-box d-fixed">' + esc(ch) + '</span>';
    }).join('');

    container.innerHTML = ''
      + '<div class="sim-box">'
      + '  <div class="sim-guide-bar">🔢 <b>数字池：</b>{' + res.pool.join(', ') + '}（共 <b>' + res.pool.length + '</b> 个数字' + (res.hasZero ? '，<strong>含 0！首位不能为 0，但低位 0 立即回归</strong>' : '，不含 0') + '）｜目标数：<b>' + esc(res.targetStr) + '</b></div>'
      + '  <table class="lex-table">'
      + '    <thead><tr><th>步骤</th><th>位值锁位图（蓝=已锁定，黄=比目标小，灰=任意排）</th><th>当前位可选</th><th>比目标小的个数</th></tr></thead>'
      + '    <tbody>'
      + rowsHtml
      + '      <tr class="lex-target"><td>最后 +1</td><td><div class="digit-boxes">' + targetBoxes + '</div> 目标数本身</td><td>占 1 位</td><td><b>+ 1</b></td></tr>'
      + '    </tbody>'
      + '  </table>'
      + '  <div class="sim-banner">🏆 汇总排名：前面共有 ' + res.smallerTotal + ' 个更小的数，所以 <b>' + esc(res.targetStr) + '</b> 是从小到大的第 <b>' + res.rank + '</b> 个数！（全部共 ' + res.totalPossible + ' 个数）</div>'
      + '</div>';
  }

  /* ---------- 4. 含 0 与重复元素占位/消序演示器 ---------- */
  function mountZeroRepeat(container, cfg) {
    var counts = cfg.counts || { '0': 2, '1': 1, '2': 1, '5': 1 };
    var res = CombMath.multisetNumberCount(counts);

    var slotsHtml = Array.from({ length: res.totalLen }, function (_, i) {
      var isFirst = (i === 0);
      return '<div class="slot-card ' + (isFirst && res.zeroCount > 0 ? 'zero-card' : '') + '">'
        + (isFirst ? '最高位' : ('第 ' + (i + 1) + ' 位'))
        + '<small>' + (isFirst && res.zeroCount > 0 ? '🚫 禁填 0' : '✅ 可填任意') + '</small>'
        + '</div>';
    }).join('');

    var stepRows = res.steps.map(function (st, idx) {
      return '<tr>'
        + '<td>第 ' + (idx + 1) + ' 步：安排 <b>' + st.count + ' 个数字 ' + st.digit + '</b></td>'
        + '<td>' + esc(st.note) + '（从 ' + st.fromSlots + ' 个空位选 ' + st.count + ' 个）</td>'
        + '<td><b>C(' + st.fromSlots + ', ' + st.count + ') = ' + st.ways + '</b></td>'
        + '</tr>';
    }).join('');

    var expr = res.steps.map(function (st) { return 'C(' + st.fromSlots + ',' + st.count + ')'; }).join(' × ');

    container.innerHTML = ''
      + '<div class="sim-box">'
      + '  <div class="sim-guide-bar">🧩 <b>特殊元素优先法：</b>先把最挑剔的 <b>0</b> 安排进后 ' + (res.totalLen - 1) + ' 个位置，再把其余相同数字一组组选位，天然免去重复！</div>'
      + '  <div class="slot-row">' + slotsHtml + '</div>'
      + '  <table class="lex-table" style="margin-top:10px;">'
      + '    <thead><tr><th>安排顺序</th><th>选位说明</th><th>方法数</th></tr></thead>'
      + '    <tbody>' + stepRows + '</tbody>'
      + '  </table>'
      + '  <div class="sim-banner">✅ 乘法原理汇总：' + expr + ' = <b>' + res.total + '</b> 个不同的 ' + res.totalLen + ' 位数！</div>'
      + '</div>';
  }

  /* ---------- 5. 双维度分组分配 / 抽屉分类演示器 ---------- */
  function mountDrawerAssign(container, cfg) {
    if (cfg.variant === 'mod3') {
      var pool = cfg.pool || [1, 2, 3, 4, 5];
      var res3 = CombMath.multiplesOf3Count(pool);
      var g0 = pool.filter(function (x) { return x % 3 === 0; });
      var g1 = pool.filter(function (x) { return x % 3 === 1; });
      var g2 = pool.filter(function (x) { return x % 3 === 2; });

      var rows = Object.keys(res3.byLen).map(function (len) {
        var it = res3.byLen[len];
        return '<tr><td>' + len + ' 位数</td><td>' + it.combos + ' 组数字</td><td>' + it.combos + ' × A(' + len + ',' + len + ') = <b>' + it.count + '</b> 个</td></tr>';
      }).join('');

      container.innerHTML = ''
        + '<div class="sim-box">'
        + '  <div class="sim-guide-bar">🗂️ <b>余数抽屉法：</b>把数字按除以 3 的余数放进 3 个抽屉，只要挑出的数字余数之和是 3 的倍数，怎么排列都是 3 的倍数！</div>'
        + '  <div class="drawer-grid">'
        + '    <div class="drawer-card"><div class="drawer-title">余 0 抽屉</div><div class="ball-row">' + g0.map(function (x) { return '<span class="ball ball-green">' + x + '</span>'; }).join('') + '</div></div>'
        + '    <div class="drawer-card"><div class="drawer-title">余 1 抽屉</div><div class="ball-row">' + g1.map(function (x) { return '<span class="ball ball-blue">' + x + '</span>'; }).join('') + '</div></div>'
        + '    <div class="drawer-card"><div class="drawer-title">余 2 抽屉</div><div class="ball-row">' + g2.map(function (x) { return '<span class="ball ball-red">' + x + '</span>'; }).join('') + '</div></div>'
        + '  </div>'
        + '  <table class="lex-table" style="margin-top:12px;"><thead><tr><th>位数</th><th>合法数字组合</th><th>先选后排个数</th></tr></thead><tbody>' + rows + '</tbody></table>'
        + '  <div class="sim-banner">✅ 全部相加：共可写出 <b>' + res3.total + '</b> 个 3 的倍数！（别漏掉 1 位数“3”本身哦）</div>'
        + '</div>';
      return;
    }

    // 默认：4色5数 2+1+1+1 结构演示
    var colors = Math.max(2, Math.min(6, Number(cfg.colors) || 4));
    var digits = colors + 1;
    var info = CombMath.colorDigitSurjection(colors, digits);
    var colorNames = ['红', '黄', '蓝', '绿', '紫', '橙'].slice(0, colors);
    var ballCls = ['ball-red', 'ball-gold', 'ball-blue', 'ball-green', 'ball-purple', 'ball-gold'];

    var drawers = colorNames.map(function (cn, idx) {
      if (idx === 0) {
        return '<div class="drawer-card dup"><div class="drawer-title">⭐ ' + cn + '色（取 2 张）</div><div class="ball-row"><span class="ball ' + ballCls[idx] + '">1</span><span class="ball ' + ballCls[idx] + '">2</span></div><div style="font-size:11.5px;color:#92400e;margin-top:5px;">C(' + digits + ',2) = ' + info.pickDupDigits + ' 种选法</div></div>';
      }
      return '<div class="drawer-card"><div class="drawer-title">' + cn + '色（取 1 张）</div><div class="ball-row"><span class="ball ' + ballCls[idx] + '">' + (idx + 2) + '</span></div><div style="font-size:11.5px;color:var(--ink-muted);margin-top:5px;">剩余数字全排列</div></div>';
    }).join('');

    container.innerHTML = ''
      + '<div class="sim-box">'
      + '  <div class="sim-guide-bar">🎨 <b>鸽巢结构拆解：</b>取 <b>' + digits + '</b> 张不同数字的卡，却要集齐 <b>' + colors + '</b> 种颜色 ⇒ 必然是 <strong>1 种颜色拿 2 张，其余 ' + (colors - 1) + ' 种颜色各拿 1 张</strong>（2+1+…+1 结构）！</div>'
      + '  <div class="drawer-grid">' + drawers + '</div>'
      + '  <div class="sim-banner">✅ 三步相乘：选重复色 C(' + colors + ',1)=' + info.pickDupColor + ' × 挑2个数字 C(' + digits + ',2)=' + info.pickDupDigits + ' × 剩' + (colors - 1) + '数配剩' + (colors - 1) + '色 A(' + (colors - 1) + ',' + (colors - 1) + ')=' + info.assignRest + ' = <b>' + info.total + ' 种</b>！<br>🛡️ <b>上限防错自检：</b>即使不限颜色齐全，总取法上限也只有 ' + colors + ' 的 ' + digits + ' 次方 = <b>' + info.upperBound + '</b> 种，' + info.total + ' &lt; ' + info.upperBound + '，合理！</div>'
      + '</div>';
  }

  var CombView = {
    destroyAll: destroyAll,
    mountSlotCompare: mountSlotCompare,
    mountParallelGeo: mountParallelGeo,
    mountLexVisualizer: mountLexVisualizer,
    mountZeroRepeat: mountZeroRepeat,
    mountDrawerAssign: mountDrawerAssign
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CombView;
  } else {
    global.CombView = CombView;
  }
})(typeof window !== 'undefined' ? window : globalThis);
