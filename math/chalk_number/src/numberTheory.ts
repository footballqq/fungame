import { Card, EvalResult, PropertyDef, PropertyId } from './types';

export const PROPERTIES: PropertyDef[] = [
  // === 勾股与几何类 (geometry) ===
  {
    id: 'hypotenuse',
    name: '勾股弦数',
    category: 'geometry',
    rarity: '普通',
    baseBonus: 10,
    multBonus: 0.8,
    color: '#93c5fd',
    rule: '可作整数直角三角形斜边 c（至少含一个 4k+1 型素因子）',
    examples: '5, 10, 13, 15, 17, 20, 25, 26, 29, 34, 37, 41',
  },
  {
    id: 'triangular',
    name: '三角形数',
    category: 'geometry',
    rarity: '普通',
    baseBonus: 12,
    multBonus: 1.0,
    color: '#60a5fa',
    rule: '≥ 3 且可排成正三角形点阵的数 k(k+1)/2',
    examples: '3, 6, 10, 15, 21, 28, 36, 45, 55, 120, 153',
  },
  {
    id: 'square',
    name: '完全平方数',
    category: 'geometry',
    rarity: '普通',
    baseBonus: 14,
    multBonus: 1.2,
    color: '#6ee7b7',
    rule: '≥ 4 且等于某个整数平方的数 (k<sup>2</sup>)',
    examples: '4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144',
  },
  {
    id: 'pythagoreanPrime',
    name: '勾股素数',
    category: 'geometry',
    rarity: '进阶',
    baseBonus: 18,
    multBonus: 1.8,
    color: '#38bdf8',
    rule: '形如 4k+1 的素数，可唯一表示为两整数平方和',
    examples: '5, 13, 17, 29, 37, 41, 53, 61, 73, 89, 97',
  },
  {
    id: 'pentagonal',
    name: '五边形数',
    category: 'geometry',
    rarity: '进阶',
    baseBonus: 16,
    multBonus: 1.6,
    color: '#34d399',
    rule: '≥ 5 且可排成五边形点阵的数 k(3k−1)/2',
    examples: '5, 12, 22, 35, 51, 70, 92, 117, 145',
  },
  {
    id: 'hexagonal',
    name: '六边形数',
    category: 'geometry',
    rarity: '进阶',
    baseBonus: 16,
    multBonus: 1.6,
    color: '#2dd4bf',
    rule: '≥ 6 且可排成六边形点阵的数 k(2k−1)',
    examples: '6, 15, 28, 45, 66, 91, 120, 153',
  },
  {
    id: 'centeredSquare',
    name: '中心正方形数',
    category: 'geometry',
    rarity: '进阶',
    baseBonus: 18,
    multBonus: 1.8,
    color: '#a7f3d0',
    rule: '≥ 5 且由中心点外扩正方形点阵构成 2k(k−1)+1',
    examples: '5, 13, 25, 41, 61, 85, 113, 145',
  },
  {
    id: 'centeredHex',
    name: '中心六边形数',
    category: 'geometry',
    rarity: '进阶',
    baseBonus: 20,
    multBonus: 2.0,
    color: '#fbbf24',
    rule: '≥ 7 且可排成蜂窝状正六边形点阵 3k(k−1)+1',
    examples: '7, 19, 37, 61, 91, 127, 169',
  },
  {
    id: 'cube',
    name: '完全立方数',
    category: 'geometry',
    rarity: '稀有',
    baseBonus: 28,
    multBonus: 2.5,
    color: '#a78bfa',
    rule: '≥ 8 且等于某个整数立方的数 (k<sup>3</sup>)',
    examples: '8, 27, 64, 125, 216, 343, 512, 729',
  },
  {
    id: 'squareTriangular',
    name: '三角平方数',
    category: 'geometry',
    rarity: '稀有',
    baseBonus: 46,
    multBonus: 4.0,
    color: '#c084fc',
    rule: '≥ 36 且同时是三角形数与完全平方数',
    examples: '36, 1225, 41616',
  },

  // === 因子与整除类 (divisor) ===
  {
    id: 'semiprime',
    name: '半素数',
    category: 'divisor',
    rarity: '普通',
    baseBonus: 10,
    multBonus: 0.8,
    color: '#cbd5e1',
    rule: '恰好是两个素数的乘积（两个素数可相同）',
    examples: '4, 6, 9, 10, 14, 15, 21, 22, 25, 26, 33, 35',
  },
  {
    id: 'highlyComposite',
    name: '高合成数',
    category: 'divisor',
    rarity: '进阶',
    baseBonus: 22,
    multBonus: 2.0,
    color: '#fcd34d',
    rule: '≥ 4 且正因数个数严格多于任何比它小的正整数',
    examples: '4, 6, 12, 24, 36, 48, 60, 120, 180, 240, 360',
  },
  {
    id: 'amicable',
    name: '亲和数',
    category: 'divisor',
    rarity: '传说',
    baseBonus: 72,
    multBonus: 5.5,
    color: '#f9a8d4',
    rule: '与另一不同整数互为真因数之和 (如 220 与 284)',
    examples: '220, 284, 1184, 1210, 2620, 2924',
  },
  {
    id: 'perfect',
    name: '完全数',
    category: 'divisor',
    rarity: '传说',
    baseBonus: 82,
    multBonus: 6.5,
    color: '#fde068',
    rule: '等于其所有真因数之和的极稀有完美整数',
    examples: '6, 28, 496, 8128',
  },

  // === 十进制位运算与趣味数字 (digit) ===
  {
    id: 'harshad',
    name: '哈沙德数',
    category: 'digit',
    rarity: '普通',
    baseBonus: 12,
    multBonus: 0.9,
    color: '#fdba74',
    rule: '≥ 10 且能被自身各位数字之和整除的数',
    examples: '10, 12, 18, 20, 21, 24, 27, 36, 100, 153',
  },
  {
    id: 'happy',
    name: '快乐数',
    category: 'digit',
    rarity: '普通',
    baseBonus: 14,
    multBonus: 1.2,
    color: '#fda4af',
    rule: '≥ 7 且反复求各位数字平方和最终收敛于 1',
    examples: '7, 10, 13, 19, 23, 28, 31, 32, 44, 68, 100',
  },
  {
    id: 'palindrome',
    name: '回文数',
    category: 'digit',
    rarity: '进阶',
    baseBonus: 18,
    multBonus: 1.6,
    color: '#fde068',
    rule: '≥ 10 且正序与倒序书写完全一致的整数',
    examples: '11, 22, 55, 101, 121, 131, 171, 252, 1331',
  },
  {
    id: 'smith',
    name: '史密斯数',
    category: 'digit',
    rarity: '进阶',
    baseBonus: 20,
    multBonus: 1.8,
    color: '#fb923c',
    rule: '合数且各位数字之和等于所有质因数的数字和总和',
    examples: '4, 22, 27, 58, 85, 94, 121, 166, 202',
  },
  {
    id: 'emirp',
    name: '绝妙素数',
    category: 'digit',
    rarity: '进阶',
    baseBonus: 22,
    multBonus: 2.0,
    color: '#67e8f9',
    rule: '本身是素数，倒序书写后是另一个不同的素数（不含回文）',
    examples: '13, 17, 31, 37, 71, 73, 79, 97, 107, 113',
  },
  {
    id: 'palindromicPrime',
    name: '回文素数',
    category: 'digit',
    rarity: '稀有',
    baseBonus: 28,
    multBonus: 2.6,
    color: '#f472b6',
    rule: '≥ 11 且同时满足素数与回文数条件',
    examples: '11, 101, 131, 151, 181, 191, 313, 727',
  },
  {
    id: 'automorphic',
    name: '自守数',
    category: 'digit',
    rarity: '稀有',
    baseBonus: 30,
    multBonus: 2.8,
    color: '#34d399',
    rule: '≥ 5 且平方后末尾几位数恰好等于该数本身',
    examples: '5 (25), 6 (36), 25 (625), 76 (5776), 376, 625',
  },
  {
    id: 'kaprekar',
    name: '卡普雷卡尔数',
    category: 'digit',
    rarity: '稀有',
    baseBonus: 36,
    multBonus: 3.2,
    color: '#facc15',
    rule: '≥ 9 且平方拆成左右两段（右段 > 0）相加等于原数',
    examples: '9 (8+1), 45 (20+25), 55, 99, 297, 703',
  },
  {
    id: 'keith',
    name: '凯斯数',
    category: 'digit',
    rarity: '稀有',
    baseBonus: 42,
    multBonus: 3.6,
    color: '#a3e635',
    rule: '≥ 10 且以各位作初项按类斐波那契递推能重新生成自身',
    examples: '14, 19, 28, 47, 61, 75, 197, 742',
  },
  {
    id: 'narcissistic',
    name: '水仙花数',
    category: 'digit',
    rarity: '传说',
    baseBonus: 72,
    multBonus: 5.5,
    color: '#f472b6',
    rule: '≥ 100 且各位数字的「位数次幂」之和等于本身',
    examples: '153 (1<sup>3</sup>+5<sup>3</sup>+3<sup>3</sup>), 370, 371, 407, 1634',
  },
  {
    id: 'vampire',
    name: '吸血鬼数',
    category: 'digit',
    rarity: '传说',
    baseBonus: 82,
    multBonus: 6.5,
    color: '#fb7185',
    rule: '偶数位且可拆成两等长因数之积（含原数全部数字且不全以 0 结尾）',
    examples: '1260 (21×60), 1395 (15×93), 1435, 1530, 1827',
  },
  {
    id: 'factorion',
    name: '阶乘和数',
    category: 'digit',
    rarity: '传说',
    baseBonus: 92,
    multBonus: 7.5,
    color: '#fbbf24',
    rule: '≥ 10 且各位数字阶乘之和等于本身（全宇宙仅 145、40585 等极少数）',
    examples: '145 (1!+4!+5!), 40585',
  },
  {
    id: 'kaprekarConst',
    name: '卡普雷卡尔常数',
    category: 'digit',
    rarity: '传说',
    baseBonus: 110,
    multBonus: 8.5,
    color: '#fde068',
    rule: '四位数重排最大减最小最终恒收敛于神秘常数 6174',
    examples: '6174 (7641−1467=6174)',
  },
  {
    id: 'cyclic',
    name: '循环数',
    category: 'digit',
    rarity: '传说',
    baseBonus: 120,
    multBonus: 9.5,
    color: '#22d3ee',
    rule: '乘以 1 至 6 后数字顺序发生完美循环移位的六位奇迹数',
    examples: '142857 (×2=285714, ×3=428571)',
  },

  // === 经典数列与稀有结构 (sequence) ===
  {
    id: 'prime',
    name: '素数',
    category: 'sequence',
    rarity: '普通',
    baseBonus: 14,
    multBonus: 1.2,
    color: '#67e8f9',
    rule: '大于 1 且仅能被 1 和自身整除的自然数',
    examples: '2, 3, 5, 7, 11, 13, 17, 19, 23, 37, 131',
  },
  {
    id: 'twinPrime',
    name: '孪生素数',
    category: 'sequence',
    rarity: '进阶',
    baseBonus: 16,
    multBonus: 1.5,
    color: '#7dd3fc',
    rule: '素数 p 且 p−2 或 p+2 同为素数',
    examples: '3, 5, 7, 11, 13, 17, 19, 29, 31, 41, 43',
  },
  {
    id: 'fibonacci',
    name: '斐波那契数',
    category: 'sequence',
    rarity: '进阶',
    baseBonus: 18,
    multBonus: 1.8,
    color: '#fbbf24',
    rule: '≥ 2 且属于斐波那契数列 (F<sub>n</sub> = F<sub>n-1</sub> + F<sub>n-2</sub>)',
    examples: '2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233',
  },
  {
    id: 'powerOf2',
    name: '2的幂',
    category: 'sequence',
    rarity: '进阶',
    baseBonus: 20,
    multBonus: 1.8,
    color: '#38bdf8',
    rule: '≥ 2 且形如 2<sup>k</sup> 的二进制基准数',
    examples: '2, 4, 8, 16, 32, 64, 128, 256, 512, 1024',
  },
  {
    id: 'catalan',
    name: '卡特兰数',
    category: 'sequence',
    rarity: '稀有',
    baseBonus: 30,
    multBonus: 2.8,
    color: '#818cf8',
    rule: '≥ 2 且属于组合数学经典卡特兰数列 C<sub>k</sub>',
    examples: '2, 5, 14, 42, 132, 429, 1430',
  },
  {
    id: 'factorial',
    name: '阶乘数',
    category: 'sequence',
    rarity: '稀有',
    baseBonus: 32,
    multBonus: 3.0,
    color: '#f59e0b',
    rule: '≥ 6 且形如 n! 的阶乘乘积',
    examples: '6, 24, 120, 720, 5040, 40320',
  },
  {
    id: 'mersennePrime',
    name: '梅森素数',
    category: 'sequence',
    rarity: '稀有',
    baseBonus: 40,
    multBonus: 3.5,
    color: '#22d3ee',
    rule: '形如 2<sup>p</sup> − 1 的稀有素数',
    examples: '3, 7, 31, 127, 8191, 131071',
  },
  {
    id: 'fermatPrime',
    name: '费马素数',
    category: 'sequence',
    rarity: '稀有',
    baseBonus: 44,
    multBonus: 4.0,
    color: '#e879f9',
    rule: '形如 2<sup>2^n</sup> + 1 的素数（已知仅 5 个）',
    examples: '3, 5, 17, 257, 65537',
  },
  {
    id: 'taxicab',
    name: '出租车数',
    category: 'sequence',
    rarity: '传说',
    baseBonus: 130,
    multBonus: 11.0,
    color: '#fde068',
    rule: '能用两种不同方式表示为两正整数立方和（终极数论彩蛋）',
    examples: '1729 (1<sup>3</sup>+12<sup>3</sup> = 9<sup>3</sup>+10<sup>3</sup>), 4104',
  },
];

