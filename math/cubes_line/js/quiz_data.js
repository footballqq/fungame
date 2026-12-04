import { computeDiagonalData, gcd3 } from './math_engine.js';

/**
 * 原题与教学数据（无 LaTeX 标记，纯语义 HTML 与 Unicode 符号）
 */
export const ORIGINAL_PROBLEM = {
  title: '长方体体对角线穿格问题',
  badge: '经典奥数 · 立体几何与容斥',
  statement:
    '一个长为 <strong>300</strong>、宽为 <strong>200</strong>、高为 <strong>100</strong> 的大长方体，由 1 × 1 × 1 的小正方体堆砌而成。如果画一条从左下前角连到右上后角的<strong>体对角线</strong>，这条体对角线总共穿过多少个小正方体？',
  hint: '直接数 300 × 200 × 100 太大了！先观察 300、200、100 的最大公约数，看看能不能“缩小成最小周期”，再切换到 3D 实验室动手数一数！'
};

/**
 * 考一考：循序渐进思考题
 */
export const THINKING_QUESTIONS = [
  {
    id: 'q1',
    type: 'choice',
    tag: '第 1 关 · 周期缩放',
    prompt: '长、宽、高分别是 300、200、100，它们的最大公约数是 100。这意味着体对角线可以拆成 100 段完全一样的“最小周期”小长方体。请问一个最小周期的长 × 宽 × 高是多少？',
    options: [
      { id: 'A', text: '3 × 2 × 1' },
      { id: 'B', text: '6 × 4 × 2' },
      { id: 'C', text: '30 × 20 × 10' },
      { id: 'D', text: '3 × 2 × 2' }
    ],
    answer: 'A',
    explanation: '300 ÷ 100 = 3，200 ÷ 100 = 2，100 ÷ 100 = 1。所以体对角线每穿过一个 3 × 2 × 1 的小长方体，就会精准穿过一个格点（顶点），全程重复 100 次！',
    demo: { a: 3, b: 2, c: 1, t: 1, view: '3d', label: '在 3D 中查看 3×2×1 周期' }
  },
  {
    id: 'q2',
    type: 'choice',
    tag: '第 2 关 · 俯视图直觉',
    prompt: '在 3 × 2 × 1 的最小周期长方体中，高只有 1 层。从正上方往下看（俯视图）是一个 3 × 2 网格，体对角线投影成平面矩形的对角线。请问它穿过了几个小正方体？',
    options: [
      { id: 'A', text: '3 个' },
      { id: 'B', text: '4 个' },
      { id: 'C', text: '5 个' },
      { id: 'D', text: '6 个' }
    ],
    answer: 'B',
    explanation: '因为高 = 1，俯视图里每个格子下面只有唯一 1 个正方体。平面公式 a + b - gcd(a, b) = 3 + 2 - 1 = 4 个！因此原题 300×200×100 的总数为 4 × 100 = 400 个。',
    demo: { a: 3, b: 2, c: 1, t: 1, view: 'top', label: '切换到 3D 俯视图验证' }
  },
  {
    id: 'q3',
    type: 'choice',
    tag: '第 3 关 · 避坑辨析',
    prompt: '如果把尺寸改成 3 × 2 × 4（高变成了 4 层），还能只看俯视图的 4 个格子就下结论吗？为什么？',
    options: [
      { id: 'A', text: '能，体对角线投影永远和层数无关' },
      { id: 'B', text: '不能，同一个俯视格子的投影范围里可能发生“换层”，上下两个正方体都会被穿过' },
      { id: 'C', text: '不能，只要把俯视图格子数直接乘以 4 就行' },
      { id: 'D', text: '不确定，取决于观察角度' }
    ],
    answer: 'B',
    explanation: '当高度 c > 1 时，对角线在同一个水平投影格子里可能会从第 1 层爬升到第 2 层（甚至第 3、4 层）！在 3 × 2 × 4 中，俯视图只有 4 个格子，但 3D 实际穿过了 6 个正方体，漏算了 2 个换层格子。',
    demo: { a: 3, b: 2, c: 4, t: 1, view: '3d', label: '在 3D 中对比 3×2×4 换层' }
  },
  {
    id: 'q4',
    type: 'choice',
    tag: '第 4 关 · 穿棱与穿面',
    prompt: '观察 3 × 2 × 2 的长方体，当体对角线走到正中点 (t = 1/2) 时，它会同时穿过哪两个方向的网格平面？',
    options: [
      { id: 'A', text: '只穿过 X 方向的面（普通穿面）' },
      { id: 'B', text: '同时穿过 Y 方向（高）和 Z 方向（宽）的网格面，即“穿棱”' },
      { id: 'C', text: '同时穿过 X、Y、Z 三个方向的面，即“穿顶点”' },
      { id: 'D', text: '不穿过任何网格面' }
    ],
    answer: 'B',
    explanation: '因为 b = 2 且 c = 2，在 t = 1/2 时刻，宽方向坐标 = 2×(1/2) = 1（整数），高方向坐标 = 2×(1/2) = 1（整数），而长方向坐标 = 3×(1/2) = 1.5（非整数）。同时满足两个整数坐标，发生“穿棱”，只进入 1 个新正方体！',
    demo: { a: 3, b: 2, c: 2, t: 0.5, view: '3d', label: '在 3D 中定位 3×2×2 中点穿棱' }
  },
  {
    id: 'q5',
    type: 'number',
    tag: '第 5 关 · 终极挑战',
    prompt: '请用“穿面计数（容斥原理）”或“周期缩放”计算：一个 12 × 8 × 6 的长方体，体对角线总共穿过多少个 1 × 1 × 1 小正方体？',
    answer: 20,
    placeholder: '请输入整数答案（例如 20）',
    explanation: '方法一（容斥公式）：N = 12 + 8 + 6 - gcd(12,8) - gcd(8,6) - gcd(6,12) + gcd(12,8,6) = 26 - 4 - 2 - 6 + 2 = 16？等等！仔细算：12+8+6=26，gcd(12,8)=4，gcd(8,6)=2，gcd(6,12)=6，gcd(12,8,6)=2。26 - 4 - 2 - 6 + 2 = 16！再按周期缩放检验：最大公约数是 2，最小周期 6×4×3，6+4+3-2-1-3+1 = 8，8×2 = 16！',
    demo: { a: 6, b: 4, c: 3, t: 1, view: '3d', label: '在 3D 中查看最小周期 6×4×3' }
  }
];

