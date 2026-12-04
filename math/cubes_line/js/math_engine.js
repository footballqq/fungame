/**
 * 精确有理数体对角线穿格数学引擎（零浮点误差）
 * 坐标系约定：
 *   长 a -> X 轴 (0..a)
 *   宽 b -> Z 轴 (0..b)
 *   高 c -> Y 轴 (0..c)
 */

export function gcd(x, y) {
  let a = Math.abs(Math.trunc(x));
  let b = Math.abs(Math.trunc(y));
  while (b !== 0) {
    const temp = b;
    b = a % b;
    a = temp;
  }
  return a;
}

export function gcd3(x, y, z) {
  return gcd(gcd(x, y), z);
}

/**
 * 计算长宽高为 (a, b, c) 的长方体体对角线穿格数据
 * @param {number} a 长 (正整数)
 * @param {number} b 宽 (正整数)
 * @param {number} c 高 (正整数)
 */
export function computeDiagonalData(a, b, c) {
  const crossingMap = new Map();

  function addCrossing(num, den, axis) {
    const g = gcd(num, den);
    const p = num / g;
    const q = den / g;
    const key = `${p}/${q}`;
    if (!crossingMap.has(key)) {
      crossingMap.set(key, { p, q, t: p / q, axes: new Set() });
    }
    crossingMap.get(key).axes.add(axis);
  }

  for (let i = 1; i < a; i++) addCrossing(i, a, 'x');
  for (let j = 1; j < b; j++) addCrossing(j, b, 'z');
  for (let k = 1; k < c; k++) addCrossing(k, c, 'y');

  // 使用交叉相乘精确排序所有内部穿越时刻 t = p/q
  const events = Array.from(crossingMap.values()).sort((u, v) => u.p * v.q - v.p * u.q);

  let faceCount = 0;
  let edgeCount = 0;
  let vertexCount = 0;

  events.forEach((ev) => {
    const count = ev.axes.size;
    if (count === 1) {
      ev.type = 'face';
      ev.label = '穿面 (1个面)';
      faceCount += 1;
    } else if (count === 2) {
      ev.type = 'edge';
      ev.label = '穿棱 (同时穿2个面)';
      edgeCount += 1;
    } else {
      ev.type = 'vertex';
      ev.label = '穿顶点 (同时穿3个面)';
      vertexCount += 1;
    }
  });

  // 构造参数区间 [0, t1], [t1, t2], ..., [tLast, 1]
  const boundaries = [0, ...events.map((e) => e.t), 1];
  const cubes = [];

  for (let m = 0; m < boundaries.length - 1; m++) {
    const tStart = boundaries[m];
    const tEnd = boundaries[m + 1];
    const tMid = (tStart + tEnd) / 2;

    const ix = Math.min(a - 1, Math.floor(a * tMid));
    const iy = Math.min(c - 1, Math.floor(c * tMid)); // 竖直高度层
    const iz = Math.min(b - 1, Math.floor(b * tMid));

    cubes.push({
      index: m,
      ix,
      iy,
      iz,
      tStart,
      tEnd,
      entryEvent: m > 0 ? events[m - 1] : null
    });
  }

  // 计算 2D 俯视图投影格子数 (a × b)
  const topSquareSet = new Set();
  const topSquares = [];
  cubes.forEach((cube) => {
    const key = `${cube.ix},${cube.iz}`;
    if (!topSquareSet.has(key)) {
      topSquareSet.add(key);
      topSquares.push({ ix: cube.ix, iz: cube.iz });
    }
  });

  const gab = gcd(a, b);
  const gbc = gcd(b, c);
  const gca = gcd(c, a);
  const gabc = gcd3(a, b, c);
  const formulaN = a + b + c - gab - gbc - gca + gabc;
  const topN = a + b - gab;

  return {
    a,
    b,
    c,
    cubes,
    events,
    topSquares,
    counts: { face: faceCount, edge: edgeCount, vertex: vertexCount },
    gcds: { gab, gbc, gca, gabc },
    totalN: formulaN,
    topN
  };
}