export const PROPERTY_MAP: Record<PropertyId, PropertyDef> = Object.fromEntries(
  PROPERTIES.map((p) => [p.id, p])
) as Record<PropertyId, PropertyDef>;

function isExactSquare(x: number): boolean {
  if (!Number.isInteger(x) || x < 0) return false;
  const r = Math.round(Math.sqrt(x));
  return r * r === x;
}

function digitSum(n: number): number {
  let sum = 0;
  let temp = n;
  while (temp > 0) {
    sum += temp % 10;
    temp = Math.floor(temp / 10);
  }
  return sum;
}

function sumProperDivisors(n: number): number {
  if (n < 2) return 0;
  let sum = 1;
  const limit = Math.floor(Math.sqrt(n));
  for (let d = 2; d <= limit; d++) {
    if (n % d === 0) {
      sum += d;
      const other = n / d;
      if (other !== d) sum += other;
    }
  }
  return sum;
}

export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  const limit = Math.floor(Math.sqrt(n));
  for (let d = 3; d <= limit; d += 2) {
    if (n % d === 0) return false;
  }
  return true;
}

export function isTwinPrime(n: number): boolean {
  return isPrime(n) && (isPrime(n - 2) || isPrime(n + 2));
}

export function isHypotenuseNumber(n: number): boolean {
  if (!Number.isInteger(n) || n < 5) return false;
  let temp = n;
  while (temp % 2 === 0) temp /= 2;
  for (let d = 3; d * d <= temp; d += 2) {
    if (temp % d === 0) {
      if (d % 4 === 1) return true;
      while (temp % d === 0) temp /= d;
    }
  }
  return temp > 1 && temp % 4 === 1;
}

