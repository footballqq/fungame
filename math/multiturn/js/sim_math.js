/* ==========================================================================
   多次往返行程小大师 - 核心数学计算与事件求解引擎 (sim_math.js)
   纯函数设计，同时支持浏览器端动态渲染与 Node.js/pytest 自动化数学验算
   ========================================================================== */
(function (global) {
  'use strict';

  var EPS = 1e-7;

  /**
   * 计算物体在 [0, S] 区间内匀速折返时，在时刻 t 的位置与方向
   * @param {number} S - AB全程距离 (>0)
   * @param {number} v - 速度 (>=0)
   * @param {number} t - 时刻 (>=0)
   * @param {string} startEnd - 'A' (位置0向右) 或 'B' (位置S向左)
   * @returns {{ pos: number, dir: number, dist: number, trips: number }}
   *   pos: 当前距A点距离 [0, S]
   *   dir: +1 表示从A向B，-1 表示从B向A，0 表示静止
   *   dist: 累计行驶总路程
   *   trips: 已走全程数 (dist / S)
   */
  function getPositionAt(S, v, t, startEnd) {
    var dist = Math.max(0, v * t);
    if (S <= 0) return { pos: 0, dir: 0, dist: 0, trips: 0 };
    var period = 2 * S;
    var raw = startEnd === 'B' ? (S + dist) : dist;
    var mod = ((raw % period) + period) % period;
    var pos, dir;
    if (mod <= S + EPS) {
      if (mod >= S - EPS) {
        pos = S;
        dir = -1;
      } else {
        pos = mod;
        dir = v > 0 ? 1 : 0;
      }
    } else {
      pos = period - mod;
      if (pos <= EPS) {
        pos = 0;
        dir = 1;
      } else {
        dir = v > 0 ? -1 : 0;
      }
    }
    return {
      pos: Math.max(0, Math.min(S, pos)),
      dir: dir,
      dist: dist,
      trips: dist / S
    };
  }

  /**
   * 精确求解 [0, maxTime] 内全部迎面相遇、背后追及及端点重合事件
   * 规律证明：
   *   - 异地出发 (A, B)：迎面相遇满足 (v1+v2)*t = (2k-1)*S；背后追及满足 |v1-v2|*t = (2m-1)*S
   *   - 同地出发 (A, A)：迎面相遇满足 (v1+v2)*t = 2k*S；背后追及满足 |v1-v2|*t = 2m*S
   *   - 当某时刻 t 同时满足迎面公式与追及公式时，两人必在 A 或 B 端点处碰面，
   *     此时在物理上仅为 1 次碰面（端点重合，容斥原理去重 -1）。
   */
  function computeEvents(cfg) {
    var S = Number(cfg.S) || 100;
    var v1 = Number(cfg.v1) || 0;
    var v2 = Number(cfg.v2) || 0;
    var mode = cfg.mode === 'same' ? 'same' : 'opposite';
    var maxTime = Number(cfg.maxTime);
    if (!isFinite(maxTime) || maxTime <= 0) {
      maxTime = 10;
    }

    var start1 = 'A';
    var start2 = mode === 'same' ? 'A' : 'B';
    var vSum = v1 + v2;
    var vDiff = Math.abs(v1 - v2);

    var meetTimes = [];
    if (vSum > EPS) {
      var maxSumTrips = (vSum * maxTime) / S;
      if (mode === 'opposite') {
        for (var k = 1; k <= maxSumTrips + EPS; k += 2) {
          var tm = (k * S) / vSum;
          if (tm > EPS && tm <= maxTime + EPS) {
            meetTimes.push({ t: tm, sumTrips: k });
          }
        }
      } else {
        for (var k2 = 2; k2 <= maxSumTrips + EPS; k2 += 2) {
          var tm2 = (k2 * S) / vSum;
          if (tm2 > EPS && tm2 <= maxTime + EPS) {
            meetTimes.push({ t: tm2, sumTrips: k2 });
          }
        }
      }
    }

    var chaseTimes = [];
    if (vDiff > EPS) {
      var maxDiffTrips = (vDiff * maxTime) / S;
      if (mode === 'opposite') {
        for (var m = 1; m <= maxDiffTrips + EPS; m += 2) {
          var tc = (m * S) / vDiff;
          if (tc > EPS && tc <= maxTime + EPS) {
            chaseTimes.push({ t: tc, diffTrips: m });
          }
        }
      } else {
        for (var m2 = 2; m2 <= maxDiffTrips + EPS; m2 += 2) {
          var tc2 = (m2 * S) / vDiff;
          if (tc2 > EPS && tc2 <= maxTime + EPS) {
            chaseTimes.push({ t: tc2, diffTrips: m2 });
          }
        }
      }
    }

    // 合并并识别端点重合
    var rawList = [];
    meetTimes.forEach(function (item, idx) {
      rawList.push({
        t: item.t,
        isMeet: true,
        isChase: false,
        meetIndex: idx + 1,
        chaseIndex: null,
        sumTrips: item.sumTrips,
        diffTrips: null
      });
    });

    chaseTimes.forEach(function (item, idx) {
      var matched = null;
      for (var i = 0; i < rawList.length; i++) {
        if (Math.abs(rawList[i].t - item.t) <= Math.max(1e-5, maxTime * 1e-6)) {
          matched = rawList[i];
          break;
        }
      }
      if (matched) {
        matched.isChase = true;
        matched.chaseIndex = idx + 1;
        matched.diffTrips = item.diffTrips;
      } else {
        rawList.push({
          t: item.t,
          isMeet: false,
          isChase: true,
          meetIndex: null,
          chaseIndex: idx + 1,
          sumTrips: null,
          diffTrips: item.diffTrips
        });
      }
    });

    rawList.sort(function (a, b) { return a.t - b.t; });

    var events = rawList.map(function (ev, idx) {
      var p1 = getPositionAt(S, v1, ev.t, start1);
      var p2 = getPositionAt(S, v2, ev.t, start2);
      var pos = p1.pos;
      var atA = pos <= S * 1e-4;
      var atB = Math.abs(pos - S) <= S * 1e-4;
      var type = (ev.isMeet && ev.isChase) ? 'overlap' : (ev.isMeet ? 'meet' : 'chase');
      var shortLabel = type === 'overlap'
        ? ('重(迎' + ev.meetIndex + '/追' + ev.chaseIndex + ')')
        : (type === 'meet' ? ('迎' + ev.meetIndex) : ('追' + ev.chaseIndex));

      return {
        order: idx + 1,
        t: ev.t,
        pos: atA ? 0 : (atB ? S : pos),
        distFromA: atA ? 0 : (atB ? S : pos),
        distFromB: atB ? 0 : (atA ? S : (S - pos)),
        atEndpoint: atA ? 'A' : (atB ? 'B' : null),
        type: type,
        isMeet: ev.isMeet,
        isChase: ev.isChase,
        meetIndex: ev.meetIndex,
        chaseIndex: ev.chaseIndex,
        sumTrips: ev.sumTrips != null ? ev.sumTrips : ((v1 + v2) * ev.t / S),
        diffTrips: ev.diffTrips != null ? ev.diffTrips : (Math.abs(v1 - v2) * ev.t / S),
        d1: p1.dist,
        d2: p2.dist,
        shortLabel: shortLabel
      };
    });

    var meetCount = meetTimes.length;
    var chaseCount = chaseTimes.length;
    var overlapCount = events.filter(function (e) { return e.type === 'overlap'; }).length;

    return {
      S: S,
      v1: v1,
      v2: v2,
      mode: mode,
      maxTime: maxTime,
      events: events,
      stats: {
        meetCount: meetCount,
        chaseCount: chaseCount,
        overlapCount: overlapCount,
        totalUnique: events.length,
        d1Total: v1 * maxTime,
        d2Total: v2 * maxTime,
        sumTripsTotal: (v1 + v2) * maxTime / S,
        diffTripsTotal: Math.abs(v1 - v2) * maxTime / S
      }
    };
  }

  /**
   * 生成某角色在 [0, maxTime] 内的 S-T 折线关键拐点序列 [{t, pos}, ...]
   */
  function buildPolylinePoints(S, v, maxTime, startEnd) {
    var pts = [];
    var p0 = getPositionAt(S, v, 0, startEnd);
    pts.push({ t: 0, pos: p0.pos });
    if (v <= EPS || S <= EPS || maxTime <= EPS) {
      pts.push({ t: maxTime, pos: p0.pos });
      return pts;
    }
    var stepTime = S / v;
    var n = 1;
    while (n * stepTime < maxTime - EPS && n < 400) {
      var tn = n * stepTime;
      var isOdd = n % 2 === 1;
      var pos = startEnd === 'A' ? (isOdd ? S : 0) : (isOdd ? 0 : S);
      pts.push({ t: tn, pos: pos });
      n++;
    }
    var pEnd = getPositionAt(S, v, maxTime, startEnd);
    pts.push({ t: maxTime, pos: pEnd.pos });
    return pts;
  }

  /**
   * 发车间隔模型计算：
   * 给定迎面间隔 tMeet、背后追及间隔 tChase，反求发车间隔 T = 2*tMeet*tChase/(tMeet+tChase)
   */
  function calcBusInterval(tMeet, tChase) {
    if (tMeet <= 0 || tChase <= 0) return null;
    var T = (2 * tMeet * tChase) / (tMeet + tChase);
    // 设车距 D = tMeet * tChase，则 vBus + vMan = tChase, vBus - vMan = tMeet
    var vRatio = (tChase + tMeet) / (tChase - tMeet);
    return {
      dispatchInterval: T,
      speedRatioBusToMan: isFinite(vRatio) ? vRatio : null
    };
  }

  /**
   * 格式化数字（消除浮点尾差，最多保留 2 位小数）
   */
  function fmtNum(val) {
    if (val == null || !isFinite(val)) return '0';
    var rounded = Math.round(val * 100) / 100;
    if (Math.abs(rounded) < 1e-9) return '0';
    return String(rounded);
  }

  var SimMath = {
    getPositionAt: getPositionAt,
    computeEvents: computeEvents,
    buildPolylinePoints: buildPolylinePoints,
    calcBusInterval: calcBusInterval,
    fmtNum: fmtNum
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = SimMath;
  } else {
    global.SimMath = SimMath;
  }
})(typeof window !== 'undefined' ? window : globalThis);
