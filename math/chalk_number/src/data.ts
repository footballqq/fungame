import { Card, EnemyDef, EnemyDefenseState, EnemyDefenseType, ModuleDef, OperatorType } from './types';

export const MODULES_CATALOG: ModuleDef[] = [
  {
    id: 'prime_amp',
    name: '素数增幅器',
    rarity: '稀有',
    cost: 6,
    description: '触发「素数」特征时，攻击倍率额外 +8.0×。',
    shortTag: '素数 +8×',
    accent: '#67e8f9',
  },
  {
    id: 'mod_resonance',
    name: '同余共振仪',
    rarity: '稀有',
    cost: 6,
    description: '击破「同余护盾」时破盾倍率大幅提升（单盾 3× / 双盾完全破盾 4×）。',
    shortTag: '破盾增幅',
    accent: '#fde068',
  },
  {
    id: 'palindrome_mirror',
    name: '回文镜面',
    rarity: '稀有',
    cost: 5,
    description: '触发「回文数」或「回文素数」时，奖励再额外结算一次。',
    shortTag: '回文双倍',
    accent: '#f472b6',
  },
  {
    id: 'pythagorean_amp',
    name: '勾股调谐器',
    rarity: '稀有',
    cost: 5,
    description: '触发「勾股弦数」或「勾股素数」时，基础 +18 且倍率 +2.0×。',
    shortTag: '勾股 +2×',
    accent: '#38bdf8',
  },
  {
    id: 'divisor_prism',
    name: '因子棱镜',
    rarity: '稀有',
    cost: 6,
    description: '触发「半素数 / 高合成数 / 完全数 / 亲和数」时，每次额外 +2.2×。',
    shortTag: '因子 +2.2×',
    accent: '#fcd34d',
  },
  {
    id: 'easter_decoder',
    name: '奇迹解码器',
    rarity: '稀有',
    cost: 7,
    description: '触发任意「传说级」特征时，基础 +45 且倍率额外 +4.5×。',
    shortTag: '传说 +4.5×',
    accent: '#f472b6',
  },
  {
    id: 'combo_dynamo',
    name: '连击发电机',
    rarity: '稀有',
    cost: 5,
    description: '每层连击提供的倍率加成翻倍（由 +0.5× 提升至 +1.0×）。',
    shortTag: '连击双倍',
    accent: '#fb923c',
  },
  {
    id: 'golden_ratio',
    name: '黄金比例仪',
    rarity: '稀有',
    cost: 5,
    description: '触发「斐波那契数」或「2的幂」时，基础伤害 +30 且倍率 +2.5×。',
    shortTag: '黄金/幂 +2.5×',
    accent: '#fbbf24',
  },
  {
    id: 'mod_calibrator',
    name: '余数校准器',
    rarity: '稀有',
    cost: 5,
    description: '主同余余数相差 ±1 时也可触发擦边破盾（精准仍为全额破盾）。',
    shortTag: '余数 ±1 擦边',
    accent: '#6ee7b7',
  },
  {
    id: 'narcissus_core',
    name: '三位数核心',
    rarity: '普通',
    cost: 4,
    description: '凑出的最终数值为 3 位数 (100–999) 时，基础伤害 +28。',
    shortTag: '三位数 +28',
    accent: '#a78bfa',
  },
  {
    id: 'high_digit_boost',
    name: '高位数加成',
    rarity: '普通',
    cost: 3,
    description: '凑出的最终数值 ≥ 100 时，基础伤害 +20 且倍率 +0.8×。',
    shortTag: '≥100 增幅',
    accent: '#6ee7b7',
  },
  {
    id: 'geometry_resonator',
    name: '几何共鸣器',
    rarity: '普通',
    cost: 4,
    description: '任意「勾股与几何类」特征每次触发额外 +1.2×。',
    shortTag: '几何 +1.2×',
    accent: '#93c5fd',
  },
  {
    id: 'chain_catalyst',
    name: '连算催化剂',
    rarity: '普通',
    cost: 4,
    description: '单次出牌使用 ≥ 3 张手牌时，基础伤害 +24 且倍率 +1.5×。',
    shortTag: '≥3牌增幅',
    accent: '#fbbf24',
  },
  {
    id: 'concat_overclock',
    name: '拼接超频器',
    rarity: '普通',
    cost: 4,
    description: '使用「拼接 (‖)」牌合成数值时，倍率额外 +2.2×。',
    shortTag: '拼接 +2.2×',
    accent: '#38bdf8',
  },
  {
    id: 'happy_harshad_amp',
    name: '快乐放大器',
    rarity: '普通',
    cost: 3,
    description: '触发「快乐数」或「哈沙德数」时，倍率 +1.8× 并额外获得 1 粉笔币。',
    shortTag: '快乐/哈沙德+币',
    accent: '#fda4af',
  },
  {
    id: 'buffer_register',
    name: '容错缓冲区',
    rarity: '普通',
    cost: 4,
    description: '每回合开始时额外获得 +1 次出牌次数与 +1 次弃牌次数。',
    shortTag: '+1出牌 +1弃牌',
    accent: '#f3f1e6',
  },
];