export function isPythagoreanPrime(n: number): boolean {
  return isPrime(n) && n % 4 === 1;
}

export function isCenteredHexagonal(n: number): boolean {
  if (!Number.isInteger(n) || n < 7) return false;
  const disc = 12 * n - 3;
  if (!isExactSquare(disc)) return false;
  const s = Math.round(Math.sqrt(disc));
  return (3 + s) % 6 === 0;
}

export function isPentagonal(n: number): boolean {
  if (!Number.isInteger(n) || n < 5) return false;
  const disc = 24 * n + 1;
  if (!isExactSquare(disc)) return false;
  const s = Math.round(Math.sqrt(disc));
  return (1 + s) % 6 === 0;
}

export function isHexagonal(n: number): boolean {
  if (!Number.isInteger(n) || n < 6) return false;
  const disc = 8 * n + 1;
  if (!isExactSquare(disc)) return false;
  const s = Math.round(Math.sqrt(disc));
  return (1 + s) % 4 === 0;
}

export function isCenteredSquare(n: number): boolean {
  if (!Number.isInteger(n) || n < 5) return false;
  return isExactSquare(2 * n - 1);
}

export function isPalindrome(n: number): boolean {
  if (!Number.isInteger(n) || n < 10) return false;
  const s = String(n);
  return s === s.split('').reverse().join('');
}

