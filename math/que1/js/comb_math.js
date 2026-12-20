/* ==========================================================================
   排列组合小大师 - 纯函数核心数学计算与交叉验算引擎 (comb_math.js)
   不含任何 DOM 操作，支持浏览器全局与 Node.js require() 自动化测试
   ========================================================================== */
(function (global) {
  'use strict';

  function fact(n) {
    if (n < 0 || Math.floor(n) !== n) return 0;
    var r = 1;
    for (var i = 2; i <= n; i++) r *= i;
    return r;
  }

  function perm(n, m) {
    if (m < 0 || n < 0 || m > n) return 0;
    var r = 1;
    for (var i = 0; i < m; i++) r *= (n - i);
    return r;
  }

  function comb(n, m) {
    if (m < 0 || n < 0 || m > n) return 0;
    var k = Math.min(m, n - m);
    var num = 1;
    var den = 1;
    for (var i = 1; i <= k; i++) {
      num *= (n - k + i);
      den *= i;
    }
    return Math.round(num / den);
  }

  /**
   * 逆求 C(n, 2) = matches 中的人数 n
   */
  function solveNFromC2(matches) {
    var prod = matches * 2;
    var approx = Math.ceil(Math.sqrt(prod));
    for (var n = Math.max(2, approx - 2); n <= approx + 2; n++) {
      if (n * (n - 1) === prod) {
        return { n: n, product: prod, valid: true };
      }
    }
    return { n: null, product: prod, valid: false };
  }

  /**
   * 平行线两点阵连三角形：同时返回排除法与分类法结果
   */
  function parallelLineTriangles(topN, botN) {
    var totalPts = topN + botN;
    var allTri = comb(totalPts, 3);
    var badTop = comb(topN, 3);
    var badBot = comb(botN, 3);
    var byExclude = allTri - badTop - badBot;

    var top2Bot1 = comb(topN, 2) * comb(botN, 1);
    var top1Bot2 = comb(topN, 1) * comb(botN, 2);
    var byClassify = top2Bot1 + top1Bot2;

    return {
      topN: topN,
      botN: botN,
      totalPts: totalPts,
      allTri: allTri,
      badTop: badTop,
      badBot: badBot,
      byExclude: byExclude,
      top2Bot1: top2Bot1,
      top1Bot2: top1Bot2,
      byClassify: byClassify,
      total: byExclude
    };
  }

  /**
   * 字典序逐位锁定计算：求 targetStr 在 digitsPool 组成的无重复 k 位数中从小到大的排名
   * @param {number[]} digitsPool - 如 [0,1,2,3,4,5,6,7,8,9] 或 [1,2,3,4,5]
   * @param {string} targetStr - 如 '5687'
   */
  function lexRank(digitsPool, targetStr) {
    var pool = digitsPool.slice().sort(function (a, b) { return a - b; });
    var target = String(targetStr).trim().split('').map(function (c) { return parseInt(c, 10); });
    var L = target.length;
    var used = [];
    var steps = [];
    var smallerTotal = 0;

    for (var pos = 0; pos < L; pos++) {
      var curDigit = target[pos];
      var avail = pool.filter(function (d) { return used.indexOf(d) === -1; });
      var smallerChoices = avail.filter(function (d) {
        if (pos === 0 && d === 0) return false; // 最高位不能为 0
        return d < curDigit;
      });
      var remSlots = L - 1 - pos;
      var remPoolCount = avail.length - 1; // 选定当前位后剩余数字个数（含0回归！）
      var perChoice = perm(remPoolCount, remSlots);
      var count = smallerChoices.length * perChoice;
      smallerTotal += count;

      var zeroReturned = (pos === 0 && pool.indexOf(0) !== -1 && curDigit !== 0);
      steps.push({
        pos: pos,
        fixedPrefix: target.slice(0, pos),
        curDigit: curDigit,
        smallerChoices: smallerChoices,
        choiceCount: smallerChoices.length,
        remPoolCount: remPoolCount,
        remSlots: remSlots,
        perChoice: perChoice,
        count: count,
        zeroReturned: zeroReturned
      });
      used.push(curDigit);
    }

    return {
      pool: pool,
      targetStr: String(targetStr).trim(),
      hasZero: pool.indexOf(0) !== -1,
      totalPossible: (pool.indexOf(0) !== -1)
        ? (pool.length - 1) * perm(pool.length - 1, L - 1)
        : perm(pool.length, L),
      smallerTotal: smallerTotal,
      rank: smallerTotal + 1,
      steps: steps
    };
  }

  /**
   * 逆向求字典序第 nth 个无重复数字（用于高思超越 01 验算）
   */
  function lexNthFromDigits(digitsPool, len, nth) {
    var pool = digitsPool.slice().sort(function (a, b) { return a - b; });
    var avail = pool.slice();
    var k = nth - 1;
    var res = [];
    for (var pos = 0; pos < len; pos++) {
      var remSlots = len - 1 - pos;
      var block = perm(avail.length - 1, remSlots);
      var candidates = avail.filter(function (d) { return !(pos === 0 && d === 0); });
      var idx = Math.floor(k / block);
      if (idx < 0 || idx >= candidates.length) return null;
      var chosen = candidates[idx];
      res.push(chosen);
      k = k % block;
      avail = avail.filter(function (d) { return d !== chosen; });
    }
    return res.join('');
  }

  /**
   * 含 0 与重复数字组数（如 {0:2, 1:1, 2:1, 5:1}）
   */
  function multisetNumberCount(countsMap) {
    var keys = Object.keys(countsMap).filter(function (k) { return countsMap[k] > 0; });
    var totalLen = 0;
    keys.forEach(function (k) { totalLen += countsMap[k]; });
    if (totalLen === 0) return { totalLen: 0, total: 0, zeroCount: 0, steps: [] };

    var zeroCount = countsMap['0'] || 0;
    var steps = [];
    var total = 1;
    var remSlots = totalLen;

    if (zeroCount > 0) {
      // 0 不能在最高位，从后 totalLen - 1 个位置选 zeroCount 个
      var ways0 = comb(totalLen - 1, zeroCount);
      steps.push({ digit: '0', count: zeroCount, fromSlots: totalLen - 1, ways: ways0, note: '0不能占首位' });
      total *= ways0;
      remSlots -= zeroCount;
    }

    keys.filter(function (k) { return k !== '0'; }).sort().forEach(function (d) {
      var c = countsMap[d];
      var ways = comb(remSlots, c);
      steps.push({ digit: d, count: c, fromSlots: remSlots, ways: ways, note: '从剩余空位中选位' });
      total *= ways;
      remSlots -= c;
    });

    return {
      totalLen: totalLen,
      zeroCount: zeroCount,
      total: total,
      steps: steps
    };
  }

  /**
   * 双维度分配（如 4 色 5 数，取 5 张 1~5 各一张且 4 色全齐）
   * 仅针对 digits = colors + 1 的 2+1+...+1 经典模型
   */
  function colorDigitSurjection(colors, digits) {
    var upperBound = Math.pow(colors, digits);
    if (digits === colors + 1) {
      var pickDupColor = comb(colors, 1);
      var pickDupDigits = comb(digits, 2);
      var assignRest = fact(colors - 1);
      return {
        colors: colors,
        digits: digits,
        upperBound: upperBound,
        pickDupColor: pickDupColor,
        pickDupDigits: pickDupDigits,
        assignRest: assignRest,
        total: pickDupColor * pickDupDigits * assignRest
      };
    }
    // 容斥通用满射计数：sum_{j=0}^{k} (-1)^j * C(k, j) * (k - j)^n
    var sum = 0;
    for (var j = 0; j <= colors; j++) {
      var term = comb(colors, j) * Math.pow(colors - j, digits);
      sum += (j % 2 === 0 ? term : -term);
    }
    return {
      colors: colors,
      digits: digits,
      upperBound: upperBound,
      total: sum
    };
  }

  /**
   * 给定互不相同非零数字池，位数不限，统计能组成多少个 3 的倍数
   */
  function multiplesOf3Count(digitsPool) {
    var arr = digitsPool.slice();
    var n = arr.length;
    var byLen = {};
    for (var len = 1; len <= n; len++) byLen[len] = { combos: 0, count: 0 };

    var totalMasks = 1 << n;
    for (var mask = 1; mask < totalMasks; mask++) {
      var sum = 0;
      var bits = 0;
      for (var i = 0; i < n; i++) {
        if (mask & (1 << i)) {
          sum += arr[i];
          bits++;
        }
      }
      if (sum % 3 === 0) {
        byLen[bits].combos += 1;
        byLen[bits].count += fact(bits);
      }
    }

    var total = 0;
    Object.keys(byLen).forEach(function (k) { total += byLen[k].count; });
    return { byLen: byLen, total: total };
  }

  /**
   * 平均分组消序计算（如 9 人分成 3 个 3 人组）
   */
  function equalGroupCount(total, groupSize) {
    if (total % groupSize !== 0) return 0;
    var groups = total / groupSize;
    var raw = 1;
    var rem = total;
    for (var i = 0; i < groups; i++) {
      raw *= comb(rem, groupSize);
      rem -= groupSize;
    }
    return Math.round(raw / fact(groups));
  }

  /**
   * 枚举前 limit 个排列/组合示例（用于槽位对比器直观展示）
   */
  function samplePermAndComb(items, m, limit) {
    var maxShow = limit || 24;
    var perms = [];
    var combs = [];

    function genP(path, used) {
      if (perms.length >= maxShow) return;
      if (path.length === m) {
        perms.push(path.join(''));
        return;
      }
      for (var i = 0; i < items.length; i++) {
        if (!used[i]) {
          used[i] = true;
          path.push(items[i]);
          genP(path, used);
          path.pop();
          used[i] = false;
        }
      }
    }

    function genC(start, path) {
      if (combs.length >= maxShow) return;
      if (path.length === m) {
        combs.push('{' + path.join(',') + '}');
        return;
      }
      for (var i = start; i < items.length; i++) {
        path.push(items[i]);
        genC(i + 1, path);
        path.pop();
      }
    }

    genP([], {});
    genC(0, []);
    return { perms: perms, combs: combs };
  }

  var CombMath = {
    fact: fact,
    perm: perm,
    comb: comb,
    solveNFromC2: solveNFromC2,
    parallelLineTriangles: parallelLineTriangles,
    lexRank: lexRank,
    lexNthFromDigits: lexNthFromDigits,
    multisetNumberCount: multisetNumberCount,
    colorDigitSurjection: colorDigitSurjection,
    multiplesOf3Count: multiplesOf3Count,
    equalGroupCount: equalGroupCount,
    samplePermAndComb: samplePermAndComb
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CombMath;
  } else {
    global.CombMath = CombMath;
  }
})(typeof window !== 'undefined' ? window : globalThis);