export function makeDefenseState(
  type: EnemyDefenseType,
  threshold = 2,
  blockFactor = 0.5,
  regenPct = 0.08
): EnemyDefenseState {
  const redPct = Math.round((1 - blockFactor) * 100);
  const healPct = Math.round(regenPct * 100);
  switch (type) {
    case 'composite_barrier':
      return {
        type,
        name: '合数壁垒',
        shortDesc: `需「素数」击穿，非素数伤害 -${redPct}%`,
        blockFactor,
        accent: '#67e8f9',
      };
    case 'prime_barrier':
      return {
        type,
        name: '素数壁垒',
        shortDesc: `需「合数」击穿，素数/1 伤害 -${redPct}%`,
        blockFactor,
        accent: '#a78bfa',
      };
    case 'parity_odd':
      return {
        type,
        name: '奇数结界',
        shortDesc: `需「奇数」破除，偶数伤害 -${redPct}%`,
        blockFactor,
        accent: '#fbbf24',
      };
    case 'parity_even':
      return {
        type,
        name: '偶数结界',
        shortDesc: `需「偶数」破除，奇数伤害 -${redPct}%`,
        blockFactor,
        accent: '#34d399',
      };
    case 'trait_trial':
      return {
        type,
        name: `特征试炼 ≥${threshold}`,
        shortDesc: `需触发 ≥${threshold} 项特征，不足伤害 -${redPct}%`,
        threshold,
        blockFactor,
        accent: '#f472b6',
      };
    case 'value_barrier':
      return {
        type,
        name: `低数壁垒 ≥${threshold}`,
        shortDesc: `需炼成 ≥${threshold} 的整数，过小伤害 -${redPct}%`,
        threshold,
        blockFactor,
        accent: '#fb7185',
      };
    case 'congruence_regen':
      return {
        type,
        name: '同余再生',
        shortDesc: `未破盾受击回复 ${healPct}% 生命，破盾可阻断`,
        regenPct,
        accent: '#fb923c',
      };
  }
}

export function syncEnemyDefenses(enemy: EnemyDef): EnemyDef {
  const staticList = enemy.staticDefenses ?? [];
  if (enemy.defenseCycle && enemy.defenseCycle.length > 0) {
    const idx = (enemy.defenseCycleIndex ?? 0) % enemy.defenseCycle.length;
    enemy.defenseCycleIndex = idx;
    enemy.defenses = [...staticList, enemy.defenseCycle[idx]];
  } else {
    enemy.defenses = [...staticList];
  }
  return enemy;
}

export function rotateEnemyDefense(enemy: EnemyDef): EnemyDefenseState | null {
  if (!enemy.defenseCycle || enemy.defenseCycle.length <= 1) return null;
  enemy.defenseCycleIndex = ((enemy.defenseCycleIndex ?? 0) + 1) % enemy.defenseCycle.length;
  syncEnemyDefenses(enemy);
  return enemy.defenseCycle[enemy.defenseCycleIndex];
}