export function isPalindromicPrime(n: number): boolean {
  return n >= 11 && isPrime(n) && isPalindrome(n);
}

export function isEmirp(n: number): boolean {
  if (!Number.isInteger(n) || n < 13 || !isPrime(n)) return false;
  const rev = Number(String(n).split('').reverse().join(''));
  return rev !== n && isPrime(rev);
}

export function isNarcissistic(n: number): boolean {
  if (!Number.isInteger(n) || n < 100) return false;
  const digits = String(n).split('').map(Number);
  const p = digits.length;
  let sum = 0;
  for (const d of digits) sum += Math.pow(d, p);
  return sum === n;
}

export function isPerfectSquare(n: number): boolean {
  if (!Number.isInteger(n) || n < 4) return false;
  return isExactSquare(n);
}

export function isPerfectCube(n: number): boolean {
  if (!Number.isInteger(n) || n < 8) return false;
  const r = Math.round(Math.cbrt(n));
  return r * r * r === n;
}

export function isTriangular(n: number): boolean {
  if (!Number.isInteger(n) || n < 3) return false;
  return isExactSquare(8 * n + 1);
}

export function isSquareTriangular(n: number): boolean {
  return n >= 36 && isPerfectSquare(n) && isTriangular(n);
}

export function isFibonacci(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  const base = 5 * n * n;
  return isExactSquare(base + 4) || isExactSquare(base - 4);
}

