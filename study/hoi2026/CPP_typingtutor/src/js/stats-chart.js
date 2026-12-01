/**
 * C++ Typing Tutor - 纯前端 SVG 成长趋势统计图生成器
 * 零外部图表库依赖，支持「速度变化曲线 (CPM)」与「准确率变化曲线 (%)」一键切换
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.CppTyping = root.CppTyping || {};
  root.CppTyping.StatsChart = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  function escapeXml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * 渲染最近 N 次练习的 SVG 折线面积图
   * @param {Array} history - 最新在前的历史数组
   * @param {'cpm'|'accuracy'} metric - 图表指标
   * @param {number} [maxPoints=18]
   */
  function renderTrendChartSvg(history, metric, maxPoints) {
    const mode = metric === 'accuracy' ? 'accuracy' : 'cpm';
    const limit = maxPoints || 18;
    const recent = (Array.isArray(history) ? history : []).slice(0, limit).reverse();

    if (recent.length === 0) {
      return (
        '<div class="chart-empty">' +
        '  📈 完成 1 次练习后，这里就会自动画出你的速度与准确率成长曲线！' +
        '</div>'
      );
    }

    const W = 760;
    const H = 220;
    const padL = 46;
    const padR = 24;
    const padT = 26;
    const padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const values = recent.map((h) => (mode === 'accuracy' ? Number(h.accuracy) || 0 : Number(h.cpm) || 0));
    const maxRaw = Math.max.apply(null, values);
    const minVal = mode === 'accuracy' ? 0 : 0;
    const maxVal = mode === 'accuracy' ? 100 : Math.max(60, Math.ceil((maxRaw * 1.2) / 20) * 20);
    const avgVal = values.reduce((a, b) => a + b, 0) / values.length;

    const xOf = (idx) => {
      if (recent.length === 1) return padL + plotW / 2;
      return padL + (idx / (recent.length - 1)) * plotW;
    };
    const yOf = (val) => {
      const ratio = (val - minVal) / Math.max(1, maxVal - minVal);
      return padT + plotH - Math.max(0, Math.min(1, ratio)) * plotH;
    };

    const points = recent.map((h, i) => ({
      x: Number(xOf(i).toFixed(1)),
      y: Number(yOf(values[i]).toFixed(1)),
      val: values[i],
      title: h.title || `第 ${i + 1} 次`,
      date: h.date || '',
      indexLabel: `#${i + 1}`
    }));

    const strokeColor = mode === 'accuracy' ? '#059669' : '#2563eb';
    const gradId = mode === 'accuracy' ? 'chartGradAcc' : 'chartGradCpm';

    // Y 轴刻度网格（4 档）
    const yTicks = mode === 'accuracy'
      ? [0, 50, 82, 100]
      : [0, Math.round(maxVal * 0.33), Math.round(maxVal * 0.66), maxVal];

    const gridLines = yTicks
      .map((tick) => {
        const y = Number(yOf(tick).toFixed(1));
        const isStarRef = mode === 'accuracy' && tick === 82;
        const dash = isStarRef ? '5 4' : '2 3';
        const color = isStarRef ? '#f59e0b' : '#e2e8f0';
        const label = mode === 'accuracy' ? `${tick}%` : String(tick);
        return (
          `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${color}" stroke-width="${isStarRef ? 1.5 : 1}" stroke-dasharray="${dash}" />` +
          `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="${isStarRef ? '#d97706' : '#64748b'}" font-weight="${isStarRef ? '700' : '500'}">${label}</text>`
        );
      })
      .join('');

    // 折线与面积填充路径
    const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    const areaPath = points.length >= 2
      ? `${linePath} L ${points[points.length - 1].x} ${padT + plotH} L ${points[0].x} ${padT + plotH} Z`
      : '';

    // 均值参考线（速度模式显示）
    const avgY = Number(yOf(avgVal).toFixed(1));
    const refLine = mode === 'cpm'
      ? `<line x1="${padL}" y1="${avgY}" x2="${W - padR}" y2="${avgY}" stroke="#7c3aed" stroke-width="1.3" stroke-dasharray="5 4" />` +
        `<text x="${W - padR}" y="${avgY - 5}" text-anchor="end" font-size="11" font-weight="700" fill="#7c3aed">平均 ${Math.round(avgVal)} CPM</text>`
      : `<text x="${W - padR}" y="${Number(yOf(82).toFixed(1)) - 5}" text-anchor="end" font-size="11" font-weight="700" fill="#d97706">3★ 达标线 82%</text>`;

    // 数据圆点与顶部数值标签
    const dotsHtml = points
      .map((p, idx) => {
        const showVal = points.length <= 10 || idx === points.length - 1 || p.val === maxRaw || idx % 2 === 0;
        const valText = mode === 'accuracy' ? `${p.val}%` : `${p.val}`;
        const tooltip = `${p.title} (${p.date})：${valText}${mode === 'cpm' ? ' CPM' : ''}`;
        return (
          '<g>' +
          `  <circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#ffffff" stroke="${strokeColor}" stroke-width="2.5"><title>${escapeXml(tooltip)}</title></circle>` +
          (showVal
            ? `  <text x="${p.x}" y="${Math.max(14, p.y - 10)}" text-anchor="middle" font-size="11" font-weight="700" fill="${strokeColor}">${valText}</text>`
            : '') +
          `  <text x="${p.x}" y="${H - 10}" text-anchor="middle" font-size="10.5" fill="#64748b">${p.indexLabel}</text>` +
          '</g>'
        );
      })
      .join('');

    return (
      `<svg class="trend-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${mode === 'accuracy' ? '准确率变化曲线图' : '打字速度变化曲线图'}">` +
      '  <defs>' +
      `    <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">` +
      `      <stop offset="0%" stop-color="${strokeColor}" stop-opacity="0.24" />` +
      `      <stop offset="100%" stop-color="${strokeColor}" stop-opacity="0.02" />` +
      '    </linearGradient>' +
      '  </defs>' +
      `  ${gridLines}` +
      `  ${refLine}` +
      (areaPath ? `  <path d="${areaPath}" fill="url(#${gradId})" />` : '') +
      (points.length >= 2
        ? `  <path d="${linePath}" fill="none" stroke="${strokeColor}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />`
        : '') +
      `  ${dotsHtml}` +
      '</svg>'
    );
  }

  return {
    renderTrendChartSvg
  };
});