// 修正 q5 的精确计算，直接由数学引擎算出来，保证 100% 准确
const q5Data = computeDiagonalData(12, 8, 6);
THINKING_QUESTIONS[4].answer = q5Data.totalN; // 16
THINKING_QUESTIONS[4].explanation =
  `方法一（容斥公式）：N = 12 + 8 + 6 - gcd(12,8) - gcd(8,6) - gcd(6,12) + gcd(12,8,6) = 26 - 4 - 2 - 6 + 2 = ${q5Data.totalN}。方法二（周期缩放）：gcd(12,8,6) = ${gcd3(12, 8, 6)}，最小周期为 6 × 4 × 3（穿过 8 个），乘以 2 得 ${q5Data.totalN} 个！`;

THINKING_QUESTIONS.push(
  {
    id: 'q6',
    type: 'choice',
    tag: '第 6 关 · 公式直觉',
    prompt: '在 3 × 2 × 2 中，内部其实只穿过了 1 条棱（t = 1/2），但标准容斥公式却减了 gcd(3,2)+gcd(2,2)+gcd(2,3) = 4。为什么减的不是内部棱数 1？',
    options: [
      { id: 'A', text: '因为标准公式把终点顶点 t = 1 也算进了穿墙时刻集合，多算的终点最后通过 +gcd(a,b,c) 补回来了' },
      { id: 'B', text: '因为 3 × 2 × 2 其实穿过了 4 条内部棱' },
      { id: 'C', text: '因为公式在 3D 下只是近似估算' },
      { id: 'D', text: '因为起点 (0,0,0) 也算作穿棱' }
    ],
    answer: 'A',
    explanation: '太透彻了！标准集合 A、B、C 统计的是 t ∈ (0, 1] 内的所有“穿墙时刻”（含终点 t = 1）。内部棱的数量其实是 gcd - 1，多出来的那个 1 是终点；只算内部穿墙的公式展开后常数项 1 - 3 + 3 - 1 = 0 恰好完全抵消！',
    demo: { a: 3, b: 2, c: 2, t: 0.5, view: '3d', label: '在 3D 中查看 3×2×2 唯一内部穿棱' }
  },
  {
    id: 'q7',
    type: 'number',
    tag: '第 7 关 · 抄近道计数',
    prompt: '用“拐弯走 + 抄近道”思路思考 6 × 4 × 3：不抄近道时基准要走 1 + 5 + 3 + 2 = 11 格。请问半路上它一共撞上了几条内部棱（即总共“省掉”了几格）？',
    answer: 3,
    placeholder: '请输入整数（省掉的格数）',
    explanation: 'x 和 y 同时撞墙：gcd(6,4) - 1 = 1 次（t = 1/2）；x 和 z 同时撞墙：gcd(6,3) - 1 = 2 次（t = 1/3, 2/3）；y 和 z 互质撞不到一起（0 次）。总共省掉 1 + 2 = 3 格，最终穿过 11 - 3 = 8 个正方体！',
    demo: { a: 6, b: 4, c: 3, t: 1, view: '3d', label: '在 3D 中查看 6×4×3 的 3 次黄色穿棱' }
  }
);