export function getNextRotatingDefense(enemy: EnemyDef): EnemyDefenseState | null {
  if (!enemy.defenseCycle || enemy.defenseCycle.length <= 1) return null;
  const nextIdx = ((enemy.defenseCycleIndex ?? 0) + 1) % enemy.defenseCycle.length;
  return enemy.defenseCycle[nextIdx];
}

export const ENEMY_ROUNDS: EnemyDef[] = [
  {
    round: 1,
    name: '零号哨兵',
    tag: '第 1 关 · 算术门卫',
    maxHp: 150,
    modBase: 3,
    modTarget: 1,
    defenses: [],
    rewardCoins: 4,
    sigilType: 'triangle',
  },
  {
    round: 2,
    name: '五重锁卫',
    tag: '第 2 关 · 奇数结界',
    maxHp: 360,
    modBase: 5,
    modTarget: 3,
    staticDefenses: [makeDefenseState('parity_odd', 2, 0.5)],
    defenses: [makeDefenseState('parity_odd', 2, 0.5)],
    rewardCoins: 5,
    sigilType: 'pentagon',
  },
  {
    round: 3,
    name: '四方矩阵',
    tag: '第 3 关 · 素数壁垒',
    maxHp: 720,
    modBase: 4,
    modTarget: 1,
    staticDefenses: [makeDefenseState('prime_barrier', 2, 0.5)],
    defenses: [makeDefenseState('prime_barrier', 2, 0.5)],
    rewardCoins: 6,
    sigilType: 'square',
  },
  {
    round: 4,
    name: '七阶螺旋',
    tag: '第 4 关 · 合数壁垒',
    maxHp: 1400,
    modBase: 7,
    modTarget: 2,
    staticDefenses: [makeDefenseState('composite_barrier', 2, 0.5)],
    defenses: [makeDefenseState('composite_barrier', 2, 0.5)],
    rewardCoins: 7,
    sigilType: 'spiral',
  },
  {
    round: 5,
    name: '九连幽影',
    tag: '第 5 关 精英 · 试炼壁垒',
    maxHp: 2800,
    modBase: 6,
    modTarget: 1,
    secondCond: {
      type: 'minValue',
      threshold: 25,
      label: '且 数值 ≥ 25',
    },
    staticDefenses: [makeDefenseState('trait_trial', 2, 0.45), makeDefenseState('value_barrier', 15, 0.45)],
    defenses: [makeDefenseState('trait_trial', 2, 0.45), makeDefenseState('value_barrier', 15, 0.45)],
    rewardCoins: 9,
    sigilType: 'nonagon',
    isBoss: true,
  },
  {
    round: 6,
    name: '哥德巴赫矩阵',
    tag: '第 6 关 首领 · 姿态轮换',
    maxHp: 4400,
    modBase: 11,
    modTarget: 5,
    secondCond: {
      type: 'minProps',
      threshold: 2,
      label: '且 触发 ≥ 2 项特征',
    },
    staticDefenses: [makeDefenseState('congruence_regen', 2, 0.4, 0.10)],
    defenseCycle: [
      makeDefenseState('composite_barrier', 2, 0.4),
      makeDefenseState('parity_even', 2, 0.4),
      makeDefenseState('trait_trial', 2, 0.4),
    ],
    defenseCycleIndex: 0,
    defenses: [makeDefenseState('congruence_regen', 2, 0.4, 0.10), makeDefenseState('composite_barrier', 2, 0.4)],
    rewardCoins: 11,
    sigilType: 'matrix',
    isBoss: true,
  },
  {
    round: 7,
    name: '费马哨塔',
    tag: '第 7 关 · 再生压制',
    maxHp: 7200,
    modBase: 7,
    modTarget: 3,
    secondCond: {
      type: 'mod2',
      modBase: 2,
      modTarget: 1,
      label: '且 ≡ 1 (mod 2, 奇数)',
    },
    staticDefenses: [
      makeDefenseState('congruence_regen', 2, 0.4, 0.12),
      makeDefenseState('value_barrier', 25, 0.4),
    ],
    defenses: [
      makeDefenseState('congruence_regen', 2, 0.4, 0.12),
      makeDefenseState('value_barrier', 25, 0.4),
    ],
    rewardCoins: 11,
    sigilType: 'pentagon',
  },
  {
    round: 8,
    name: '欧拉漩涡',
    tag: '第 8 关 · 双重防线',
    maxHp: 11500,
    modBase: 9,
    modTarget: 4,
    secondCond: {
      type: 'minValue',
      threshold: 50,
      label: '且 数值 ≥ 50',
    },
    staticDefenses: [
      makeDefenseState('prime_barrier', 2, 0.35),
      makeDefenseState('parity_even', 2, 0.35),
    ],
    defenseCycle: [
      makeDefenseState('trait_trial', 3, 0.35),
      makeDefenseState('value_barrier', 30, 0.35),
    ],
    defenseCycleIndex: 0,
    defenses: [
      makeDefenseState('prime_barrier', 2, 0.35),
      makeDefenseState('parity_even', 2, 0.35),
      makeDefenseState('trait_trial', 3, 0.35),
    ],
    rewardCoins: 12,
    sigilType: 'spiral',
  },
  {
    round: 9,
    name: '卡普雷卡尔魔方',
    tag: '第 9 关 · 三重试炼',
    maxHp: 18000,
    modBase: 12,
    modTarget: 7,
    secondCond: {
      type: 'minProps',
      threshold: 3,
      label: '且 触发 ≥ 3 项特征',
    },
    staticDefenses: [
      makeDefenseState('trait_trial', 3, 0.35),
      makeDefenseState('congruence_regen', 2, 0.35, 0.12),
      makeDefenseState('value_barrier', 35, 0.35),
    ],
    defenses: [
      makeDefenseState('trait_trial', 3, 0.35),
      makeDefenseState('congruence_regen', 2, 0.35, 0.12),
      makeDefenseState('value_barrier', 35, 0.35),
    ],
    rewardCoins: 13,
    sigilType: 'square',
  },
  {
    round: 10,
    name: '拉马努金核心',
    tag: '第 10 关 首领 · 终焉矩阵',
    maxHp: 28000,
    modBase: 13,
    modTarget: 5,
    secondCond: {
      type: 'minProps',
      threshold: 3,
      label: '且 触发 ≥ 3 项特征',
    },
    staticDefenses: [
      makeDefenseState('congruence_regen', 2, 0.3, 0.14),
      makeDefenseState('value_barrier', 35, 0.3),
    ],
    defenseCycle: [
      makeDefenseState('composite_barrier', 2, 0.3),
      makeDefenseState('trait_trial', 3, 0.3),
      makeDefenseState('parity_odd', 2, 0.3),
    ],
    defenseCycleIndex: 0,
    defenses: [
      makeDefenseState('congruence_regen', 2, 0.3, 0.14),
      makeDefenseState('value_barrier', 35, 0.3),
      makeDefenseState('composite_barrier', 2, 0.3),
    ],
    rewardCoins: 16,
    sigilType: 'matrix',
    isBoss: true,
  },
];