export function isHarshad(n: number): boolean {
  if (!Number.isInteger(n) || n < 10) return false;
  const sum = digitSum(n);
  return sum > 0 && n % sum === 0;
}

export function isHappy(n: number): boolean {
  if (!Number.isInteger(n) || n < 7) return false;
  const seen = new Set<number>();
  let cur = n;
  while (cur !== 1 && !seen.has(cur)) {
    seen.add(cur);
    let next = 0;
    let temp = cur;
    while (temp > 0) {
      const d = temp % 10;
      next += d * d;
      temp = Math.floor(temp / 10);
    }
    cur = next;
  }
  return cur === 1;
}

export function isPowerOf2(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  return (n & (n - 1)) === 0;
}

export function isPerfectNumber(n: number): boolean {
  return Number.isInteger(n) && n >= 6 && sumProperDivisors(n) === n;
}

export function isAmicableNumber(n: number): boolean {
  if (!Number.isInteger(n) || n < 220) return false;
  const partner = sumProperDivisors(n);
  return partner !== n && partner > 1 && sumProperDivisors(partner) === n;
}

const HIGHLY_COMPOSITE_SET = new Set<number>([
  4, 6, 12, 24, 36, 48, 60, 120, 180, 240, 360, 720, 840, 1260, 1680, 2520,
  5040, 7560, 10080, 15120, 20160, 25200, 27720, 45360, 50400, 55440, 83160,
  110880, 166320, 221760, 277200, 332640, 498960, 554400, 665280, 720720,
]);

export function isHighlyComposite(n: number): boolean {
  return HIGHLY_COMPOSITE_SET.has(n);
}

export function isSemiprime(n: number): boolean {
  if (!Number.isInteger(n) || n < 4) return false;
  let temp = n;
  let count = 0;
  for (let d = 2; d * d <= temp; d++) {
    while (temp % d === 0) {
      count++;
      if (count > 2) return false;
      temp /= d;
    }
  }
  if (temp > 1) count++;
  return count === 2;
}

export function isAutomorphic(n: number): boolean {
  if (!Number.isInteger(n) || n < 5) return false;
  const mod = Math.pow(10, String(n).length);
  return (n * n) % mod === n;
}

