/* ==========================================================================
   多次往返行程小大师 - 3套分级模拟测验卷 (exams_data.js)
   ========================================================================== */
(function (global) {
  'use strict';

  var EXAMS = [
    {
      id: 'E1',
      title: '基础通关卷 · 往返规律大检阅',
      subtitle: '覆盖“一三五”“二四六”、单人倍比与经典接送，夯实多次往返基本功',
      difficulty: '入门 · ★★☆',
      durationMin: 15,
      puzzleIds: ['P01', 'P02', 'P03', 'P04', 'P06', 'P18']
    },
    {
      id: 'E2',
      title: '高思拓展卷 · 综合进阶挑战',
      subtitle: '精选高思导引四年级第19讲拓展篇高频题：双解反求、中点差、停留与发车',
      difficulty: '进阶 · ★★★☆',
      durationMin: 20,
      puzzleIds: ['P07', 'P09', 'P11', 'P12', 'P13', 'P16', 'P17', 'P19', 'P21']
    },
    {
      id: 'E3',
      title: '超越巅峰卷 · 竞赛思维压轴挑战',
      subtitle: '精选高思超越篇与课堂笔记压轴题：大次数周期、三解讨论、端点去重与332路公交',
      difficulty: '挑战 · ★★★★☆',
      durationMin: 25,
      puzzleIds: ['P05', 'P08', 'P10', 'P14', 'P15', 'P20', 'P22']
    }
  ];

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { EXAMS: EXAMS };
  } else {
    global.EXAMS = EXAMS;
  }
})(typeof window !== 'undefined' ? window : globalThis);
