import { analyzeProperties, evaluateSelection, isPrime } from './numberTheory';
import { AttackBreakdown, BreakdownStep, Card, DefenseEvalResult, EnemyDef, ModuleDef } from './types';

/**
 * Diminishing marginal returns for permanent Overclock upgrades:
 * Lv 1-4:  +8 base, +0.30x mult per level
 * Lv 5-8:  +5 base, +0.15x mult per level
 * Lv 9-12: +3 base, +0.08x mult per level
 * Lv 13+:  +2 base, +0.05x mult per level
 */
export function getOverclockBonus(level: number): { base: number; mult: number } {
  let base = 0;
  let mult = 0;
  for (let lv = 1; lv <= level; lv++) {
    if (lv <= 4) {
      base += 8;
      mult += 0.3;
    } else if (lv <= 8) {
      base += 5;
      mult += 0.15;
    } else if (lv <= 12) {
      base += 3;
      mult += 0.08;
    } else {
      base += 2;
      mult += 0.05;
    }
  }
  return {
    base,
    mult: Math.round(mult * 100) / 100,
  };
}

/**
 * Soft-caps combo stacking so infinite combos cannot trivially carry low-trait numbers:
 * Stacks 1-8:  1.0 per stack
 * Stacks 9-16: 0.5 per stack
 * Stacks 17+:  0.25 per stack
 */
export function getEffectiveCombo(combo: number): number {
  if (combo <= 0) return 0;
  const tier1 = Math.min(combo, 8);
  const tier2 = Math.max(0, Math.min(combo, 16) - 8) * 0.5;
  const tier3 = Math.max(0, combo - 16) * 0.25;
  return tier1 + tier2 + tier3;
}