export function isKaprekar(n: number): boolean {
  if (!Number.isInteger(n) || n < 9) return false;
  const sq = String(n * n);
  for (let i = 1; i < sq.length; i++) {
    const left = Number(sq.slice(0, i));
    const right = Number(sq.slice(i));
    if (right > 0 && left + right === n) return true;
  }
  return false;
}

export function isSmithNumber(n: number): boolean {
  if (!Number.isInteger(n) || n < 4 || isPrime(n)) return false;
  const targetSum = digitSum(n);
  let factorDigitSum = 0;
  let temp = n;
  for (let d = 2; d * d <= temp; d++) {
    while (temp % d === 0) {
      factorDigitSum += digitSum(d);
      temp /= d;
    }
  }
  if (temp > 1) factorDigitSum += digitSum(temp);
  return factorDigitSum === targetSum;
}

export function isKeithNumber(n: number): boolean {
  if (!Number.isInteger(n) || n < 10) return false;
  const seq = String(n).split('').map(Number);
  const d = seq.length;
  while (true) {
    let next = 0;
    for (let i = seq.length - d; i < seq.length; i++) next += seq[i];
    if (next === n) return true;
    if (next > n) return false;
    seq.push(next);
  }
}

export function isVampireNumber(n: number): boolean {
  if (!Number.isInteger(n) || n < 1000) return false;
  const s = String(n);
  if (s.length % 2 !== 0) return false;
  const half = s.length / 2;
  const lo = Math.pow(10, half - 1);
  const hi = Math.min(Math.floor(Math.sqrt(n)), Math.pow(10, half) - 1);
  const sortedTarget = s.split('').sort().join('');
  for (let x = lo; x <= hi; x++) {
    if (n % x !== 0) continue;
    const y = n / x;
    if (y < lo || y >= Math.pow(10, half)) continue;
    if (x % 10 === 0 && y % 10 === 0) continue;
    const combined = (String(x) + String(y)).split('').sort().join('');
    if (combined === sortedTarget) return true;
  }
  return false;
}

const FACTORIAL_SET = new Set<number>([6, 24, 120, 720, 5040, 40320, 362880]);
const CATALAN_SET = new Set<number>([2, 5, 14, 42, 132, 429, 1430, 4862, 16796, 58786, 208012, 742900]);
const FERMAT_PRIME_SET = new Set<number>([3, 5, 17, 257, 65537]);

export function isTaxicabNumber(n: number): boolean {
  if (!Number.isInteger(n) || n < 1729) return false;
  let ways = 0;
  for (let a = 1; 2 * a * a * a < n; a++) {
    const rem = n - a * a * a;
    const b = Math.round(Math.cbrt(rem));
    if (b >= a && b * b * b === rem) {
      ways++;
      if (ways >= 2) return true;
    }
  }
  return false;
}