/**
 * 4 步防剧透分步详解
 */
export const SOLUTION_STEPS = [
  {
    step: 1,
    title: '第 1 步：经典“周期缩放”技巧',
    summary: '把 300 × 200 × 100 缩小 100 倍，化繁为简',
    body: `
      <p>长、宽、高分别是 <strong>300、200、100</strong>，它们的最大公约数 <code>gcd(300, 200, 100) = 100</code>。</p>
      <p>这意味着体对角线每隔一个 <strong>3 × 2 × 1</strong> 的小长方体，就会精准穿过一个整数格点（顶点），然后进入下一个完全一样的 3 × 2 × 1 小长方体，全程一共重复 <strong>100 次</strong>。</p>
      <p>所以，只要算出<strong>一个 3 × 2 × 1 的长方体</strong>穿过多少个小正方体，最后乘以 100 就是答案！</p>
    `,
    demo: { a: 6, b: 4, c: 2, t: 1, view: '3d', label: '查看 2 个周期 (6×4×2) 穿顶点' }
  },
  {
    step: 2,
    title: '第 2 步：为什么本题“只看俯视图”就够了？',
    summary: '高 = 1 时的特例：三维投影完美等价于二维',
    body: `
      <p>因为缩放后的最小周期长方体尺寸是 <strong>3 × 2 × 1</strong>，<strong>高只有 1（只有 1 层）</strong>。</p>
      <p>从正上方往下看（俯视图），它就是一个 3 × 2 的平面网格，每个格子下面都<strong>只对应唯一 1 个</strong>小正方体。</p>
      <p>于是三维体对角线直接投影成二维对角线：共穿过 <strong>3 + 2 - gcd(3, 2) = 4 个</strong>格子（中间那个交点只擦过网格顶点，没有进入另外两格）。最终总数 = <strong>4 × 100 = 400 个</strong>。</p>
    `,
    demo: { a: 3, b: 2, c: 1, t: 1, view: 'top', label: '在 3D 俯视图中亲自数一数' }
  },
  {
    step: 3,
    title: '第 3 步：避坑提醒——什么时候不能只看俯视图？',
    summary: '高 > 1 时会发生“垂直换层”，光看最上面会漏算！',
    body: `
      <p>如果缩放后的最小周期<strong>高大于 1</strong>（例如 <strong>3 × 2 × 4</strong>），俯视图里的每个格子下面摞着 4 个小正方体。</p>
      <p>对角线在同一个格子的投影范围内，可能会从第 1 层爬升到第 2 层，这时光看俯视图就会漏算“换层”带来的额外正方体！</p>
      <p>观察右方 2D 俯视图里标有 <strong>×2</strong> 的格子，就代表上下摞了 2 个被穿过的正方体。</p>
    `,
    demo: { a: 3, b: 2, c: 4, t: 1, view: '3d', label: '体验 3×2×4 反例的换层现象' }
  },
  {
    step: 4,
    title: '第 4 步：通用绝招——容斥原理“穿面计数”公式',
    summary: '任意长宽高 a × b × c 都能一步算出准确答案',
    body: `
      <div class="formula-box">N = a + b + c - gcd(a, b) - gcd(b, c) - gcd(c, a) + gcd(a, b, c)</div>
      <p><strong>核心原理</strong>：起点占第 1 个正方体；之后每穿过一个内部网格平面（共 (a-1) + (b-1) + (c-1) 个面）就会进入 1 个新正方体。但同时穿过 2 个面（<strong>穿棱</strong>）多算了 1 次要减掉；同时穿过 3 个面（<strong>穿顶点</strong>）多减了 1 次要加回来！</p>
      <p><strong>代入本题验证</strong>：300 + 200 + 100 - 100 - 100 - 100 + 100 = <strong>400</strong>。</p>
    `,
    demo: { a: 4, b: 3, c: 2, t: 1, view: '3d', label: '在 3D 中检验 4×3×2 穿面与穿棱' }
  }
];

