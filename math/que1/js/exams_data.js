/* ==========================================================================
   排列组合小大师 - 3 套梯度限时模拟测验卷 (exams_data.js)
   ========================================================================== */
(function (global) {
  'use strict';

  var EXAMS = [
    {
      id: 'E1',
      title: '第一关：基础概念通关卷',
      difficulty: '基础必会',
      durationMin: 15,
      subtitle: '覆盖 A/C 辨析、单循环赛、高铁车票、互补巧算、基础几何计数与重复数字消序，稳拿基础满分！',
      puzzleIds: ['P01', 'P03', 'P04', 'P05', 'P08', 'P11', 'P15', 'P16']
    },
    {
      id: 'E2',
      title: '第二关：作业易错靶向攻坚卷',
      difficulty: '易错专攻',
      durationMin: 20,
      subtitle: '专治本次作业全部丢分点：单循环逆求人数、平行线排除法、含 0 字典序、3 的倍数与 4 色 5 数！',
      puzzleIds: ['P06', 'P07', 'P09', 'P10', 'P18', 'P20', 'P23', 'P24']
    },
    {
      id: 'E3',
      title: '第三关：高思超越巅峰挑战卷',
      difficulty: '高思超越',
      durationMin: 25,
      subtitle: '精选《高思导引》4 年级第 21 讲超越篇核心压轴题与讲义附加题，全面检验竞赛综合思维！',
      puzzleIds: ['P13', 'P14', 'P17', 'P21', 'P22', 'P24', 'P25', 'P26']
    }
  ];

  var exported = { EXAMS: EXAMS };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    global.EXAMS = EXAMS;
  }
})(typeof window !== 'undefined' ? window : globalThis);