export function analyzeProperties(n: number): PropertyDef[] {
  if (!Number.isInteger(n) || n < 1) return [];
  const matched: PropertyDef[] = [];

  if (isPrime(n)) matched.push(PROPERTY_MAP.prime);
  if (isSemiprime(n)) matched.push(PROPERTY_MAP.semiprime);
  if (isHypotenuseNumber(n)) matched.push(PROPERTY_MAP.hypotenuse);
  if (isPythagoreanPrime(n)) matched.push(PROPERTY_MAP.pythagoreanPrime);
  if (isTwinPrime(n)) matched.push(PROPERTY_MAP.twinPrime);
  if (isTriangular(n)) matched.push(PROPERTY_MAP.triangular);
  if (isPerfectSquare(n)) matched.push(PROPERTY_MAP.square);
  if (isPerfectCube(n)) matched.push(PROPERTY_MAP.cube);
  if (isPentagonal(n)) matched.push(PROPERTY_MAP.pentagonal);
  if (isHexagonal(n)) matched.push(PROPERTY_MAP.hexagonal);
  if (isCenteredSquare(n)) matched.push(PROPERTY_MAP.centeredSquare);
  if (isCenteredHexagonal(n)) matched.push(PROPERTY_MAP.centeredHex);
  if (isSquareTriangular(n)) matched.push(PROPERTY_MAP.squareTriangular);
  if (isHighlyComposite(n)) matched.push(PROPERTY_MAP.highlyComposite);
  if (isPerfectNumber(n)) matched.push(PROPERTY_MAP.perfect);
  if (isAmicableNumber(n)) matched.push(PROPERTY_MAP.amicable);
  if (isHarshad(n)) matched.push(PROPERTY_MAP.harshad);
  if (isHappy(n)) matched.push(PROPERTY_MAP.happy);
  if (isPalindrome(n)) matched.push(PROPERTY_MAP.palindrome);
  if (isPalindromicPrime(n)) matched.push(PROPERTY_MAP.palindromicPrime);
  if (isEmirp(n)) matched.push(PROPERTY_MAP.emirp);
  if (isAutomorphic(n)) matched.push(PROPERTY_MAP.automorphic);
  if (isKaprekar(n)) matched.push(PROPERTY_MAP.kaprekar);
  if (n === 6174) matched.push(PROPERTY_MAP.kaprekarConst);
  if (isSmithNumber(n)) matched.push(PROPERTY_MAP.smith);
  if (isKeithNumber(n)) matched.push(PROPERTY_MAP.keith);
  if (isNarcissistic(n)) matched.push(PROPERTY_MAP.narcissistic);
  if (isVampireNumber(n)) matched.push(PROPERTY_MAP.vampire);
  if (n === 145 || n === 40585) matched.push(PROPERTY_MAP.factorion);
  if (n === 142857) matched.push(PROPERTY_MAP.cyclic);
  if (isFibonacci(n)) matched.push(PROPERTY_MAP.fibonacci);
  if (isPowerOf2(n)) matched.push(PROPERTY_MAP.powerOf2);
  if (CATALAN_SET.has(n)) matched.push(PROPERTY_MAP.catalan);
  if (FACTORIAL_SET.has(n)) matched.push(PROPERTY_MAP.factorial);
  if (n >= 3 && isPrime(n) && isPowerOf2(n + 1)) matched.push(PROPERTY_MAP.mersennePrime);
  if (FERMAT_PRIME_SET.has(n)) matched.push(PROPERTY_MAP.fermatPrime);
  if (isTaxicabNumber(n)) matched.push(PROPERTY_MAP.taxicab);

  return matched;
}

/**
 * Evaluates a player's ordered selection of 1-5 cards.
 * Rules:
 * - Cards MUST alternate: number, operator, number, ... (no implicit concatenation!)
 * - Digit joining happens ONLY when the explicit 'concat' (拼接 ‖) operator card is used.
 * - Precedence:
 *   1. 'concat' (‖) binds tightest.
 *   2. '×' multiplication.
 *   3. '+' and '-' addition/subtraction.
 */