export function computeAttackBreakdown(
  selectedCards: Card[],
  enemy: EnemyDef,
  modules: ModuleDef[],
  currentCombo = 0,
  overclockLevel = 0
): AttackBreakdown | null {
  const evalRes = evaluateSelection(selectedCards);
  if (!evalRes.valid || evalRes.value === null) return null;

  const n = evalRes.value;
  const hasMod = (id: string) => modules.some((m) => m.id === id);

  // Scan number-theory properties first so overclock & combo resonance depend on genuine trait crafting
  const allMatched = analyzeProperties(n);
  let activeProperties = allMatched;
  let droppedProperties: typeof allMatched = [];
  let resonateLimited = false;

  // Single-digit balance rule: n < 10 activates at most the top 2 properties by multBonus
  if (n < 10 && allMatched.length > 2) {
    resonateLimited = true;
    const sorted = [...allMatched].sort((a, b) => b.multBonus - a.multBonus);
    activeProperties = sorted.slice(0, 2);
    droppedProperties = sorted.slice(2);
  }

  // Resonance efficiency prevents trivial low-trait or single-digit numbers (e.g. 4) from abusing overclock/combo
  let resonanceRate = 0.25;
  if (activeProperties.length === 1) resonanceRate = 0.55;
  else if (activeProperties.length === 2) resonanceRate = 0.85;
  else if (activeProperties.length === 3) resonanceRate = 1.0;
  else if (activeProperties.length === 4) resonanceRate = 1.25;
  else if (activeProperties.length >= 5) resonanceRate = 1.4;

  if (n < 10) {
    resonanceRate *= 0.35;
  }

  const digitCount = String(n).length;
  const baseFromValue = 4 + digitCount * 3 + Math.min(20, Math.floor(Math.sqrt(n)));

  let base = baseFromValue;
  let mult = 1.0;
  let bonusCoins = 0;
  const steps: BreakdownStep[] = [];

  steps.push({
    label: `炼成数值 ${n}`,
    detail: `底分 +${baseFromValue}`,
    color: '#f3f1e6',
    baseDelta: baseFromValue,
    multDelta: 0,
  });

  // Multi-card arithmetic crafting bonus (rewards combining >= 3 cards)
  if (selectedCards.length >= 3) {
    const craftBonus = (selectedCards.length - 2) * 8;
    base += craftBonus;
    steps.push({
      label: `多牌组合 (${selectedCards.length}张)`,
      detail: `基础 +${craftBonus}`,
      color: '#cbd5e1',
      baseDelta: craftBonus,
      multDelta: 0,
    });
  }

  // Explicit concatenation bonus
  const explicitConcatCount = selectedCards.filter((c) => c.operator === 'concat').length;
  if (explicitConcatCount > 0) {
    const bonus = explicitConcatCount * 12;
    base += bonus;
    steps.push({
      label: `炼金拼接 ×${explicitConcatCount}`,
      detail: `基础 +${bonus}`,
      color: '#67e8f9',
      baseDelta: bonus,
      multDelta: 0,
    });
  }

  // Overclock permanent terminal upgrade (diminishing returns + trait resonance scaling)
  if (overclockLevel > 0) {
    const rawOc = getOverclockBonus(overclockLevel);
    const ocBase = Math.round(rawOc.base * resonanceRate);
    const ocMult = Math.round(rawOc.mult * resonanceRate * 10) / 10;
    base += ocBase;
    mult += ocMult;
    const pct = Math.round(resonanceRate * 100);
    steps.push({
      label: `算力超频 Lv.${overclockLevel}`,
      detail: `共鸣 ${pct}% · 基础 +${ocBase} · +${ocMult.toFixed(1)}×`,
      color: '#fde068',
      baseDelta: ocBase,
      multDelta: ocMult,
    });
  }

  // Combo bonus (soft-capped + trait resonance scaling)
  if (currentCombo > 0) {
    const effCombo = getEffectiveCombo(currentCombo);
    const comboBase = Math.round(effCombo * 5 * resonanceRate);
    const perComboMult = hasMod('combo_dynamo') ? 1.0 : 0.5;
    const comboMult = Math.round(effCombo * perComboMult * resonanceRate * 10) / 10;
    base += comboBase;
    mult += comboMult;
    steps.push({
      label: `${currentCombo} 连击`,
      detail: `基础 +${comboBase} · +${comboMult.toFixed(1)}×`,
      color: '#fb923c',
      baseDelta: comboBase,
      multDelta: comboMult,
    });
  }

  if (evalRes.usedConcat && hasMod('concat_overclock')) {
    mult += 2.2;
    steps.push({
      label: '模块·拼接超频器',
      detail: '+2.2×',
      color: '#38bdf8',
      baseDelta: 0,
      multDelta: 2.2,
    });
  }

  if (selectedCards.length >= 3 && hasMod('chain_catalyst')) {
    base += 24;
    mult += 1.5;
    steps.push({
      label: '模块·连算催化剂',
      detail: '基础 +24 · +1.5×',
      color: '#fbbf24',
      baseDelta: 24,
      multDelta: 1.5,
    });
  }

  if (n >= 100 && n <= 999 && hasMod('narcissus_core')) {
    base += 28;
    steps.push({
      label: '模块·三位数核心',
      detail: '基础 +28',
      color: '#a78bfa',
      baseDelta: 28,
      multDelta: 0,
    });
  }

  if (n >= 100 && hasMod('high_digit_boost')) {
    base += 20;
    mult += 0.8;
    steps.push({
      label: '模块·高位数加成',
      detail: '基础 +20 · +0.8×',
      color: '#6ee7b7',
      baseDelta: 20,
      multDelta: 0.8,
    });
  }

  for (const prop of activeProperties) {
    base += prop.baseBonus;
    mult += prop.multBonus;
    steps.push({
      label: prop.name,
      detail: `+${prop.baseBonus} · +${prop.multBonus}×`,
      color: prop.color,
      baseDelta: prop.baseBonus,
      multDelta: prop.multBonus,
    });

    if (prop.id === 'prime' && hasMod('prime_amp')) {
      mult += 8.0;
      steps.push({
        label: '模块·素数增幅器',
        detail: '+8.0×',
        color: '#67e8f9',
        baseDelta: 0,
        multDelta: 8.0,
      });
    }

    if ((prop.id === 'palindrome' || prop.id === 'palindromicPrime') && hasMod('palindrome_mirror')) {
      base += prop.baseBonus;
      mult += prop.multBonus;
      steps.push({
        label: '模块·回文镜面',
        detail: `再触发 +${prop.baseBonus} · +${prop.multBonus}×`,
        color: '#f472b6',
        baseDelta: prop.baseBonus,
        multDelta: prop.multBonus,
      });
    }

    if (prop.category === 'geometry' && hasMod('geometry_resonator')) {
      mult += 1.2;
      steps.push({
        label: '模块·几何共鸣器',
        detail: '+1.2×',
        color: '#93c5fd',
        baseDelta: 0,
        multDelta: 1.2,
      });
    }

    if ((prop.id === 'hypotenuse' || prop.id === 'pythagoreanPrime') && hasMod('pythagorean_amp')) {
      base += 18;
      mult += 2.0;
      steps.push({
        label: '模块·勾股调谐器',
        detail: '基础 +18 · +2.0×',
        color: '#38bdf8',
        baseDelta: 18,
        multDelta: 2.0,
      });
    }

    if (prop.category === 'divisor' && hasMod('divisor_prism')) {
      mult += 2.2;
      steps.push({
        label: '模块·因子棱镜',
        detail: '+2.2×',
        color: '#fcd34d',
        baseDelta: 0,
        multDelta: 2.2,
      });
    }

    if (prop.rarity === '传说' && hasMod('easter_decoder')) {
      base += 45;
      mult += 4.5;
      steps.push({
        label: '模块·奇迹解码器',
        detail: '基础 +45 · +4.5×',
        color: '#f472b6',
        baseDelta: 45,
        multDelta: 4.5,
      });
    }

    if ((prop.id === 'fibonacci' || prop.id === 'powerOf2') && hasMod('golden_ratio')) {
      base += 30;
      mult += 2.5;
      steps.push({
        label: '模块·黄金比例仪',
        detail: '基础 +30 · +2.5×',
        color: '#fbbf24',
        baseDelta: 30,
        multDelta: 2.5,
      });
    }

    if ((prop.id === 'happy' || prop.id === 'harshad') && hasMod('happy_harshad_amp')) {
      mult += 1.8;
      bonusCoins += 1;
      steps.push({
        label: '模块·快乐放大器',
        detail: '+1.8× · +1 币',
        color: '#fda4af',
        baseDelta: 0,
        multDelta: 1.8,
      });
    }
  }

  const preShieldMult = Math.round(mult * 10) / 10;

  // Congruence Shield Check (+ optional secondary shield condition)
  const rem = n % enemy.modBase;
  const congruenceExact = rem === enemy.modTarget;
  const diff = Math.abs(rem - enemy.modTarget);
  const circularDiff = Math.min(diff, enemy.modBase - diff);
  const congruenceNear = !congruenceExact && hasMod('mod_calibrator') && circularDiff === 1;

  let secondCondMet = true;
  if (enemy.secondCond) {
    const sc = enemy.secondCond;
    if (sc.type === 'minValue') {
      secondCondMet = n >= (sc.threshold ?? 0);
    } else if (sc.type === 'minProps') {
      secondCondMet = activeProperties.length >= (sc.threshold ?? 1);
    } else if (sc.type === 'mod2' && sc.modBase && sc.modTarget !== undefined) {
      secondCondMet = n % sc.modBase === sc.modTarget;
    }
  }

  let shieldFactor = 1.0;
  let dualShieldBroken = false;
  const hasResonance = hasMod('mod_resonance');

  if (!enemy.secondCond) {
    if (congruenceExact) {
      shieldFactor = hasResonance ? 3.0 : 2.0;
      mult *= shieldFactor;
      bonusCoins += 1;
      steps.push({
        label: hasResonance ? '同余共振破盾!' : '同余护盾击破!',
        detail: `总倍率 ×${shieldFactor} · +1 币`,
        color: '#fde068',
        baseDelta: 0,
        multDelta: 0,
        multFactor: shieldFactor,
        isShieldBreak: true,
      });
    } else if (congruenceNear) {
      shieldFactor = 1.5;
      mult *= shieldFactor;
      steps.push({
        label: '校准器·擦边破盾!',
        detail: '总倍率 ×1.5',
        color: '#6ee7b7',
        baseDelta: 0,
        multDelta: 0,
        multFactor: shieldFactor,
        isShieldBreak: true,
      });
    }
  } else {
    // Dual-condition shield
    if (congruenceExact && secondCondMet) {
      dualShieldBroken = true;
      shieldFactor = hasResonance ? 4.0 : 2.8;
      mult *= shieldFactor;
      bonusCoins += 2;
      steps.push({
        label: hasResonance ? '双重共振全破!' : '双重护盾全破!',
        detail: `总倍率 ×${shieldFactor} · +2 币`,
        color: '#fde068',
        baseDelta: 0,
        multDelta: 0,
        multFactor: shieldFactor,
        isShieldBreak: true,
      });
    } else if (congruenceExact) {
      shieldFactor = hasResonance ? 2.0 : 1.5;
      mult *= shieldFactor;
      bonusCoins += 1;
      steps.push({
        label: '主护盾半破!',
        detail: `总倍率 ×${shieldFactor} · +1 币`,
        color: '#67e8f9',
        baseDelta: 0,
        multDelta: 0,
        multFactor: shieldFactor,
        isShieldBreak: true,
      });
    } else if (congruenceNear) {
      shieldFactor = secondCondMet ? 1.6 : 1.3;
      mult *= shieldFactor;
      steps.push({
        label: '校准器·擦边破盾!',
        detail: `总倍率 ×${shieldFactor}`,
        color: '#6ee7b7',
        baseDelta: 0,
        multDelta: 0,
        multFactor: shieldFactor,
        isShieldBreak: true,
      });
    }
  }

  const finalMult = Math.round(mult * 10) / 10;

  // Evaluate Enemy Defensive States
  const defenseResults: DefenseEvalResult[] = [];
  let defenseFactor = 1.0;
  let defenseBrokenCount = 0;
  let defenseBlockedCount = 0;
  let regenTriggered = false;
  let regenAmount = 0;

  const primeFlag = isPrime(n);
  const compositeFlag = Number.isInteger(n) && n > 1 && !primeFlag;
  const shieldBrokenAny = congruenceExact || congruenceNear;

  for (const def of enemy.defenses ?? []) {
    const bf = def.blockFactor ?? 0.5;
    const redPct = Math.round((1 - bf) * 100);

    if (def.type === 'composite_barrier') {
      if (primeFlag) {
        defenseBrokenCount++;
        defenseResults.push({
          state: def,
          countered: true,
          damageFactor: 1.0,
          statusText: '素数击穿壁垒!',
          triggersRegen: false,
          regenAmount: 0,
        });
        steps.push({
          label: '破除合数壁垒!',
          detail: '素数贯通 · 免除减伤',
          color: '#6ee7b7',
          baseDelta: 0,
          multDelta: 0,
          isDefenseBreak: true,
        });
      } else {
        defenseBlockedCount++;
        defenseFactor *= bf;
        defenseResults.push({
          state: def,
          countered: false,
          damageFactor: bf,
          statusText: `壁垒减伤 -${redPct}%`,
          triggersRegen: false,
          regenAmount: 0,
        });
        steps.push({
          label: `合数壁垒·减伤 -${redPct}%`,
          detail: `非素数 · 伤害 ×${bf}`,
          color: '#fb7185',
          baseDelta: 0,
          multDelta: 0,
          multFactor: bf,
          isDefenseBlock: true,
        });
      }
    } else if (def.type === 'prime_barrier') {
      if (compositeFlag) {
        defenseBrokenCount++;
        defenseResults.push({
          state: def,
          countered: true,
          damageFactor: 1.0,
          statusText: '合数击穿壁垒!',
          triggersRegen: false,
          regenAmount: 0,
        });
        steps.push({
          label: '破除素数壁垒!',
          detail: '合数贯通 · 免除减伤',
          color: '#6ee7b7',
          baseDelta: 0,
          multDelta: 0,
          isDefenseBreak: true,
        });
      } else {
        defenseBlockedCount++;
        defenseFactor *= bf;
        defenseResults.push({
          state: def,
          countered: false,
          damageFactor: bf,
          statusText: `壁垒减伤 -${redPct}%`,
          triggersRegen: false,
          regenAmount: 0,
        });
        steps.push({
          label: `素数壁垒·减伤 -${redPct}%`,
          detail: `素数/1 受阻 · 伤害 ×${bf}`,
          color: '#fb7185',
          baseDelta: 0,
          multDelta: 0,
          multFactor: bf,
          isDefenseBlock: true,
        });
      }
    } else if (def.type === 'parity_odd') {
      if (n % 2 === 1) {
        defenseBrokenCount++;
        defenseResults.push({
          state: def,
          countered: true,
          damageFactor: 1.0,
          statusText: '奇数破除结界!',
          triggersRegen: false,
          regenAmount: 0,
        });
        steps.push({
          label: '破除奇数结界!',
          detail: '奇数贯通 · 免除减伤',
          color: '#6ee7b7',
          baseDelta: 0,
          multDelta: 0,
          isDefenseBreak: true,
        });
      } else {
        defenseBlockedCount++;
        defenseFactor *= bf;
        defenseResults.push({
          state: def,
          countered: false,
          damageFactor: bf,
          statusText: `结界减伤 -${redPct}%`,
          triggersRegen: false,
          regenAmount: 0,
        });
        steps.push({
          label: `奇数结界·减伤 -${redPct}%`,
          detail: `偶数受阻 · 伤害 ×${bf}`,
          color: '#fb7185',
          baseDelta: 0,
          multDelta: 0,
          multFactor: bf,
          isDefenseBlock: true,
        });
      }
    } else if (def.type === 'parity_even') {
      if (n % 2 === 0) {
        defenseBrokenCount++;
        defenseResults.push({
          state: def,
          countered: true,
          damageFactor: 1.0,
          statusText: '偶数破除结界!',
          triggersRegen: false,
          regenAmount: 0,
        });
        steps.push({
          label: '破除偶数结界!',
          detail: '偶数贯通 · 免除减伤',
          color: '#6ee7b7',
          baseDelta: 0,
          multDelta: 0,
          isDefenseBreak: true,
        });
      } else {
        defenseBlockedCount++;
        defenseFactor *= bf;
        defenseResults.push({
          state: def,
          countered: false,
          damageFactor: bf,
          statusText: `结界减伤 -${redPct}%`,
          triggersRegen: false,
          regenAmount: 0,
        });
        steps.push({
          label: `偶数结界·减伤 -${redPct}%`,
          detail: `奇数受阻 · 伤害 ×${bf}`,
          color: '#fb7185',
          baseDelta: 0,
          multDelta: 0,
          multFactor: bf,
          isDefenseBlock: true,
        });
      }
    } else if (def.type === 'trait_trial') {
      const req = def.threshold ?? 2;
      if (activeProperties.length >= req) {
        defenseBrokenCount++;
        defenseResults.push({
          state: def,
          countered: true,
          damageFactor: 1.0,
          statusText: `通过试炼 (${activeProperties.length}/${req})`,
          triggersRegen: false,
          regenAmount: 0,
        });
        steps.push({
          label: '通过特征试炼!',
          detail: `激活 ${activeProperties.length} 项 · 免除减伤`,
          color: '#6ee7b7',
          baseDelta: 0,
          multDelta: 0,
          isDefenseBreak: true,
        });
      } else {
        defenseBlockedCount++;
        defenseFactor *= bf;
        defenseResults.push({
          state: def,
          countered: false,
          damageFactor: bf,
          statusText: `试炼未过 -${redPct}% (${activeProperties.length}/${req})`,
          triggersRegen: false,
          regenAmount: 0,
        });
        steps.push({
          label: `特征试炼·减伤 -${redPct}%`,
          detail: `仅 ${activeProperties.length}/${req} 项 · 伤害 ×${bf}`,
          color: '#fb7185',
          baseDelta: 0,
          multDelta: 0,
          multFactor: bf,
          isDefenseBlock: true,
        });
      }
    } else if (def.type === 'value_barrier') {
      const req = def.threshold ?? 20;
      if (n >= req) {
        defenseBrokenCount++;
        defenseResults.push({
          state: def,
          countered: true,
          damageFactor: 1.0,
          statusText: `数值突破 (${n} ≥ ${req})`,
          triggersRegen: false,
          regenAmount: 0,
        });
        steps.push({
          label: '破除低数壁垒!',
          detail: `${n} ≥ ${req} · 免除减伤`,
          color: '#6ee7b7',
          baseDelta: 0,
          multDelta: 0,
          isDefenseBreak: true,
        });
      } else {
        defenseBlockedCount++;
        defenseFactor *= bf;
        defenseResults.push({
          state: def,
          countered: false,
          damageFactor: bf,
          statusText: `数值过小 -${redPct}% (${n}/${req})`,
          triggersRegen: false,
          regenAmount: 0,
        });
        steps.push({
          label: `低数壁垒·减伤 -${redPct}%`,
          detail: `${n} < ${req} · 伤害 ×${bf}`,
          color: '#fb7185',
          baseDelta: 0,
          multDelta: 0,
          multFactor: bf,
          isDefenseBlock: true,
        });
      }
    } else if (def.type === 'congruence_regen') {
      const pct = def.regenPct ?? 0.08;
      const heal = Math.max(10, Math.round(enemy.maxHp * pct));
      if (shieldBrokenAny) {
        defenseBrokenCount++;
        defenseResults.push({
          state: def,
          countered: true,
          damageFactor: 1.0,
          statusText: '破盾阻断再生!',
          triggersRegen: false,
          regenAmount: 0,
        });
        steps.push({
          label: '打断同余再生!',
          detail: '破盾阻断敌方回血',
          color: '#fde068',
          baseDelta: 0,
          multDelta: 0,
          isDefenseBreak: true,
        });
      } else {
        regenTriggered = true;
        regenAmount += heal;
        defenseResults.push({
          state: def,
          countered: false,
          damageFactor: 1.0,
          statusText: `未破盾 · 将回血 +${heal}`,
          triggersRegen: true,
          regenAmount: heal,
        });
        steps.push({
          label: '同余再生·预警',
          detail: `未破盾 · 敌方受击将回血 +${heal}`,
          color: '#fb923c',
          baseDelta: 0,
          multDelta: 0,
          isDefenseBlock: true,
        });
      }
    }
  }

  defenseFactor = Math.round(defenseFactor * 100) / 100;
  const totalDamage = Math.max(1, Math.round(base * finalMult * defenseFactor));

  return {
    craftedValue: n,
    expression: evalRes.expression,
    properties: activeProperties,
    droppedProperties,
    resonateLimited,
    congruenceExact,
    congruenceNear,
    secondCondMet,
    dualShieldBroken,
    steps,
    finalBase: base,
    preShieldMult,
    shieldFactor,
    finalMult,
    defenseResults,
    defenseFactor,
    defenseBrokenCount,
    defenseBlockedCount,
    regenTriggered,
    regenAmount,
    totalDamage,
    bonusCoins,
  };
}
