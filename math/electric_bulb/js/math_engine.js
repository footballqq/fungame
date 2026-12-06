/**
 * 电灯拉线开关问题 · 通用数学引擎
 * 支持任意开关倍数集合、自动 LCM 周期计算、互补配对判定、
 * 周期放大与余数截断、中国剩余定理(CRT)余数网格与概率期望公式推导。
 * 同时兼容浏览器全局对象 (window.BulbMathEngine) 与 Node.js (module.exports)。
 */
(function (root) {
  'use strict';

  const MAX_FACTORS = 5;
  const MAX_FACTOR_VALUE = 24;
  const MAX_GRID_LCM = 240;

  function gcd(a, b) {
    let x = Math.abs(Math.trunc(a));
    let y = Math.abs(Math.trunc(b));
    while (y !== 0) {
      const t = x % y;
      x = y;
      y = t;
    }
    return x;
  }

  function lcm(a, b) {
    if (a === 0 || b === 0) return 0;
    return Math.abs(Math.trunc(a) / gcd(a, b) * Math.trunc(b));
  }

  function lcmArray(arr) {
    if (!Array.isArray(arr) || arr.length === 0) return 1;
    return arr.reduce((acc, v) => lcm(acc, v), 1);
  }

  /**
   * 校验并规范化开关倍数列表
   */
  function normalizeFactors(rawFactors) {
    if (!Array.isArray(rawFactors) || rawFactors.length === 0) {
      return { valid: false, error: '请至少选择 1 个开关倍数。', factors: [] };
    }
    const cleaned = [];
    for (const item of rawFactors) {
      const num = Number(item);
      if (!Number.isInteger(num) || num < 1 || num > MAX_FACTOR_VALUE) {
        return {
          valid: false,
          error: `开关倍数必须是 1 到 ${MAX_FACTOR_VALUE} 之间的整数。`,
          factors: []
        };
      }
      if (!cleaned.includes(num)) {
        cleaned.push(num);
      }
    }
    cleaned.sort((a, b) => a - b);

    if (cleaned.length > MAX_FACTORS) {
      return {
        valid: false,
        error: `最多支持同时配置 ${MAX_FACTORS} 个开关倍数。`,
        factors: []
      };
    }

    const period = lcmArray(cleaned);
    if (period > MAX_GRID_LCM) {
      return {
        valid: false,
        error: `当前组合的最小公倍数为 ${period}，超过可视化网格上限 ${MAX_GRID_LCM}，请调小部分倍数。`,
        factors: cleaned,
        period
      };
    }

    return {
      valid: true,
      error: null,
      factors: cleaned,
      period
    };
  }

  /**
   * 判断一组数（忽略 1）是否两两互质
   */
  function analyzeCoprimality(factors) {
    const effective = factors.filter(f => f > 1);
    const conflictPairs = [];
    for (let i = 0; i < effective.length; i++) {
      for (let j = i + 1; j < effective.length; j++) {
        const g = gcd(effective[i], effective[j]);
        if (g > 1) {
          conflictPairs.push({ a: effective[i], b: effective[j], gcd: g });
        }
      }
    }
    return {
      isPairwiseCoprime: conflictPairs.length === 0,
      hasOne: factors.includes(1),
      hasTwo: factors.includes(2),
      conflictPairs
    };
  }

  /**
   * 判断当前配置是否支持“半周期互补配对 (k 与 k + L/2)”
   * 条件：周期 L 为偶数，且 L/2 为奇数（即所有开关倍数中仅有一个因数 2，其余均为奇数）
   */
  function analyzeComplementaryPair(factors, pulledFactors) {
    const period = lcmArray(factors);
    const half = period / 2;
    const hasTwoInConfig = factors.includes(2);
    const hasOtherEven = factors.some(f => f !== 2 && f % 2 === 0);

    if (!hasTwoInConfig) {
      return {
        supported: false,
        offset: null,
        guaranteedOpposite: false,
        reason: `当前开关组合不含 2（最小公倍数 ${period}），不存在“只改变奇偶性、不改变其他整除性”的半周期互补配对。`
      };
    }
    if (hasOtherEven || period % 4 === 0) {
      return {
        supported: false,
        offset: null,
        guaranteedOpposite: false,
        reason: `当前组合包含其他偶数倍数（最小公倍数 ${period} 是 4 的倍数，半周期 ${half} 为偶数），k 与 k+${half} 奇偶性相同，因此不构成互补配对。`
      };
    }

    const twoPulled = pulledFactors.includes(2);
    return {
      supported: true,
      offset: half,
      guaranteedOpposite: twoPulled,
      reason: twoPulled
        ? `因为 ${half} 是其余所有奇数步长的公倍数，却不是 2 的倍数，所以 k 与 k+${half} 对其他开关的整除性完全一致，唯独奇偶性相反——已拉动 ×2，它们必定一亮一灭！`
        : `因为 ${half} 是其余所有奇数步长的公倍数，却不是 2 的倍数，所以 k 与 k+${half} 奇偶性相反；只要拉动 ×2，它们就会立刻变成一亮一灭！`
    };
  }

  /**
   * 计算单周期 1..L 内每盏灯的状态、次数分布与亮灭统计
   */
  function analyzePeriod(factors, pulledFactors) {
    const period = lcmArray(factors);
    const activeSet = new Set(pulledFactors.filter(f => factors.includes(f)));
    const activeList = factors.filter(f => activeSet.has(f));

    const bulbs = [];
    const countBuckets = {};
    for (let c = 0; c <= factors.length; c++) {
      countBuckets[c] = 0;
    }

    let onCount = 0;
    for (let pos = 1; pos <= period; pos++) {
      const hitFactors = [];
      for (const f of activeList) {
        if (pos % f === 0) hitFactors.push(f);
      }
      const count = hitFactors.length;
      const isOn = (count % 2 === 0); // 初始全亮：拉偶数次亮，拉奇数次灭
      if (isOn) onCount++;
      countBuckets[count] = (countBuckets[count] || 0) + 1;
      bulbs.push({
        pos,
        hitFactors,
        count,
        isOn
      });
    }

    const offCount = period - onCount;
    const pairInfo = analyzeComplementaryPair(factors, activeList);

    return {
      factors,
      activeFactors: activeList,
      period,
      bulbs,
      countBuckets,
      onCount,
      offCount,
      diff: onCount - offCount,
      pairInfo
    };
  }

  /**
   * 将单周期结果放大到任意总灯数 totalN，并计算商 q、余数 r 与余数区亮灯数
   */
  function scaleToTotalN(periodResult, totalN) {
    const safeN = Math.max(1, Math.min(1000000, Math.trunc(totalN) || periodResult.period));
    const L = periodResult.period;
    const q = Math.floor(safeN / L);
    const r = safeN % L;
    let remainderOn = 0;
    for (let i = 0; i < r; i++) {
      if (periodResult.bulbs[i].isOn) remainderOn++;
    }
    const totalOn = q * periodResult.onCount + remainderOn;
    const totalOff = safeN - totalOn;
    const maxBlock = Math.max(1, Math.ceil(safeN / L));

    return {
      totalN: safeN,
      period: L,
      q,
      r,
      remainderOn,
      remainderOff: r - remainderOn,
      totalOn,
      totalOff,
      maxBlock
    };
  }

  /**
   * 逐步模拟与概率期望公式解析（对应 bulb.txt 的核心推导）
   */
  function computeExpectationAnalysis(factors, pulledFactors) {
    const period = lcmArray(factors);
    const active = factors.filter(f => pulledFactors.includes(f));
    const coprimeInfo = analyzeCoprimality(active);
    const configCoprimeInfo = analyzeCoprimality(factors);

    // 逐步实际演化（按当前已拉开关顺序，若一个都没拉则展示全拉预测）
    const targetSeq = active.length > 0 ? active : factors;
    const targetCoprime = analyzeCoprimality(targetSeq);
    const steps = [];
    const currentOnFlags = new Array(period).fill(true);

    steps.push({
      stepIndex: 0,
      factor: null,
      label: '初始状态（全部亮着）',
      onCount: period,
      offCount: 0,
      pulledCount: 0,
      turnedOff: 0,
      turnedOn: 0,
      netChange: 0
    });

    targetSeq.forEach((f, idx) => {
      let pulledCount = 0;
      let turnedOff = 0;
      let turnedOn = 0;
      for (let pos = 1; pos <= period; pos++) {
        if (pos % f === 0) {
          pulledCount++;
          if (currentOnFlags[pos - 1]) {
            currentOnFlags[pos - 1] = false;
            turnedOff++;
          } else {
            currentOnFlags[pos - 1] = true;
            turnedOn++;
          }
        }
      }
      const onCount = currentOnFlags.filter(Boolean).length;
      const offCount = period - onCount;
      steps.push({
        stepIndex: idx + 1,
        factor: f,
        label: `拉 ${f} 的倍数`,
        onCount,
        offCount,
        pulledCount,
        turnedOff,
        turnedOn,
        netChange: turnedOn - turnedOff
      });
    });

    // 理论期望连乘（仅当 targetSeq 两两互质时严格成立）
    // 注：若包含 1，拉 1 相当于乘子 (1 - 2/1) = -1，依然保持独立性！
    const formulaApplicable = targetCoprime.isPairwiseCoprime;
    let expectedRatio = 1;
    let formulaDiff = null;
    const multiplierTerms = targetSeq.map(p => ({
      p,
      pullProbText: p === 1 ? '1' : `1/${p}`,
      keepProbText: p === 1 ? '0' : `${p - 1}/${p}`,
      expectationNum: p - 2,
      expectationDen: p,
      expectationVal: (p - 2) / p
    }));

    if (formulaApplicable) {
      expectedRatio = multiplierTerms.reduce((acc, t) => acc * t.expectationVal, 1);
      // 精确整数运算：若无冲突，period 等于所有 targetSeq 的乘积（忽略 1）
      // 注意若 targetSeq 是 factors 的真子集，则需乘以 (period / prod(targetSeq))
      const prodTarget = targetSeq.reduce((acc, p) => acc * p, 1);
      const scaleFactor = period / prodTarget;
      const rawDiff = targetSeq.reduce((acc, p) => acc * (p - 2), 1);
      formulaDiff = Math.round(rawDiff * scaleFactor);
    }

    const actualFinal = steps[steps.length - 1];
    const actualDiff = actualFinal.onCount - actualFinal.offCount;

    return {
      period,
      evaluatedFactors: targetSeq,
      isPreviewAll: active.length === 0,
      coprimeInfo,
      configCoprimeInfo,
      formulaApplicable,
      multiplierTerms,
      expectedRatio,
      formulaDiff,
      actualOn: actualFinal.onCount,
      actualOff: actualFinal.offCount,
      actualDiff,
      steps
    };
  }

  /**
   * 构造两个步长 (a, b) 的中国剩余定理 (CRT) 余数坐标网格
   * 在 1..lcm(a, b) 内，把每个数放到 (n mod a, n mod b) 格子中
   * 互质时：a × b 个格子每个恰好 1 盏灯（完美铺满，彼此独立）
   * 非互质时：lcm(a, b) < a × b，大量格子为空，说明两者的余数互相绑定！
   */
  function buildCrtGrid(a, b) {
    const safeA = Math.max(1, Math.min(12, Math.trunc(a)));
    const safeB = Math.max(1, Math.min(12, Math.trunc(b)));
    const g = gcd(safeA, safeB);
    const L = lcm(safeA, safeB);
    const totalCells = safeA * safeB;
    const grid = [];

    for (let ra = 0; ra < safeA; ra++) {
      const row = [];
      for (let rb = 0; rb < safeB; rb++) {
        row.push({ ra, rb, numbers: [] });
      }
      grid.push(row);
    }

    for (let n = 1; n <= L; n++) {
      const ra = n % safeA;
      const rb = n % safeB;
      grid[ra][rb].numbers.push(n);
    }

    let filledCells = 0;
    for (let ra = 0; ra < safeA; ra++) {
      for (let rb = 0; rb < safeB; rb++) {
        if (grid[ra][rb].numbers.length > 0) filledCells++;
      }
    }

    return {
      a: safeA,
      b: safeB,
      gcd: g,
      lcm: L,
      isCoprime: g === 1,
      totalCells,
      filledCells,
      emptyCells: totalCells - filledCells,
      grid
    };
  }

  /**
   * 容斥原理与奇偶容斥计算（适用于任意开关组合，含非互质组合）
   * 返回：各子集交集大小（|A|, |A∩B|, ...）、奇偶容斥直接公式项（系数 (-2)^(k-1)）
   * 以及当有效开关为 2 个或 3 个时的韦恩图各互斥区域精确灯数与样本编号。
   */
  function computeInclusionExclusion(factors, pulledFactors) {
    const period = lcmArray(factors);
    const active = factors.filter(f => pulledFactors.includes(f));
    const targetSeq = active.length > 0 ? active : factors;
    const isPreviewAll = active.length === 0;
    const k = targetSeq.length;

    // 枚举所有非空子集，按子集大小 m 分组统计 |∩S| = period / lcm(S)
    const levels = [];
    for (let m = 1; m <= k; m++) {
      levels.push({ size: m, subsets: [], sumCount: 0, parityCoeff: Math.pow(-2, m - 1) * -1 });
    }
    // 修正奇偶容斥系数：对于初始全亮，每拉 1 次相当于状态从 1 变 0，
    // 亮灯数 = N + sum_{m=1..k} (-2)^(m-1) * (-1) ? 验证：
    // m=1: -1 (1 - 1 = 0)
    // m=2: +2 (1 - 2 + 2 = 1)
    // m=3: -4 (1 - 3 + 6 - 4 = 0)
    // m=4: +8 (1 - 4 + 12 - 16 + 8 = 1)
    // 通项公式恰好是 (-1)^m * 2^(m-1) = -(-2)^(m-1) !
    for (let m = 1; m <= k; m++) {
      levels[m - 1].parityCoeff = (m % 2 === 1 ? -1 : 1) * Math.pow(2, m - 1);
    }

    const totalMasks = 1 << k;
    for (let mask = 1; mask < totalMasks; mask++) {
      const sub = [];
      for (let i = 0; i < k; i++) {
        if (mask & (1 << i)) sub.push(targetSeq[i]);
      }
      const subLcm = lcmArray(sub);
      const count = Math.floor(period / subLcm);
      const lv = levels[sub.length - 1];
      lv.subsets.push({ factors: sub, lcm: subLcm, count });
      lv.sumCount += count;
    }

    let parityFormulaOn = period;
    for (const lv of levels) {
      parityFormulaOn += lv.parityCoeff * lv.sumCount;
    }

    // 计算按“精确被拉次数”分层的灯数与示例
    const exactBuckets = [];
    for (let c = 0; c <= k; c++) {
      exactBuckets.push({ count: c, isOn: c % 2 === 0, bulbs: [] });
    }
    for (let pos = 1; pos <= period; pos++) {
      let hits = 0;
      for (const f of targetSeq) {
        if (pos % f === 0) hits++;
      }
      exactBuckets[hits].bulbs.push(pos);
    }

    // 针对 2 开关或 3 开关构建韦恩图互斥区域（共 2^k 个区域）
    let venn = null;
    if (k === 2 || k === 3) {
      const regions = {};
      for (let mask = 0; mask < totalMasks; mask++) {
        regions[mask] = [];
      }
      for (let pos = 1; pos <= period; pos++) {
        let mask = 0;
        for (let i = 0; i < k; i++) {
          if (pos % targetSeq[i] === 0) mask |= (1 << i);
        }
        regions[mask].push(pos);
      }
      venn = {
        k,
        factors: targetSeq,
        regions
      };
    }

    return {
      period,
      evaluatedFactors: targetSeq,
      isPreviewAll,
      levels,
      parityFormulaOn,
      exactBuckets,
      venn
    };
  }

  const api = {
    MAX_FACTORS,
    MAX_FACTOR_VALUE,
    MAX_GRID_LCM,
    gcd,
    lcm,
    lcmArray,
    normalizeFactors,
    analyzeCoprimality,
    analyzeComplementaryPair,
    analyzePeriod,
    scaleToTotalN,
    computeExpectationAnalysis,
    buildCrtGrid,
    computeInclusionExclusion
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.BulbMathEngine = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