export function evaluateSelection(cards: Card[]): EvalResult {
  if (cards.length === 0) {
    return {
      valid: false,
      value: null,
      expression: '',
      usedConcat: false,
      concatCount: 0,
      errorHint: '请点选数字牌与运算符组成算式',
    };
  }

  const exprParts = cards.map((c) =>
    c.kind === 'number' ? String(c.value) : c.operator === 'concat' ? '‖' : (c.operator ?? '+')
  );
  const rawExpr = exprParts.join(' ');

  if (cards[0].kind === 'operator') {
    return {
      valid: false,
      value: null,
      expression: rawExpr,
      usedConcat: false,
      concatCount: 0,
      errorHint: '算式不能以运算符开头',
    };
  }
  if (cards[cards.length - 1].kind === 'operator') {
    return {
      valid: false,
      value: null,
      expression: rawExpr,
      usedConcat: false,
      concatCount: 0,
      errorHint: '请在运算符后再选择一张数字牌',
    };
  }

  // Strict alternating validation: no adjacent numbers AND no adjacent operators
  for (let i = 1; i < cards.length; i++) {
    if (cards[i].kind === 'operator' && cards[i - 1].kind === 'operator') {
      return {
        valid: false,
        value: null,
        expression: rawExpr,
        usedConcat: false,
        concatCount: 0,
        errorHint: '两个运算符不能连续相邻',
      };
    }
    if (cards[i].kind === 'number' && cards[i - 1].kind === 'number') {
      return {
        valid: false,
        value: null,
        expression: rawExpr,
        usedConcat: false,
        concatCount: 0,
        errorHint: '数字之间必须放入运算符（+、−、×、÷ 或 拼接‖）',
      };
    }
  }

  // Step 1: Collapse ONLY explicit 'concat' operators into multi-digit numbers
  type Token = { type: 'num'; val: number } | { type: 'op'; op: '+' | '-' | '×' | '÷' };
  const tokens: Token[] = [];
  let currentDigitStr = '';
  let usedConcat = false;
  let concatCount = 0;

  for (let i = 0; i < cards.length; i++) {
    const c = cards[i];
    if (c.kind === 'number') {
      currentDigitStr += String(c.value);
    } else if (c.operator === 'concat') {
      if (currentDigitStr === '0') {
        return {
          valid: false,
          value: null,
          expression: rawExpr,
          usedConcat: true,
          concatCount,
          errorHint: '0 不能作为拼接运算的首位数字',
        };
      }
      usedConcat = true;
      concatCount++;
    } else if (c.operator) {
      tokens.push({ type: 'num', val: Number(currentDigitStr) });
      currentDigitStr = '';
      tokens.push({ type: 'op', op: c.operator });
    }
  }
  if (currentDigitStr.length > 0) {
    tokens.push({ type: 'num', val: Number(currentDigitStr) });
  }

  // Step 2: Evaluate '×' and '÷' left-to-right
  const addTokens: Token[] = [];
  let idx = 0;
  while (idx < tokens.length) {
    const tok = tokens[idx];
    if (tok.type === 'op' && (tok.op === '×' || tok.op === '÷')) {
      const prev = addTokens.pop();
      const next = tokens[idx + 1];
      if (!prev || prev.type !== 'num' || !next || next.type !== 'num') {
        return {
          valid: false,
          value: null,
          expression: rawExpr,
          usedConcat,
          concatCount,
          errorHint: tok.op === '÷' ? '除法算式格式无效' : '乘法算式格式无效',
        };
      }
      if (tok.op === '÷') {
        if (next.val === 0) {
          return {
            valid: false,
            value: null,
            expression: rawExpr,
            usedConcat,
            concatCount,
            errorHint: '除数不能为 0',
          };
        }
        if (prev.val % next.val !== 0) {
          return {
            valid: false,
            value: null,
            expression: rawExpr,
            usedConcat,
            concatCount,
            errorHint: `${prev.val} ÷ ${next.val} 无法整除`,
          };
        }
        addTokens.push({ type: 'num', val: Math.trunc(prev.val / next.val) });
      } else {
        addTokens.push({ type: 'num', val: prev.val * next.val });
      }
      idx += 2;
    } else {
      addTokens.push(tok);
      idx++;
    }
  }

  // Step 3: Evaluate '+' and '-'
  let result = (addTokens[0] as { type: 'num'; val: number }).val;
  for (let i = 1; i < addTokens.length; i += 2) {
    const opTok = addTokens[i] as { type: 'op'; op: '+' | '-' };
    const numTok = addTokens[i + 1] as { type: 'num'; val: number };
    if (opTok.op === '+') result += numTok.val;
    else result -= numTok.val;
  }

  if (!Number.isFinite(result) || !Number.isInteger(result)) {
    return {
      valid: false,
      value: null,
      expression: rawExpr,
      usedConcat,
      concatCount,
      errorHint: '结果必须是整数',
    };
  }

  if (result < 1) {
    return {
      valid: false,
      value: result,
      expression: rawExpr,
      usedConcat,
      concatCount,
      errorHint: '目标数值需 ≥ 1 才能发动攻击',
    };
  }

  if (result > 999999) {
    return {
      valid: false,
      value: result,
      expression: rawExpr,
      usedConcat,
      concatCount,
      errorHint: '数值超出黑板上限 (≤ 999,999)',
    };
  }

  return {
    valid: true,
    value: result,
    expression: rawExpr,
    usedConcat,
    concatCount,
    errorHint: '',
  };
}
