/**
 * 电灯拉线开关问题 · 预设实验组合与防剧透互动关卡数据
 */
(function (root) {
  'use strict';

  const FACTOR_PALETTE = [
    { key: 'cyan',    bg: 'rgba(6, 182, 212, 0.16)',  border: 'rgba(8, 145, 178, 0.65)',  textLight: '#0e7490', textDark: '#67e8f9', dot: '#06b6d4' },
    { key: 'violet',  bg: 'rgba(139, 92, 246, 0.16)', border: 'rgba(124, 58, 237, 0.65)', textLight: '#6d28d9', textDark: '#c4b5fd', dot: '#8b5cf6' },
    { key: 'rose',    bg: 'rgba(244, 63, 94, 0.15)',  border: 'rgba(225, 29, 72, 0.62)',  textLight: '#be123c', textDark: '#fda4af', dot: '#f43f5e' },
    { key: 'emerald', bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(5, 150, 105, 0.62)',  textLight: '#047857', textDark: '#6ee7b7', dot: '#10b981' },
    { key: 'amber',   bg: 'rgba(245, 158, 11, 0.16)', border: 'rgba(217, 119, 6, 0.65)',  textLight: '#b45309', textDark: '#fde68a', dot: '#f59e0b' }
  ];

  const PRESET_SCENARIOS = [
    {
      id: 'classic_235',
      name: '原题经典 · 2, 3, 5',
      factors: [2, 3, 5],
      defaultN: 2010,
      badge: '原题',
      desc: '最小公倍数 30，经典放大 67 组至 2010 盏灯；含 2 且两两互质。'
    },
    {
      id: 'odd_357',
      name: '奇数互质 · 3, 5, 7',
      factors: [3, 5, 7],
      defaultN: 105,
      badge: '进阶',
      desc: '最小公倍数自动设为 105 盏！不含 2 时亮灭还是一样多吗？'
    },
    {
      id: 'even_246',
      name: '偶数重叠 · 2, 4, 6',
      factors: [2, 4, 6],
      defaultN: 12,
      badge: '陷阱',
      desc: '最小公倍数自动设为 12 盏！虽然含有 2，但它们不互质，会发生什么？'
    },
    {
      id: 'one_135',
      name: '含 1 全翻 · 1, 3, 5',
      factors: [1, 3, 5],
      defaultN: 15,
      badge: '趣味',
      desc: '最小公倍数自动设为 15 盏！拉 1 的倍数等于全部灯翻转一次。'
    },
    {
      id: 'prime_237',
      name: '含 2 互质 · 2, 3, 7',
      factors: [2, 3, 7],
      defaultN: 42,
      badge: '验证',
      desc: '最小公倍数自动设为 42 盏！验证“只要含 2 且两两互质就刚好一半亮”。'
    },
    {
      id: 'pair_23',
      name: '入门最小 · 2, 3',
      factors: [2, 3],
      defaultN: 6,
      badge: '入门',
      desc: '最小公倍数 6 盏灯，最适合零基础一步步数清规律。'
    }
  ];

  const QUIZ_CHALLENGES = [
    {
      id: 'q1_period30',
      tag: '第 1 关 · 缩小周期',
      title: '先看前 30 盏灯（2, 3, 5）',
      prompt: '把 2010 盏灯先缩小到 1 个最小公倍数周期：30 盏初始全亮的灯，依次拉动 2、3、5 的倍数各一次后，最后还亮着几盏？',
      hint: '你可以先在上方模拟器里把 2、3、5 三个开关都点亮，或者开启“k 与 k+15 互补配对”看看！',
      answer: 15,
      unit: '盏',
      presetId: 'classic_235',
      explanation: '拉 0 次的有 8 盏（1,7,11,13,17,19,23,29），拉 2 次的有 7 盏（6,10,12,15,18,20,24），共 8 + 7 = 15 盏亮着，刚好是一半！'
    },
    {
      id: 'q2_total2010',
      tag: '第 2 关 · 周期放大',
      title: '放大回原题 2010 盏灯',
      prompt: '既然每 30 盏灯的亮灭规律完全相同，那么 2010 盏灯（2010 ÷ 30 = 67 组）全部拉完 2、3、5 的倍数后，一共有多少盏灯亮着？',
      hint: '每组 30 盏里有 15 盏亮着，2010 正好是 67 个完整周期，没有余数。',
      answer: 1005,
      unit: '盏',
      presetId: 'classic_235',
      explanation: '2010 = 30 × 67，每 30 盏亮 15 盏，因此总亮灯数为 15 × 67 = 1005 盏。'
    },
    {
      id: 'q3_odd357',
      tag: '第 3 关 · 打破直觉',
      title: '换成 3, 5, 7（共 105 盏灯）还是一半吗？',
      prompt: '如果把开关换成两两互质的 3、5、7，总灯数自动调整为它们的最小公倍数 105 盏。全部拉完后，亮着的灯有多少盏？',
      hint: '105 是奇数，不可能平分！用亮灭差公式 L − D = (3−2)(5−2)(7−2) = 15，再结合 L + D = 105 算一算，或切到“奇数互质 · 3, 5, 7”实测！',
      answer: 60,
      unit: '盏',
      presetId: 'odd_357',
      explanation: '亮灭差 L − D = 1 × 3 × 5 = 15，总数 L + D = 105，解得亮灯 L = (105 + 15) ÷ 2 = 60 盏，灭灯 D = 45 盏！'
    },
    {
      id: 'q4_even246',
      tag: '第 4 关 · 非互质陷阱',
      title: '2, 4, 6（共 12 盏灯）含有 2，为什么不是一半亮？',
      prompt: '把开关设为 2、4、6，总灯数自动设为最小公倍数 12 盏。依次拉完 2、4、6 的倍数后，最后有几盏灯亮着？',
      hint: '4 和 6 都不是奇数，它们与 2 不互质！比如 4、8、12 号灯拉 2 变灭，拉 4 又翻亮了。切到“偶数重叠 · 2, 4, 6”看看吧！',
      answer: 9,
      unit: '盏',
      presetId: 'even_246',
      explanation: '12 盏灯里：6 个奇数拉 0 次（亮），4、6、8 拉 2 次（亮），2、10 拉 1 次（灭），12 拉 3 次（灭），最终 9 亮 3 灭！这证明“一半亮”需要【含 2】且【其他数与 2 互质】两个条件同时满足。'
    }
  ];

  root.BulbLessonData = {
    FACTOR_PALETTE,
    PRESET_SCENARIOS,
    QUIZ_CHALLENGES
  };
})(typeof window !== 'undefined' ? window : globalThis);