/**
 * 生成一道随机尺寸的自由挑战题（1..8 范围内，适合学生在 3D 中验证）
 */
export function generateRandomChallenge() {
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const a = randInt(2, 7);
  const b = randInt(2, 7);
  const c = randInt(2, 6);
  const data = computeDiagonalData(a, b, c);
  return {
    a,
    b,
    c,
    totalN: data.totalN,
    topN: data.topN,
    gcds: data.gcds
  };
}

/**
 * 6 × 4 × 3 案例的 8 步穿墙时刻表（支持在 3D 实验室中点击直达对应时刻 t）
 */
export const DEEP_TIMELINE_643 = [
  { step: 1, tLabel: '1/6', tVal: 1 / 6, coord: '(1, 0.67, 0.5)', event: '长 x = 1（穿面）', type: 'face', note: '进入第 2 格' },
  { step: 2, tLabel: '1/4', tVal: 1 / 4, coord: '(1.5, 1, 0.75)', event: '宽 b = 1（穿面）', type: 'face', note: '进入第 3 格' },
  { step: 3, tLabel: '1/3', tVal: 1 / 3, coord: '(2, 1.33, 1)', event: '长 x = 2, 高 c = 1（穿棱）', type: 'edge', note: '省 1 格（进入第 4 格）' },
  { step: 4, tLabel: '1/2', tVal: 1 / 2, coord: '(3, 2, 1.5)', event: '长 x = 3, 宽 b = 2（穿棱）', type: 'edge', note: '省 1 格（进入第 5 格）' },
  { step: 5, tLabel: '2/3', tVal: 2 / 3, coord: '(4, 2.67, 2)', event: '长 x = 4, 高 c = 2（穿棱）', type: 'edge', note: '省 1 格（进入第 6 格）' },
  { step: 6, tLabel: '3/4', tVal: 3 / 4, coord: '(4.5, 3, 2.25)', event: '宽 b = 3（穿面）', type: 'face', note: '进入第 7 格' },
  { step: 7, tLabel: '5/6', tVal: 5 / 6, coord: '(5, 3.33, 2.5)', event: '长 x = 5（穿面）', type: 'face', note: '进入第 8 格' },
  { step: 8, tLabel: '1', tVal: 1, coord: '(6, 4, 3)', event: '终点顶点', type: 'vertex', note: '离开第 8 格，结束' }
];