export function createEnemyForRound(round: number): EnemyDef {
  if (round <= ENEMY_ROUNDS.length) {
    const base = ENEMY_ROUNDS[round - 1];
    const copy: EnemyDef = {
      ...base,
      secondCond: base.secondCond ? { ...base.secondCond } : undefined,
      staticDefenses: base.staticDefenses ? base.staticDefenses.map((d) => ({ ...d })) : undefined,
      defenseCycle: base.defenseCycle ? base.defenseCycle.map((d) => ({ ...d })) : undefined,
      defenses: base.defenses.map((d) => ({ ...d })),
    };
    return syncEnemyDefenses(copy);
  }

  const endlessIndex = round - ENEMY_ROUNDS.length;
  const bases = [7, 9, 11, 13, 15, 17, 19, 23];
  const modBase = bases[(round - 1) % bases.length];
  const modTarget = (round * 5 + 3) % modBase;
  const isBoss = round % 5 === 0;
  const sigils: EnemyDef['sigilType'][] = ['triangle', 'pentagon', 'square', 'spiral', 'nonagon', 'matrix'];

  // Harder secondary shield condition scaling in endless rounds
  let secondCond: EnemyDef['secondCond'];
  const pattern = round % 3;
  if (pattern === 0) {
    const minProps = round >= 15 ? 4 : 3;
    secondCond = {
      type: 'minProps',
      threshold: minProps,
      label: `且 触发 ≥ ${minProps} 项特征`,
    };
  } else if (pattern === 1) {
    const threshold = Math.min(250, 70 + endlessIndex * 20);
    secondCond = {
      type: 'minValue',
      threshold,
      label: `且 数值 ≥ ${threshold}`,
    };
  } else {
    const mod2Base = modBase % 2 === 0 ? 3 : 2;
    const mod2Target = round % mod2Base;
    const hint = mod2Base === 2 ? (mod2Target === 1 ? ', 奇数' : ', 偶数') : '';
    secondCond = {
      type: 'mod2',
      modBase: mod2Base,
      modTarget: mod2Target,
      label: `且 ≡ ${mod2Target} (mod ${mod2Base}${hint})`,
    };
  }

  // Escalating defense strength & multi-layer defensive states in endless waves
  const forcesEven = secondCond.type === 'mod2' && secondCond.modBase === 2 && secondCond.modTarget === 0;
  const forcesOdd = secondCond.type === 'mod2' && secondCond.modBase === 2 && secondCond.modTarget === 1;
  const trialReq = round >= 15 ? 4 : 3;
  const valReq = Math.min(100, 35 + endlessIndex * 8);
  const blockFactor = round >= 15 ? 0.25 : 0.30;
  const regenPct = round >= 15 ? 0.18 : 0.15;

  let staticDefenses: EnemyDefenseState[] = [];
  let defenseCycle: EnemyDefenseState[] | undefined;

  if (isBoss) {
    staticDefenses = [
      makeDefenseState('congruence_regen', 2, blockFactor, regenPct),
      makeDefenseState('value_barrier', valReq, blockFactor),
    ];
    if (forcesEven) {
      defenseCycle = [
        makeDefenseState('prime_barrier', 2, blockFactor),
        makeDefenseState('parity_even', 2, blockFactor),
        makeDefenseState('trait_trial', trialReq, blockFactor),
      ];
    } else if (forcesOdd) {
      defenseCycle = [
        makeDefenseState('composite_barrier', 2, blockFactor),
        makeDefenseState('parity_odd', 2, blockFactor),
        makeDefenseState('trait_trial', trialReq, blockFactor),
      ];
    } else {
      defenseCycle = [
        makeDefenseState('composite_barrier', 2, blockFactor),
        makeDefenseState('prime_barrier', 2, blockFactor),
        makeDefenseState('trait_trial', trialReq, blockFactor),
      ];
    }
  } else {
    const defVariant = round % 4;
    if (defVariant === 0) {
      staticDefenses = forcesEven
        ? [
            makeDefenseState('prime_barrier', 2, blockFactor),
            makeDefenseState('parity_even', 2, blockFactor),
            makeDefenseState('value_barrier', valReq, blockFactor),
          ]
        : [
            makeDefenseState('composite_barrier', 2, blockFactor),
            makeDefenseState('parity_odd', 2, blockFactor),
            makeDefenseState('value_barrier', valReq, blockFactor),
          ];
    } else if (defVariant === 1) {
      staticDefenses = [
        makeDefenseState('trait_trial', trialReq, blockFactor),
        makeDefenseState('congruence_regen', 2, blockFactor, regenPct),
        makeDefenseState('value_barrier', valReq, blockFactor),
      ];
    } else if (defVariant === 2) {
      staticDefenses = [makeDefenseState('congruence_regen', 2, blockFactor, regenPct)];
      defenseCycle = forcesEven
        ? [
            makeDefenseState('prime_barrier', 2, blockFactor),
            makeDefenseState('trait_trial', trialReq, blockFactor),
          ]
        : [
            makeDefenseState('composite_barrier', 2, blockFactor),
            makeDefenseState('parity_even', 2, blockFactor),
          ];
    } else {
      staticDefenses = [
        makeDefenseState(forcesEven ? 'parity_even' : 'parity_odd', 2, blockFactor),
        makeDefenseState('congruence_regen', 2, blockFactor, regenPct),
      ];
      defenseCycle = [
        makeDefenseState('trait_trial', trialReq, blockFactor),
        makeDefenseState('value_barrier', valReq, blockFactor),
      ];
    }
  }

  const hpScale = Math.pow(1.42, endlessIndex) * (1 + endlessIndex * 0.04) * (isBoss ? 1.25 : 1.0);
  const enemy: EnemyDef = {
    round,
    name: isBoss ? `混沌算核 MK-${endlessIndex}` : `高阶同余体 #${round}`,
    tag: isBoss ? `第 ${round} 关 首领 · 无限演进` : `第 ${round} 关 · 无限演进`,
    maxHp: Math.round(28000 * hpScale),
    modBase,
    modTarget,
    secondCond,
    staticDefenses,
    defenseCycle,
    defenseCycleIndex: 0,
    defenses: [],
    rewardCoins: 12 + Math.min(10, Math.floor(endlessIndex / 2)) + (isBoss ? 3 : 0),
    sigilType: sigils[(round - 1) % sigils.length],
    isBoss,
  };
  return syncEnemyDefenses(enemy);
}

let cardUidCounter = 1;
function nextId(): string {
  return `c_${cardUidCounter++}`;
}

export function createNumberCard(value: number): Card {
  return {
    id: nextId(),
    kind: 'number',
    value,
    label: String(value),
    subLabel: value >= 10 ? '两位数' : '个位数',
  };
}

export function createRandomNumberCard(): Card {
  const value = Math.floor(Math.random() * 99) + 1;
  return createNumberCard(value);
}

export function drawRandomHand(count = 5): Card[] {
  const hand: Card[] = [];
  for (let i = 0; i < count; i++) {
    hand.push(createRandomNumberCard());
  }
  return hand;
}

export function createOperatorCard(op: OperatorType): Card {
  const labels: Record<OperatorType, string> = {
    '+': '+',
    '-': '−',
    '×': '×',
    '÷': '÷',
    concat: '拼接',
  };
  const subs: Record<OperatorType, string> = {
    '+': '加法',
    '-': '减法',
    '×': '乘法',
    '÷': '整除',
    concat: '炼金拼接',
  };
  return {
    id: nextId(),
    kind: 'operator',
    value: 0,
    operator: op,
    label: labels[op],
    subLabel: subs[op],
  };
}

export function buildStartingDeck(): Card[] {
  const deck: Card[] = [];
  const digitCounts: Record<number, number> = {
    0: 2,
    1: 4,
    2: 3,
    3: 4,
    4: 2,
    5: 3,
    6: 2,
    7: 3,
    8: 2,
    9: 2,
  };
  for (const [dStr, count] of Object.entries(digitCounts)) {
    const d = Number(dStr);
    for (let i = 0; i < count; i++) deck.push(createNumberCard(d));
  }

  // Strategic multi-digit cards for arithmetic & concatenation combos (e.g., 14‖5=145, 17‖29=1729, 37, 28)
  const specials = [10, 11, 12, 13, 14, 15, 17, 19, 25, 28, 36, 37, 45, 50, 100];
  for (const v of specials) {
    deck.push(createNumberCard(v));
  }

  // Operator cards — plentiful explicit 'concat' cards so digit joining feels intentional & tactical
  const ops: [OperatorType, number][] = [
    ['+', 5],
    ['-', 4],
    ['×', 4],
    ['concat', 6],
  ];
  for (const [op, count] of ops) {
    for (let i = 0; i < count; i++) deck.push(createOperatorCard(op));
  }

  return shuffleArray(deck);
}

export function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
