(() => {
  var __defProp = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // oldgame/tetris_reverse/src/types.ts
  var COLS = 10;
  var ROWS = 20;

  // oldgame/tetris_reverse/src/blocks.ts
  function normalizeCells(cells) {
    let minX = Infinity;
    let minY = Infinity;
    for (const c of cells) {
      if (c.x < minX) minX = c.x;
      if (c.y < minY) minY = c.y;
    }
    return cells.map((c) => ({ x: c.x - minX, y: c.y - minY })).sort((a, b) => a.y !== b.y ? a.y - b.y : a.x - b.x);
  }
  function rotateCellsCW(cells) {
    const rotated = cells.map((c) => ({ x: -c.y, y: c.x }));
    return normalizeCells(rotated);
  }
  function cellsKey(cells) {
    return cells.map((c) => `${c.x},${c.y}`).join(";");
  }
  function getUniqueRotations(cells) {
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    let cur = normalizeCells(cells);
    for (let i = 0; i < 4; i++) {
      const key = cellsKey(cur);
      if (!seen.has(key)) {
        seen.add(key);
        out.push(cur);
      }
      cur = rotateCellsCW(cur);
    }
    return out;
  }
  function getShapeBounds(cells) {
    let maxX = 0;
    let maxY = 0;
    for (const c of cells) {
      if (c.x > maxX) maxX = c.x;
      if (c.y > maxY) maxY = c.y;
    }
    return { width: maxX + 1, height: maxY + 1 };
  }
  var STANDARD_BLOCKS = [
    {
      id: "I4",
      name: "I\u578B\u6FC0\u5149\u6761",
      subtitle: "\u5E38\u89C4 \xB7 4\u683C\u76F4\u6761",
      tier: "standard",
      color: "#00f0ff",
      glow: "rgba(0, 240, 255, 0.7)",
      cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }],
      trait: "none",
      difficultyStars: 1
    },
    {
      id: "O4",
      name: "O\u578B\u80FD\u91CF\u5757",
      subtitle: "\u5E38\u89C4 \xB7 2\xD72\u65B9\u5757",
      tier: "standard",
      color: "#fbbf24",
      glow: "rgba(251, 191, 36, 0.7)",
      cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }],
      trait: "none",
      difficultyStars: 1
    },
    {
      id: "T4",
      name: "T\u578B\u8109\u51B2\u53C9",
      subtitle: "\u5E38\u89C4 \xB7 4\u683CT\u578B",
      tier: "standard",
      color: "#d946ef",
      glow: "rgba(217, 70, 239, 0.7)",
      cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 1, y: 1 }],
      trait: "none",
      difficultyStars: 1
    },
    {
      id: "L4",
      name: "L\u578B\u6298\u89D2",
      subtitle: "\u5E38\u89C4 \xB7 4\u683C\u62D0\u89D2",
      tier: "standard",
      color: "#fb923c",
      glow: "rgba(251, 146, 60, 0.7)",
      cells: [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 0, y: 2 }, { x: 1, y: 2 }],
      trait: "none",
      difficultyStars: 1
    },
    {
      id: "J4",
      name: "J\u578B\u53CD\u62D0",
      subtitle: "\u5E38\u89C4 \xB7 4\u683C\u53CD\u89D2",
      tier: "standard",
      color: "#3b82f6",
      glow: "rgba(59, 130, 246, 0.7)",
      cells: [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 0, y: 2 }],
      trait: "none",
      difficultyStars: 1
    },
    {
      id: "S4",
      name: "S\u578B\u6BD2\u86C7",
      subtitle: "\u5E38\u89C4 \xB7 \u6613\u5361\u9636\u68AF",
      tier: "standard",
      color: "#4ade80",
      glow: "rgba(74, 222, 128, 0.7)",
      cells: [{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }],
      trait: "none",
      difficultyStars: 1
    },
    {
      id: "Z4",
      name: "Z\u578B\u95EA\u7535",
      subtitle: "\u5E38\u89C4 \xB7 \u53CD\u9636\u68AF",
      tier: "standard",
      color: "#ff2a6d",
      glow: "rgba(255, 42, 109, 0.7)",
      cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
      trait: "none",
      difficultyStars: 1
    }
  ];
  var TRICKY_BLOCKS = [
    {
      id: "U5",
      name: "U\u578B\u51F9\u69FD",
      subtitle: "\u68D8\u624B \xB7 5\u683C\u5236\u9020\u6DF1\u5751",
      tier: "tricky",
      color: "#a855f7",
      glow: "rgba(168, 85, 247, 0.75)",
      cells: [{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
      trait: "none",
      difficultyStars: 2
    },
    {
      id: "W5",
      name: "W\u578B\u952F\u9F7F",
      subtitle: "\u68D8\u624B \xB7 5\u683C\u53CC\u9636\u68AF",
      tier: "tricky",
      color: "#c084fc",
      glow: "rgba(192, 132, 252, 0.75)",
      cells: [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 2 }],
      trait: "none",
      difficultyStars: 2
    },
    {
      id: "X5",
      name: "X\u578B\u5341\u5B57\u661F",
      subtitle: "\u68D8\u624B \xB7 5\u683C\u5FC5\u7559\u7A7A\u6D1E",
      tier: "tricky",
      color: "#e879f9",
      glow: "rgba(232, 121, 249, 0.8)",
      cells: [{ x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 2 }],
      trait: "none",
      difficultyStars: 2
    },
    {
      id: "F5",
      name: "F\u578B\u5F02\u722A",
      subtitle: "\u68D8\u624B \xB7 \u4E0D\u5BF9\u79F05\u683C",
      tier: "tricky",
      color: "#38bdf8",
      glow: "rgba(56, 189, 248, 0.75)",
      cells: [{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 2 }],
      trait: "none",
      difficultyStars: 2
    },
    {
      id: "N5",
      name: "N\u578B\u957F\u86C7",
      subtitle: "\u68D8\u624B \xB7 5\u683C\u626D\u66F2\u94FE",
      tier: "tricky",
      color: "#34d399",
      glow: "rgba(52, 211, 153, 0.75)",
      cells: [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 1, y: 3 }],
      trait: "none",
      difficultyStars: 2
    },
    {
      id: "P5",
      name: "P\u578B\u91CD\u9524",
      subtitle: "\u68D8\u624B \xB7 5\u683C\u539A\u5B9E\u5806",
      tier: "tricky",
      color: "#f472b6",
      glow: "rgba(244, 114, 182, 0.75)",
      cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 1 }, { x: 0, y: 2 }],
      trait: "none",
      difficultyStars: 2
    }
  ];
  var CURSED_BLOCKS = [
    {
      id: "DIAG4",
      name: "\u659C\u89D2\u788E\u88C2\u5757",
      subtitle: "\u6781\u96BE \xB7 \u5BF9\u89D2\u65AD\u88C2\u5FC5\u7559\u6D1E",
      tier: "cursed",
      color: "#ff2a6d",
      glow: "rgba(255, 42, 109, 0.9)",
      cells: [{ x: 0, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 0 }, { x: 1, y: 2 }],
      trait: "split",
      cooldownTurns: 2,
      difficultyStars: 3
    },
    {
      id: "HBEAM6",
      name: "\u5DE8\u578B\u5DE5\u5B57\u6881",
      subtitle: "\u6781\u96BE \xB7 7\u683C\u5DE8\u578BH\u6881",
      tier: "cursed",
      color: "#f59e0b",
      glow: "rgba(245, 158, 11, 0.85)",
      cells: [
        { x: 0, y: 0 },
        { x: 2, y: 0 },
        { x: 0, y: 1 },
        { x: 1, y: 1 },
        { x: 2, y: 1 },
        { x: 0, y: 2 },
        { x: 2, y: 2 }
      ],
      trait: "wide",
      cooldownTurns: 3,
      difficultyStars: 3
    },
    {
      id: "STONE_Z",
      name: "\u77F3\u5316\u91CD\u5757",
      subtitle: "\u8BC5\u5492 \xB7 \u9700\u6D882\u6B21\u624D\u788E",
      tier: "cursed",
      color: "#94a3b8",
      glow: "rgba(226, 232, 240, 0.75)",
      cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 1 }, { x: 2, y: 2 }],
      trait: "armored",
      cooldownTurns: 2,
      difficultyStars: 3
    },
    {
      id: "FROST_T",
      name: "\u51B0\u971C\u9501\u94FE\u5757",
      subtitle: "\u8BC5\u5492 \xB7 \u51BB\u7ED3\u8BE5\u884C3\u56DE\u5408",
      tier: "cursed",
      color: "#7dd3fc",
      glow: "rgba(125, 211, 252, 0.9)",
      cells: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }],
      trait: "frost",
      cooldownTurns: 2,
      difficultyStars: 3
    },
    {
      id: "SPLIT_TWIN",
      name: "\u88C2\u9699\u53CC\u5B50",
      subtitle: "\u6781\u96BE \xB7 \u9694\u7A7A\u53CC\u4F53",
      tier: "cursed",
      color: "#fb7185",
      glow: "rgba(251, 113, 133, 0.85)",
      cells: [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 2, y: 0 }, { x: 2, y: 1 }],
      trait: "split",
      cooldownTurns: 2,
      difficultyStars: 3
    }
  ];
  function pickRandom(arr, excludeIds) {
    const candidates = arr.filter((item) => !excludeIds.has(item.id));
    const pool = candidates.length > 0 ? candidates : arr;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function dealHand(levelId, mutationActive, cooldowns) {
    const usedIds = /* @__PURE__ */ new Set();
    const offers = [];
    const slot1Pool = mutationActive ? TRICKY_BLOCKS : STANDARD_BLOCKS;
    const t1 = pickRandom(slot1Pool, usedIds);
    usedIds.add(t1.id);
    const slot2Pool = !mutationActive && levelId === 1 && Math.random() < 0.25 ? STANDARD_BLOCKS : TRICKY_BLOCKS;
    const t2 = pickRandom(slot2Pool, usedIds);
    usedIds.add(t2.id);
    const cursedChance = mutationActive ? 0.85 : Math.min(0.7, 0.35 + levelId * 0.05);
    const availableCursed = CURSED_BLOCKS.filter((b) => (cooldowns.get(b.id) ?? 0) === 0);
    const slot3Pool = Math.random() < cursedChance && availableCursed.length > 0 ? availableCursed : TRICKY_BLOCKS;
    const t3 = pickRandom(slot3Pool, usedIds);
    usedIds.add(t3.id);
    const chosen = [t1, t2, t3];
    for (let i = chosen.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [chosen[i], chosen[j]] = [chosen[j], chosen[i]];
    }
    for (const tpl of chosen) {
      const rots = getUniqueRotations(tpl.cells);
      const rotatedCells = rots[Math.floor(Math.random() * rots.length)];
      offers.push({
        template: tpl,
        rotatedCells,
        cooldownLeft: cooldowns.get(tpl.id) ?? 0
      });
    }
    return offers;
  }
  function dealReplacementCard(levelId, mutationActive, cooldowns, excludeIds) {
    const availableCursed = CURSED_BLOCKS.filter((b) => (cooldowns.get(b.id) ?? 0) === 0);
    const roll = Math.random();
    let pool;
    if (mutationActive) {
      pool = roll < 0.45 && availableCursed.length > 0 ? availableCursed : TRICKY_BLOCKS;
    } else {
      const cursedProb = Math.min(0.32, 0.14 + levelId * 0.03);
      if (roll < cursedProb && availableCursed.length > 0) {
        pool = availableCursed;
      } else if (roll < 0.72) {
        pool = TRICKY_BLOCKS;
      } else {
        pool = STANDARD_BLOCKS;
      }
    }
    const tpl = pickRandom(pool, excludeIds);
    const rots = getUniqueRotations(tpl.cells);
    const rotatedCells = rots[Math.floor(Math.random() * rots.length)];
    return {
      template: tpl,
      rotatedCells,
      cooldownLeft: cooldowns.get(tpl.id) ?? 0
    };
  }
  function isShapeConnected(cells) {
    if (cells.length === 0) return false;
    const key = (c) => `${c.x},${c.y}`;
    const set = new Set(cells.map(key));
    const visited = /* @__PURE__ */ new Set();
    const queue = [cells[0]];
    visited.add(key(cells[0]));
    while (queue.length > 0) {
      const cur = queue.shift();
      const neighbors = [
        { x: cur.x + 1, y: cur.y },
        { x: cur.x - 1, y: cur.y },
        { x: cur.x, y: cur.y + 1 },
        { x: cur.x, y: cur.y - 1 }
      ];
      for (const n of neighbors) {
        const k = key(n);
        if (set.has(k) && !visited.has(k)) {
          visited.add(k);
          queue.push(n);
        }
      }
    }
    return visited.size === cells.length;
  }

  // oldgame/tetris_reverse/src/levels.ts
  var LEVELS = [
    {
      id: 1,
      name: "\u65B0\u5175\u8BD5\u70BC",
      aiName: "RX-01 \u5B66\u5F92\u673A",
      aiTier: "rookie",
      aiLabel: "\u521D\u7EA7 AI",
      description: "\u7B97\u6CD5\u5C1A\u4E0D\u6210\u719F\u7684\u521D\u7EA7AI\uFF0C\u5E38\u51FA\u73B0\u9519\u4F4D\u4E0E\u7559\u6D1E\u5931\u8BEF\uFF0C\u975E\u5E38\u9002\u5408\u7EC3\u4E60\u56E4\u79EF\u8FDE\u53D1\u5C06\u5176\u9876\u7206\uFF01",
      turnLimit: 26,
      presetGarbageRows: 2,
      eventInterval: 4,
      mistakeChance: 0.52,
      evalNoise: 2.8,
      mistakeSpread: 10,
      thinkSeconds: 0.11,
      stepInterval: 0.045,
      dropSpeed: 40,
      weights: {
        height: -0.22,
        maxHeight: -0.1,
        holes: -0.75,
        bumpiness: -0.1,
        lines: 0.95,
        rowTrans: -0.02,
        colTrans: -0.02,
        wells: -0.04
      }
    },
    {
      id: 2,
      name: "\u6C99\u76D2\u88C2\u9699",
      aiName: "RX-02 \u5DE1\u68C0\u673A",
      aiTier: "rookie",
      aiLabel: "\u521D\u7EA7 AI+",
      description: "\u5B66\u4F1A\u4E86\u57FA\u7840\u5806\u53E0\uFF0C\u4F46\u5BF9 5 \u683C\u5F02\u5F62\u4E0E\u659C\u89D2\u5757\u4ECD\u7F3A\u4E4F\u5E94\u5BF9\u624B\u6BB5\u3002",
      turnLimit: 28,
      presetGarbageRows: 2,
      eventInterval: 4,
      mistakeChance: 0.44,
      evalNoise: 2.3,
      mistakeSpread: 8,
      thinkSeconds: 0.105,
      stepInterval: 0.043,
      dropSpeed: 42,
      weights: {
        height: -0.27,
        maxHeight: -0.13,
        holes: -1.1,
        bumpiness: -0.13,
        lines: 1.15,
        rowTrans: -0.04,
        colTrans: -0.05,
        wells: -0.07
      }
    },
    {
      id: 3,
      name: "\u903B\u8F91\u9632\u7EBF",
      aiName: "TX-03 \u6218\u672F\u6838\u5FC3",
      aiTier: "tactical",
      aiLabel: "\u4E2D\u7EA7 AI",
      description: "\u80FD\u8BC6\u522B\u57FA\u672C\u6D88\u884C\u673A\u4F1A\uFF0C\u4F46\u9762\u5BF9\u8FDE\u7EED5\u683C\u5F02\u5F62\u4E0E\u56E4\u79EF\u8FDE\u51FB\u65F6\u5BB9\u6613\u6808\u9AD8\u614C\u4E71\u3002",
      turnLimit: 28,
      presetGarbageRows: 3,
      eventInterval: 4,
      mistakeChance: 0.36,
      evalNoise: 1.8,
      mistakeSpread: 7,
      thinkSeconds: 0.1,
      stepInterval: 0.042,
      dropSpeed: 43,
      weights: {
        height: -0.32,
        maxHeight: -0.16,
        holes: -1.5,
        bumpiness: -0.16,
        lines: 1.35,
        rowTrans: -0.07,
        colTrans: -0.08,
        wells: -0.1
      }
    },
    {
      id: 4,
      name: "\u53CC\u6838\u8C10\u632F",
      aiName: "TX-04 \u534F\u540C\u8282\u70B9",
      aiTier: "tactical",
      aiLabel: "\u4E2D\u7EA7 AI+",
      description: "\u5F00\u59CB\u4E3B\u52A8\u4FEE\u8865\u5730\u5F62\u843D\u5DEE\uFF0C\u8BD5\u7740\u7528\u300C\u56E4\u79EF\u69FD\u300D\u6512\u597D\u4E09\u8FDE\u602A\u5757\u6253\u7834\u5E73\u8861\uFF01",
      turnLimit: 30,
      presetGarbageRows: 3,
      eventInterval: 3,
      mistakeChance: 0.3,
      evalNoise: 1.45,
      mistakeSpread: 6,
      thinkSeconds: 0.1,
      stepInterval: 0.04,
      dropSpeed: 45,
      weights: {
        height: -0.35,
        maxHeight: -0.2,
        holes: -1.9,
        bumpiness: -0.19,
        lines: 1.55,
        rowTrans: -0.1,
        colTrans: -0.11,
        wells: -0.12
      }
    },
    {
      id: 5,
      name: "\u6781\u5BD2\u77E9\u9635",
      aiName: "CR-05 \u51B0\u971C\u7B97\u529B",
      aiTier: "tactical_plus",
      aiLabel: "\u6218\u672F AI",
      description: "\u5E95\u90E8\u9884\u8BBE\u6B8B\u7834\u5783\u573E\u884C\uFF0C\u51B0\u5C01\u4E0E\u7578\u53D8\u4E8B\u4EF6\u9891\u53D1\u3002\u56E4\u597D\u602A\u5757\u6293\u4F4F\u51B0\u5C01\u7A97\u53E3\u5F3A\u653B\uFF01",
      turnLimit: 30,
      presetGarbageRows: 3,
      eventInterval: 3,
      mistakeChance: 0.24,
      evalNoise: 1.15,
      mistakeSpread: 5,
      thinkSeconds: 0.1,
      stepInterval: 0.038,
      dropSpeed: 46,
      weights: {
        height: -0.38,
        maxHeight: -0.24,
        holes: -2.3,
        bumpiness: -0.22,
        lines: 1.75,
        rowTrans: -0.12,
        colTrans: -0.14,
        wells: -0.15
      }
    },
    {
      id: 6,
      name: "\u94C1\u5E55\u7B51\u5899",
      aiName: "CR-06 \u5821\u5792\u7B97\u6CD5",
      aiTier: "tactical_plus",
      aiLabel: "\u6218\u672F AI+",
      description: "\u504F\u7231\u7A33\u5065\u4F4E\u77EE\u9632\u7EBF\uFF0C\u9700\u914D\u5408\u77F3\u5316\u91CD\u5757\u4E0E\u51B0\u971C\u9501\u94FE\u5C01\u9501\u5176\u5173\u952E\u6D88\u884C\u5C42\u3002",
      turnLimit: 32,
      presetGarbageRows: 3,
      eventInterval: 3,
      mistakeChance: 0.19,
      evalNoise: 0.9,
      mistakeSpread: 5,
      thinkSeconds: 0.095,
      stepInterval: 0.036,
      dropSpeed: 48,
      weights: {
        height: -0.42,
        maxHeight: -0.28,
        holes: -2.85,
        bumpiness: -0.26,
        lines: 2,
        rowTrans: -0.16,
        colTrans: -0.18,
        wells: -0.18
      }
    },
    {
      id: 7,
      name: "\u9AD8\u538B\u7194\u7089",
      aiName: "PR-07 \u7CBE\u5BC6\u89E3\u7B97\u5668",
      aiTier: "pro",
      aiLabel: "\u9AD8\u7EA7 AI",
      description: "\u5177\u5907\u8F83\u5F3A\u7684\u7A7A\u6D1E\u89C4\u907F\u80FD\u529B\u3002\u56E4\u79EF\u591A\u5F20\u8BC5\u5492\u5757\u4E0E5\u683C\u5F02\u5F62\u8FDE\u7EED\u6295\u5582\uFF0C\u624D\u80FD\u6495\u5F00\u7F3A\u53E3\uFF01",
      turnLimit: 34,
      presetGarbageRows: 2,
      eventInterval: 3,
      mistakeChance: 0.14,
      evalNoise: 0.65,
      mistakeSpread: 4,
      thinkSeconds: 0.09,
      stepInterval: 0.035,
      dropSpeed: 49,
      weights: {
        height: -0.45,
        maxHeight: -0.32,
        holes: -3.4,
        bumpiness: -0.3,
        lines: 2.3,
        rowTrans: -0.2,
        colTrans: -0.22,
        wells: -0.22
      }
    },
    {
      id: 8,
      name: "\u78C1\u66B4\u8D70\u5ECA",
      aiName: "PR-08 \u8109\u51B2\u67A2\u7EBD",
      aiTier: "pro",
      aiLabel: "\u9AD8\u7EA7 AI+",
      description: "\u64C5\u957F\u5229\u7528 4 \u683C\u5E38\u89C4\u5757\u5FEB\u901F\u6D88\u884C\u89E3\u56F4\uFF0C\u5C3D\u91CF\u628A\u5E38\u89C4\u5757\u7559\u5728\u624B\u4E0A\u6216\u903C\u8FEB\u5176\u63A5\u4E0B\u624B\u7ED85\u683C\u8BC5\u5492\u3002",
      turnLimit: 35,
      presetGarbageRows: 3,
      eventInterval: 3,
      mistakeChance: 0.11,
      evalNoise: 0.5,
      mistakeSpread: 4,
      thinkSeconds: 0.085,
      stepInterval: 0.033,
      dropSpeed: 51,
      weights: {
        height: -0.49,
        maxHeight: -0.36,
        holes: -4,
        bumpiness: -0.34,
        lines: 2.55,
        rowTrans: -0.24,
        colTrans: -0.26,
        wells: -0.26
      }
    },
    {
      id: 9,
      name: "\u9713\u8679\u6838\u5FC3",
      aiName: "MS-09 \u5927\u5E08\u4E3B\u673A",
      aiTier: "master",
      aiLabel: "\u5927\u5E08 AI",
      description: "\u9AD8\u901F\u673A\u52A8\u4E0E\u5F3A\u529B\u6D88\u884C\u7B56\u7565\uFF0C\u4F46\u5728\u9AD8\u6808\u9AD8\u538B\u4E0B\u4ECD\u4F1A\u9732\u51FA\u7834\u7EFD\u3002\u5584\u7528\u56E4\u79EF\u8FDE\u53D1\u4E0E\u624B\u7ED8\u9B54\u5757\uFF01",
      turnLimit: 36,
      presetGarbageRows: 2,
      eventInterval: 3,
      mistakeChance: 0.08,
      evalNoise: 0.35,
      mistakeSpread: 3,
      thinkSeconds: 0.08,
      stepInterval: 0.032,
      dropSpeed: 52,
      weights: {
        height: -0.52,
        maxHeight: -0.4,
        holes: -4.6,
        bumpiness: -0.38,
        lines: 2.8,
        rowTrans: -0.28,
        colTrans: -0.3,
        wells: -0.3
      }
    },
    {
      id: 10,
      name: "\u91CF\u5B50\u8FF7\u5BAB",
      aiName: "MS-10 \u5E7B\u5F71\u9635\u5217",
      aiTier: "master",
      aiLabel: "\u5927\u5E08 AI+",
      description: "\u7A81\u53D1\u4E8B\u4EF6\u6BCF 2 \u56DE\u5408\u9AD8\u9891\u89E6\u53D1\uFF01\u501F\u529B\u8FF7\u96FE\u4E0E\u78C1\u529B\u504F\u79FB\uFF0C\u7528\u53CC\u5B50\u88C2\u9699\u4E0E\u5DE8\u578BH\u6881\u9501\u6B7B\u4E2D\u592E\u5217\u3002",
      turnLimit: 38,
      presetGarbageRows: 3,
      eventInterval: 2,
      mistakeChance: 0.06,
      evalNoise: 0.28,
      mistakeSpread: 3,
      thinkSeconds: 0.08,
      stepInterval: 0.03,
      dropSpeed: 54,
      weights: {
        height: -0.55,
        maxHeight: -0.43,
        holes: -5.1,
        bumpiness: -0.41,
        lines: 3.05,
        rowTrans: -0.31,
        colTrans: -0.34,
        wells: -0.33
      }
    },
    {
      id: 11,
      name: "\u8D85\u7B97\u5723\u6BBF",
      aiName: "\u03A9-11 \u5947\u70B9\u5B88\u536B",
      aiTier: "singularity",
      aiLabel: "\u5B97\u5E08 AI",
      description: "\u9AD8\u6808\u81EA\u52A8\u8FDB\u5165\u7D27\u6025\u6C42\u751F\u6A21\u5F0F\uFF01\u5FC5\u987B\u5728\u5B83\u6808\u9AD8\u7A81\u7834 16 \u5C42\u524D\u84C4\u6EE1\u591A\u8F6E\u8BC5\u5492\u4E00\u4E3E\u538B\u57AE\u3002",
      turnLimit: 40,
      presetGarbageRows: 2,
      eventInterval: 3,
      mistakeChance: 0.04,
      evalNoise: 0.2,
      mistakeSpread: 2,
      thinkSeconds: 0.08,
      stepInterval: 0.028,
      dropSpeed: 56,
      weights: {
        height: -0.58,
        maxHeight: -0.46,
        holes: -5.6,
        bumpiness: -0.44,
        lines: 3.3,
        rowTrans: -0.35,
        colTrans: -0.38,
        wells: -0.36
      }
    },
    {
      id: 12,
      name: "\u7EC8\u6781\u6DF1\u6E0A",
      aiName: "\u03A9-00 \u96F6\u53F7\u5947\u70B9",
      aiTier: "singularity",
      aiLabel: "\u5B97\u5E08\u5947\u70B9",
      description: "\u6700\u9AD8\u7B97\u529B\u7EC8\u6781\u8BD5\u70BC\uFF01\u9AD8\u9891\u7A81\u53D1\u4E8B\u4EF6\u914D\u5408 42 \u56DE\u5408\u6301\u4E45\u6218\uFF0C\u52A8\u7528\u56E4\u79EF\u8FDE\u51FB\u4E0E\u624B\u7ED8 6 \u683C\u8BC5\u5492\u5757\u5C06\u5176\u903C\u5165\u7EDD\u5883\uFF01",
      turnLimit: 42,
      presetGarbageRows: 2,
      eventInterval: 2,
      mistakeChance: 0.02,
      evalNoise: 0.12,
      mistakeSpread: 2,
      thinkSeconds: 0.07,
      stepInterval: 0.025,
      dropSpeed: 60,
      weights: {
        height: -0.62,
        maxHeight: -0.5,
        holes: -6.2,
        bumpiness: -0.48,
        lines: 3.5,
        rowTrans: -0.38,
        colTrans: -0.42,
        wells: -0.4
      }
    }
  ];

  // oldgame/tetris_reverse/src/ai.ts
  function createEmptyBoard() {
    const board = [];
    for (let r = 0; r < ROWS; r++) {
      const row = [];
      for (let c = 0; c < COLS; c++) {
        row.push({ filled: false, color: "", glow: "", hp: 0, frozenTurns: 0 });
      }
      board.push(row);
    }
    return board;
  }
  function cloneBoard(board) {
    return board.map((row) => row.map((cell) => ({ ...cell })));
  }
  function canPlace(board, cells, x, y) {
    for (const c of cells) {
      const gx = x + c.x;
      const gy = y + c.y;
      if (gx < 0 || gx >= COLS || gy >= ROWS) return false;
      if (gy >= 0 && board[gy][gx].filled) return false;
    }
    return true;
  }
  function findLandingY(board, cells, x, startY = -4) {
    if (!canPlace(board, cells, x, startY)) return null;
    let y = startY;
    while (canPlace(board, cells, x, y + 1)) {
      y++;
    }
    return y;
  }
  function getBoardStats(board) {
    const colHeights = new Array(COLS).fill(0);
    let holes = 0;
    let colTransitions = 0;
    let rowTransitions = 0;
    for (let c = 0; c < COLS; c++) {
      let foundTop = false;
      let prevFilled = true;
      prevFilled = false;
      for (let r = 0; r < ROWS; r++) {
        const filled = board[r][c].filled;
        if (filled && !foundTop) {
          foundTop = true;
          colHeights[c] = ROWS - r;
        } else if (!filled && foundTop) {
          holes++;
        }
        if (r > 0 && filled !== prevFilled) {
          colTransitions++;
        }
        prevFilled = filled;
      }
      if (!prevFilled) colTransitions++;
    }
    for (let r = 0; r < ROWS; r++) {
      let prev = true;
      for (let c = 0; c < COLS; c++) {
        const cur = board[r][c].filled;
        if (cur !== prev) rowTransitions++;
        prev = cur;
      }
      if (!prev) rowTransitions++;
    }
    let aggregateHeight = 0;
    let maxHeight = 0;
    let bumpiness = 0;
    let wells = 0;
    for (let c = 0; c < COLS; c++) {
      const h = colHeights[c];
      aggregateHeight += h;
      if (h > maxHeight) maxHeight = h;
      if (c > 0) bumpiness += Math.abs(h - colHeights[c - 1]);
      const leftH = c === 0 ? ROWS : colHeights[c - 1];
      const rightH = c === COLS - 1 ? ROWS : colHeights[c + 1];
      const minSide = Math.min(leftH, rightH);
      if (minSide > h) {
        const depth = minSide - h;
        wells += depth * (depth + 1) / 2;
      }
    }
    return {
      aggregateHeight,
      maxHeight,
      holes,
      bumpiness,
      rowTransitions,
      colTransitions,
      wells
    };
  }
  function simulateLockAndClear(board, cells, x, landingY) {
    const sim = cloneBoard(board);
    let topOut = false;
    for (const c of cells) {
      const gx = x + c.x;
      const gy = landingY + c.y;
      if (gy < 0) {
        topOut = true;
      } else if (gy < ROWS && gx >= 0 && gx < COLS) {
        sim[gy][gx] = { filled: true, color: "#fff", glow: "", hp: 1, frozenTurns: 0 };
      }
    }
    let linesCleared = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      const row = sim[r];
      const isFull = row.every((cell) => cell.filled);
      const hasFrozen = row.some((cell) => cell.frozenTurns > 0);
      if (isFull && !hasFrozen) {
        const hasArmored = row.some((cell) => cell.hp > 1);
        if (hasArmored) {
          for (const cell of row) {
            if (cell.hp > 1) cell.hp = 1;
          }
        } else {
          sim.splice(r, 1);
          sim.unshift(
            Array.from({ length: COLS }, () => ({
              filled: false,
              color: "",
              glow: "",
              hp: 0,
              frozenTurns: 0
            }))
          );
          linesCleared++;
          r++;
        }
      }
    }
    if (!topOut && sim[0].some((cell) => cell.filled)) {
      topOut = true;
    }
    return { nextBoard: sim, linesCleared, topOut };
  }
  function isHorizontallyReachable(board, cells, spawnX, targetX) {
    const step = targetX >= spawnX ? 1 : -1;
    for (let x = spawnX; x !== targetX + step; x += step) {
      if (!canPlace(board, cells, x, 0) && !canPlace(board, cells, x, -1)) {
        return false;
      }
    }
    return true;
  }
  function evaluateBestPlacement(board, rotations, level, fogActive) {
    const candidates = [];
    const currentStats = getBoardStats(board);
    const emergencyMode = (level.aiTier === "master" || level.aiTier === "singularity") && currentStats.maxHeight >= 16;
    const panicMode = (level.aiTier === "rookie" || level.aiTier === "tactical" || level.aiTier === "tactical_plus") && currentStats.maxHeight >= 13;
    const totalNoise = level.evalNoise + (fogActive ? 6.5 : 0) + (panicMode ? 0.9 : 0);
    const effectiveMistakeChance = Math.min(0.75, level.mistakeChance + (panicMode ? 0.14 : 0));
    for (let rotIndex = 0; rotIndex < rotations.length; rotIndex++) {
      const cells = rotations[rotIndex];
      const bounds = getShapeBounds(cells);
      const spawnX = Math.floor((COLS - bounds.width) / 2);
      for (let x = 0; x <= COLS - bounds.width; x++) {
        const reachable = isHorizontallyReachable(board, cells, spawnX, x);
        const landingY = findLandingY(board, cells, x, -4);
        if (landingY === null) continue;
        const { nextBoard, linesCleared, topOut } = simulateLockAndClear(board, cells, x, landingY);
        const stats = getBoardStats(nextBoard);
        const w = level.weights;
        let score = w.height * stats.aggregateHeight + w.maxHeight * (emergencyMode ? stats.maxHeight * 1.35 : stats.maxHeight) + w.holes * stats.holes + w.bumpiness * stats.bumpiness + w.lines * (linesCleared * linesCleared * 0.55 + linesCleared * (emergencyMode ? 1.4 : 1)) + w.rowTrans * stats.rowTransitions + w.colTrans * stats.colTransitions + w.wells * stats.wells;
        if (topOut) score -= 1e4;
        if (!reachable) score -= 500;
        if (totalNoise > 0) {
          score += (Math.random() - 0.5) * 2 * totalNoise;
        }
        candidates.push({
          rotIndex,
          x,
          landingY,
          score,
          causesTopOut: topOut
        });
      }
    }
    if (candidates.length === 0) {
      return {
        rotIndex: 0,
        x: 3,
        landingY: -1,
        score: -99999,
        causesTopOut: true
      };
    }
    candidates.sort((a, b) => b.score - a.score);
    const nonTopOut = candidates.filter((c) => !c.causesTopOut);
    if (nonTopOut.length > 1 && Math.random() < effectiveMistakeChance) {
      const maxPick = Math.min(nonTopOut.length - 1, Math.max(2, level.mistakeSpread));
      const minPick = maxPick >= 5 ? 2 : 1;
      const pickIdx = minPick + Math.floor(Math.random() * (maxPick - minPick + 1));
      return nonTopOut[Math.min(pickIdx, nonTopOut.length - 1)];
    }
    return candidates[0];
  }

  // oldgame/tetris_reverse/src/audio.ts
  var SoundEngine = class {
    constructor() {
      __publicField(this, "ctx", null);
      __publicField(this, "masterGain", null);
      __publicField(this, "bgmGain", null);
      __publicField(this, "sfxGain", null);
      __publicField(this, "noiseBuffer", null);
      __publicField(this, "muted", false);
      __publicField(this, "bgmPlaying", false);
      __publicField(this, "paused", false);
      __publicField(this, "dangerLevel", 0);
      // 0..1
      __publicField(this, "schedulerId", null);
      __publicField(this, "nextNoteTime", 0);
      __publicField(this, "currentStep", 0);
      // Catchy A-minor / F-major / C-major / G-major neon-arcade synthwave progression (MIDI notes)
      __publicField(this, "bassRoots", [45, 45, 41, 41, 48, 48, 43, 43]);
      // A2, F2, C3, G2
      __publicField(this, "arpOffsets", [0, 7, 12, 15, 12, 7, 19, 15]);
      __publicField(this, "leadPattern", [
        69,
        -1,
        72,
        76,
        79,
        -1,
        76,
        72,
        69,
        -1,
        72,
        74,
        72,
        -1,
        67,
        -1,
        69,
        -1,
        72,
        76,
        81,
        -1,
        79,
        76,
        74,
        72,
        71,
        -1,
        67,
        -1,
        64,
        -1
      ]);
    }
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.02);
      }
    }
    setDangerLevel(level) {
      this.dangerLevel = Math.max(0, Math.min(1, level));
    }
    setPaused(paused) {
      this.paused = paused;
      if (this.bgmGain && this.ctx) {
        this.bgmGain.gain.setTargetAtTime(paused ? 0.08 : 0.34, this.ctx.currentTime, 0.08);
      }
    }
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 0.72;
        this.masterGain.connect(this.ctx.destination);
        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.value = 0.34;
        this.bgmGain.connect(this.masterGain);
        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.62;
        this.sfxGain.connect(this.masterGain);
        this.noiseBuffer = this.createNoiseBuffer(this.ctx);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      if (!this.bgmPlaying) {
        this.startBGM();
      }
    }
    createNoiseBuffer(ctx) {
      const length = ctx.sampleRate * 0.5;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }
    midiToFreq(midi) {
      return 440 * Math.pow(2, (midi - 69) / 12);
    }
    startBGM() {
      if (!this.ctx || this.bgmPlaying) return;
      this.bgmPlaying = true;
      this.nextNoteTime = this.ctx.currentTime + 0.05;
      this.currentStep = 0;
      this.schedulerId = window.setInterval(() => {
        if (!this.ctx || this.ctx.state !== "running") return;
        const bpm = 128 + this.dangerLevel * 14;
        const stepDuration = 60 / bpm / 4;
        while (this.nextNoteTime < this.ctx.currentTime + 0.14) {
          this.scheduleStep(this.currentStep, this.nextNoteTime, stepDuration);
          this.nextNoteTime += stepDuration;
          this.currentStep = (this.currentStep + 1) % 64;
        }
      }, 45);
    }
    scheduleStep(step, time, stepDur) {
      if (!this.ctx || !this.bgmGain || this.muted) return;
      const bar = Math.floor(step / 16);
      const stepInBar = step % 16;
      const chordIdx = Math.floor(step / 8) % this.bassRoots.length;
      const rootMidi = this.bassRoots[chordIdx];
      if (stepInBar % 4 === 0) {
        this.triggerKick(time);
      }
      if (stepInBar === 4 || stepInBar === 12) {
        this.triggerSnare(time);
      }
      if (stepInBar % 2 === 1 || this.dangerLevel > 0.55 && stepInBar % 2 === 0) {
        this.triggerHat(time, stepInBar % 4 === 2 ? 0.1 : 0.045);
      }
      if (step % 2 === 0) {
        const octaveBoost = step % 4 === 2 ? 12 : 0;
        this.triggerSynthNote(
          this.midiToFreq(rootMidi - 12 + octaveBoost),
          time,
          stepDur * 1.6,
          "sawtooth",
          0.16,
          620 + this.dangerLevel * 400
        );
      }
      const arpNote = rootMidi + 12 + this.arpOffsets[step % this.arpOffsets.length];
      this.triggerSynthNote(
        this.midiToFreq(arpNote),
        time,
        stepDur * 0.85,
        "triangle",
        0.08 + this.dangerLevel * 0.04,
        1900
      );
      if (!this.paused && (bar % 2 === 1 || this.dangerLevel > 0.4)) {
        const leadMidi = this.leadPattern[step % this.leadPattern.length];
        if (leadMidi > 0) {
          this.triggerSynthNote(
            this.midiToFreq(leadMidi),
            time,
            stepDur * 1.7,
            "square",
            0.055,
            2200
          );
        }
      }
    }
    triggerSynthNote(freq, time, dur, type, vol, cutoff) {
      if (!this.ctx || !this.bgmGain) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, time);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(cutoff, time);
      gain.gain.setValueAtTime(1e-4, time);
      gain.gain.exponentialRampToValueAtTime(vol, time + 0.01);
      gain.gain.exponentialRampToValueAtTime(1e-4, time + dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);
      osc.start(time);
      osc.stop(time + dur + 0.02);
    }
    triggerKick(time) {
      if (!this.ctx || !this.bgmGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(140, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);
      gain.gain.setValueAtTime(0.32, time);
      gain.gain.exponentialRampToValueAtTime(1e-3, time + 0.14);
      osc.connect(gain);
      gain.connect(this.bgmGain);
      osc.start(time);
      osc.stop(time + 0.15);
    }
    triggerSnare(time) {
      if (!this.ctx || !this.bgmGain || !this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1750, time);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.16, time);
      gain.gain.exponentialRampToValueAtTime(1e-3, time + 0.11);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);
      src.start(time);
      src.stop(time + 0.12);
    }
    triggerHat(time, vol) {
      if (!this.ctx || !this.bgmGain || !this.noiseBuffer) return;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(7200, time);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, time);
      gain.gain.exponentialRampToValueAtTime(1e-3, time + 0.04);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);
      src.start(time);
      src.stop(time + 0.05);
    }
    // ---- Sound Effects ----
    playCardSend(cursed = false) {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = cursed ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(cursed ? 280 : 440, now);
      osc.frequency.exponentialRampToValueAtTime(cursed ? 880 : 960, now + 0.12);
      gain.gain.setValueAtTime(0.26, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.16);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.17);
    }
    playHoardStore() {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      [520, 780].forEach((freq, idx) => {
        if (!this.ctx || !this.sfxGain) return;
        const t = now + idx * 0.04;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.16, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.11);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.12);
      });
    }
    playAiStep() {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(620, now);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.03);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.035);
    }
    playAiRotate() {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.045);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.05);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.055);
    }
    playHardDrop() {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.13);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.14);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.15);
    }
    playLineClear(count) {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = count >= 3 ? [523, 659, 784, 1046] : [523, 659, 784];
      notes.forEach((freq, idx) => {
        if (!this.ctx || !this.sfxGain) return;
        const t = now + idx * 0.045;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.18);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.19);
      });
    }
    playEventAlert() {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      [0, 0.13].forEach((offset, i) => {
        if (!this.ctx || !this.sfxGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(i === 0 ? 580 : 840, now + offset);
        gain.gain.setValueAtTime(0.14, now + offset);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + offset + 0.11);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now + offset);
        osc.stop(now + offset + 0.12);
      });
    }
    playGarbageSlam() {
      if (!this.ctx || !this.sfxGain || this.muted || !this.noiseBuffer) return;
      const now = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(520, now);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      src.start(now);
      src.stop(now + 0.24);
    }
    playIceFreeze() {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      [1320, 1760, 2093].forEach((freq, idx) => {
        if (!this.ctx || !this.sfxGain) return;
        const t = now + idx * 0.03;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.2);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.22);
      });
    }
    playVictory() {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((freq, idx) => {
        if (!this.ctx || !this.sfxGain) return;
        const t = now + idx * 0.08;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.24, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.35);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.36);
      });
    }
    playDefeat() {
      if (!this.ctx || !this.sfxGain || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [440, 392, 349, 261];
      notes.forEach((freq, idx) => {
        if (!this.ctx || !this.sfxGain) return;
        const t = now + idx * 0.12;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.15, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.26);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.28);
      });
    }
  };

  // oldgame/tetris_reverse/src/platform.ts
  var STORAGE_KEY = "reverse_tetris_save_v1";
  var LEADERBOARD_KEY = "reverse_tetris_leaderboard_v1";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_LEADERBOARD = [
    {
      id: "rival-neo",
      initials: "NEO",
      score: 26400,
      timeSeconds: 342.8,
      stage: 12,
      clearedStage: true,
      clearedAll: true,
      isPlayer: false,
      createdAt: 1700000001e3
    },
    {
      id: "rival-vex",
      initials: "VEX",
      score: 21800,
      timeSeconds: 318.5,
      stage: 11,
      clearedStage: true,
      clearedAll: false,
      isPlayer: false,
      createdAt: 1700000002e3
    },
    {
      id: "rival-kai",
      initials: "KAI",
      score: 16900,
      timeSeconds: 264.3,
      stage: 9,
      clearedStage: true,
      clearedAll: false,
      isPlayer: false,
      createdAt: 1700000003e3
    },
    {
      id: "rival-zyn",
      initials: "ZYN",
      score: 12450,
      timeSeconds: 205.8,
      stage: 7,
      clearedStage: true,
      clearedAll: false,
      isPlayer: false,
      createdAt: 1700000004e3
    },
    {
      id: "rival-rex",
      initials: "REX",
      score: 8600,
      timeSeconds: 148.4,
      stage: 5,
      clearedStage: true,
      clearedAll: false,
      isPlayer: false,
      createdAt: 1700000005e3
    },
    {
      id: "rival-arc",
      initials: "ARC",
      score: 5250,
      timeSeconds: 92.2,
      stage: 3,
      clearedStage: true,
      clearedAll: false,
      isPlayer: false,
      createdAt: 1700000006e3
    },
    {
      id: "rival-pix",
      initials: "PIX",
      score: 2600,
      timeSeconds: 48.5,
      stage: 1,
      clearedStage: true,
      clearedAll: false,
      isPlayer: false,
      createdAt: 1700000007e3
    }
  ];
  var DEFAULT_SAVE = {
    schemaVersion: 2,
    highScore: 0,
    bestTimeSeconds: null,
    unlockedLevel: 1,
    muted: false,
    lastInitials: "ACE",
    leaderboard: DEFAULT_LEADERBOARD.map((e) => ({ ...e }))
  };
  function sanitizeInitials(raw) {
    if (typeof raw !== "string") return "ACE";
    const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (cleaned.length === 0) return "ACE";
    return (cleaned + "AAA").slice(0, 3);
  }
  function sanitizeLeaderboardEntry(raw, idx) {
    if (!raw || typeof raw !== "object") return null;
    const obj = raw;
    const score = Number.isFinite(obj.score) && obj.score >= 0 ? Math.floor(obj.score) : 0;
    const timeSeconds = Number.isFinite(obj.timeSeconds) && obj.timeSeconds > 0 ? Math.round(obj.timeSeconds * 10) / 10 : 60;
    const stage = Number.isFinite(obj.stage) && obj.stage >= 1 ? Math.min(LEVELS.length, Math.max(1, Math.floor(obj.stage))) : 1;
    return {
      id: typeof obj.id === "string" && obj.id ? obj.id : `entry-${idx}-${Date.now()}`,
      initials: sanitizeInitials(obj.initials),
      score,
      timeSeconds,
      stage,
      clearedStage: obj.clearedStage ?? Boolean(obj.clearedAll || !obj.isPlayer),
      clearedAll: Boolean(obj.clearedAll),
      isPlayer: Boolean(obj.isPlayer),
      createdAt: Number.isFinite(obj.createdAt) ? obj.createdAt : Date.now()
    };
  }
  function sortLeaderboard(entries, mode = "score") {
    const copy = entries.map((e) => ({ ...e }));
    if (mode === "time") {
      return copy.sort((a, b) => {
        if (a.clearedAll !== b.clearedAll) return a.clearedAll ? -1 : 1;
        const aCleared = Boolean(a.clearedStage ?? true);
        const bCleared = Boolean(b.clearedStage ?? true);
        if (aCleared !== bCleared) return aCleared ? -1 : 1;
        if (a.stage !== b.stage) return b.stage - a.stage;
        if (a.timeSeconds !== b.timeSeconds) return a.timeSeconds - b.timeSeconds;
        return b.score - a.score;
      });
    }
    return copy.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.timeSeconds - b.timeSeconds;
    });
  }
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return {
        ...DEFAULT_SAVE,
        leaderboard: DEFAULT_LEADERBOARD.map((e) => ({ ...e }))
      };
    }
    const obj = raw;
    let leaderboard = [];
    if (Array.isArray(obj.leaderboard) && obj.leaderboard.length > 0) {
      leaderboard = obj.leaderboard.map((item, idx) => sanitizeLeaderboardEntry(item, idx)).filter((item) => item !== null);
    }
    if (leaderboard.length === 0) {
      leaderboard = DEFAULT_LEADERBOARD.map((e) => ({ ...e }));
    }
    return {
      schemaVersion: 2,
      highScore: Number.isFinite(obj.highScore) && obj.highScore >= 0 ? obj.highScore : 0,
      bestTimeSeconds: Number.isFinite(obj.bestTimeSeconds) && obj.bestTimeSeconds > 0 ? Math.round(obj.bestTimeSeconds * 10) / 10 : null,
      unlockedLevel: Number.isFinite(obj.unlockedLevel) && obj.unlockedLevel >= 1 ? Math.min(LEVELS.length, Math.max(1, Math.floor(obj.unlockedLevel))) : 1,
      muted: Boolean(obj.muted),
      lastInitials: sanitizeInitials(obj.lastInitials),
      leaderboard: sortLeaderboard(leaderboard, "score").slice(0, 12)
    };
  }
  function formatArcadeTime(seconds) {
    const clamped = Math.max(0, seconds);
    const mins = Math.floor(clamped / 60);
    const secs = Math.floor(clamped % 60);
    const tenths = Math.floor((clamped * 10 + 1e-4) % 10);
    const mm = String(mins).padStart(2, "0");
    const ss = String(secs).padStart(2, "0");
    return `${mm}:${ss}.${tenths}`;
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    let loadedRaw = null;
    if (storage) {
      try {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 500));
        loadedRaw = await Promise.race([storage.get(STORAGE_KEY, null), timeout]);
      } catch {
        loadedRaw = null;
      }
    }
    if (!loadedRaw) {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) loadedRaw = JSON.parse(raw);
      } catch {
      }
    }
    let saved = sanitizeSave(loadedRaw);
    try {
      const lbRaw = window.localStorage.getItem(LEADERBOARD_KEY);
      if (lbRaw) {
        const parsedLb = JSON.parse(lbRaw);
        if (Array.isArray(parsedLb) && parsedLb.length > 0 && !loadedRaw) {
          saved = sanitizeSave({ ...saved, leaderboard: parsedLb });
        }
      }
    } catch {
    }
    if (!loadedRaw && memoryStore.has(STORAGE_KEY)) {
      return sanitizeSave(memoryStore.get(STORAGE_KEY));
    }
    return saved;
  }
  async function persistSaveData(data) {
    const clean = sanitizeSave(data);
    memoryStore.set(STORAGE_KEY, clean);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
      window.localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(clean.leaderboard));
    } catch {
    }
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set(STORAGE_KEY, clean);
      } catch {
      }
    }
  }
  function registerAutoSave(getter) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({
          [STORAGE_KEY]: sanitizeSave(getter())
        }),
        { intervalMs: 1e4 }
      );
    }
    return () => {
    };
  }
  var prevButtons = [];
  function pollGamepadAction() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : null;
    if (!pads) return {};
    for (let i = 0; i < pads.length; i++) {
      const pad = pads[i];
      if (!pad || !pad.connected) continue;
      const pressed = pad.buttons.map((b) => b.pressed);
      const justPressed = (idx) => Boolean(pressed[idx] && !prevButtons[idx]);
      const action = {};
      if (justPressed(2)) action.cardIndex = 0;
      else if (justPressed(3)) action.cardIndex = 1;
      else if (justPressed(1)) action.cardIndex = 2;
      else if (justPressed(14)) action.cardIndex = 0;
      else if (justPressed(12)) action.cardIndex = 1;
      else if (justPressed(15)) action.cardIndex = 2;
      if (justPressed(0)) action.confirm = true;
      if (justPressed(5) || justPressed(4)) action.forge = true;
      if (justPressed(9)) action.mute = true;
      prevButtons = pressed;
      return action;
    }
    return {};
  }

  // oldgame/tetris_reverse/src/renderer.ts
  function resizeBoardCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(160, Math.round(rect.width * dpr));
    const h = Math.max(320, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    return { width: w, height: h, cellSize: w / COLS };
  }
  function drawNeonBlock(ctx, px, py, size, color, hp = 1, frozenTurns = 0, alpha = 1) {
    const pad = Math.max(1.5, size * 0.065);
    const x = px + pad;
    const y = py + pad;
    const s = size - pad * 2;
    const r = Math.max(3, s * 0.16);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = color;
    ctx.shadowBlur = size * 0.35;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, s, s, r);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(7, 10, 22, 0.34)";
    ctx.beginPath();
    ctx.roundRect(x + s * 0.14, y + s * 0.14, s * 0.72, s * 0.72, Math.max(2, r * 0.6));
    ctx.fill();
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.roundRect(x + s * 0.1, y + s * 0.08, s * 0.55, s * 0.16, 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
    ctx.lineWidth = Math.max(1, size * 0.045);
    ctx.beginPath();
    ctx.roundRect(x, y, s, s, r);
    ctx.stroke();
    if (hp > 1) {
      ctx.strokeStyle = "#f8fafc";
      ctx.lineWidth = Math.max(1.5, size * 0.07);
      ctx.beginPath();
      ctx.moveTo(x + s * 0.2, y + s * 0.2);
      ctx.lineTo(x + s * 0.8, y + s * 0.8);
      ctx.moveTo(x + s * 0.8, y + s * 0.2);
      ctx.lineTo(x + s * 0.2, y + s * 0.8);
      ctx.stroke();
    }
    if (frozenTurns > 0) {
      ctx.fillStyle = "rgba(186, 230, 253, 0.42)";
      ctx.beginPath();
      ctx.roundRect(x, y, s, s, r);
      ctx.fill();
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = Math.max(1.5, size * 0.07);
      ctx.stroke();
      ctx.fillStyle = "#082f49";
      ctx.font = `700 ${Math.max(10, Math.round(size * 0.42))}px "SpaceMono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(frozenTurns), x + s / 2, y + s / 2 + 1);
    }
    ctx.restore();
  }
  function renderBoard(canvas, state) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { width, height, cellSize } = resizeBoardCanvas(canvas);
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    if (state.shakeMag > 0.2) {
      const dx = (Math.random() - 0.5) * state.shakeMag;
      const dy = (Math.random() - 0.5) * state.shakeMag;
      ctx.translate(dx, dy);
    }
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, "#0a0e1d");
    bg.addColorStop(1, "#050710");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
    const dangerPulse = 0.06 + Math.sin(state.time * 4.5) * 0.03;
    ctx.fillStyle = `rgba(255, 42, 109, ${dangerPulse})`;
    ctx.fillRect(0, 0, width, cellSize * 4);
    ctx.fillStyle = `rgba(255, 42, 109, ${0.14 + Math.sin(state.time * 6) * 0.05})`;
    ctx.fillRect(0, 0, width, cellSize);
    ctx.strokeStyle = "rgba(0, 240, 255, 0.085)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let c = 1; c < COLS; c++) {
      const x = Math.round(c * cellSize) + 0.5;
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let r = 1; r < ROWS; r++) {
      const y = Math.round(r * cellSize) + 0.5;
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
    const dangerLineY = Math.round(cellSize) + 0.5;
    ctx.save();
    ctx.strokeStyle = "rgba(255, 42, 109, 0.9)";
    ctx.shadowColor = "#ff2a6d";
    ctx.shadowBlur = 8;
    ctx.lineWidth = Math.max(2, cellSize * 0.08);
    ctx.setLineDash([cellSize * 0.38, cellSize * 0.22]);
    ctx.beginPath();
    ctx.moveTo(0, dangerLineY);
    ctx.lineTo(width, dangerLineY);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255, 168, 195, 0.9)";
    ctx.font = `700 ${Math.max(9, Math.round(cellSize * 0.36))}px "ChakraPetch", "PingFang SC", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("\u25B2 \u7206\u4ED3\u8B66\u6212\u7EBF \xB7 \u9876\u51FA\u5373\u8D62 \u25B2", width * 0.5, cellSize * 0.5);
    ctx.restore();
    if (state.isTitleDemo) {
      for (const db of state.demoBlocks) {
        for (const c of db.cells) {
          drawNeonBlock(
            ctx,
            (db.x + c.x) * cellSize,
            (db.y + c.y) * cellSize,
            cellSize,
            db.color,
            1,
            0,
            0.35
          );
        }
      }
    }
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = state.board[r][c];
        if (cell.filled) {
          drawNeonBlock(
            ctx,
            c * cellSize,
            r * cellSize,
            cellSize,
            cell.color,
            cell.hp,
            cell.frozenTurns,
            1
          );
        }
      }
    }
    if (state.activePiece) {
      const p = state.activePiece;
      const targetCells = p.rotations[p.targetRot];
      if (p.targetY >= -3) {
        ctx.save();
        ctx.strokeStyle = p.template.color;
        ctx.globalAlpha = 0.38;
        ctx.lineWidth = Math.max(1.5, cellSize * 0.06);
        ctx.setLineDash([4, 3]);
        for (const c of targetCells) {
          const gx = (p.targetX + c.x) * cellSize + 3;
          const gy = (p.targetY + c.y) * cellSize + 3;
          if (p.targetY + c.y >= 0) {
            ctx.strokeRect(gx, gy, cellSize - 6, cellSize - 6);
          }
        }
        ctx.restore();
      }
      const curCells = p.rotations[p.rotIndex];
      for (const t of p.trail) {
        for (const c of curCells) {
          drawNeonBlock(
            ctx,
            (t.x + c.x) * cellSize,
            (t.y + c.y) * cellSize,
            cellSize,
            p.template.color,
            1,
            0,
            t.alpha * 0.25
          );
        }
      }
      for (const c of curCells) {
        drawNeonBlock(
          ctx,
          (p.x + c.x) * cellSize,
          (p.y + c.y) * cellSize,
          cellSize,
          p.template.color,
          p.template.trait === "armored" ? 2 : 1,
          0,
          1
        );
      }
    }
    if (state.activeEvent?.type === "fog_glitch") {
      const fogTop = 7 * cellSize;
      const fogH = 7 * cellSize;
      const grad = ctx.createLinearGradient(0, fogTop, 0, fogTop + fogH);
      grad.addColorStop(0, "rgba(15, 23, 42, 0)");
      grad.addColorStop(0.25, "rgba(139, 92, 246, 0.72)");
      grad.addColorStop(0.5, "rgba(15, 23, 42, 0.92)");
      grad.addColorStop(0.75, "rgba(236, 72, 153, 0.7)");
      grad.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, fogTop, width, fogH);
      ctx.fillStyle = "rgba(0, 240, 255, 0.16)";
      for (let i = 0; i < 4; i++) {
        const sy = fogTop + (state.time * 90 + i * 55) % fogH;
        ctx.fillRect(0, sy, width, 3);
      }
    }
    for (const sw of state.shockwaves) {
      const alpha = Math.max(0, sw.life / sw.maxLife);
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = alpha * 0.75;
      ctx.lineWidth = Math.max(2, cellSize * 0.1);
      ctx.beginPath();
      ctx.arc(sw.x * cellSize, sw.y * cellSize, sw.radius * cellSize, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (const pt of state.particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.shadowColor = pt.color;
      ctx.shadowBlur = 8;
      ctx.fillRect(
        pt.x * cellSize - pt.size * 0.5,
        pt.y * cellSize - pt.size * 0.5,
        pt.size,
        pt.size
      );
      ctx.restore();
    }
    for (const pop of state.popups) {
      const alpha = Math.max(0, Math.min(1, pop.life / pop.maxLife * 1.4));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `700 ${Math.max(14, Math.round(cellSize * 0.62))}px "ChakraPetch", "PingFang SC", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(5, 7, 15, 0.9)";
      ctx.strokeText(pop.text, pop.x * cellSize, pop.y * cellSize);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x * cellSize, pop.y * cellSize);
      ctx.restore();
    }
    ctx.restore();
  }
  function renderCardPreview(canvas, cells, color, trait) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssSize = canvas.clientWidth || 72;
    const pxSize = Math.round(cssSize * dpr);
    if (canvas.width !== pxSize || canvas.height !== pxSize) {
      canvas.width = pxSize;
      canvas.height = pxSize;
    }
    ctx.clearRect(0, 0, pxSize, pxSize);
    const bounds = getShapeBounds(cells);
    const gridDim = Math.max(4, bounds.width, bounds.height);
    const cell = pxSize * 0.84 / gridDim;
    const ox = (pxSize - bounds.width * cell) * 0.5;
    const oy = (pxSize - bounds.height * cell) * 0.5;
    for (const c of cells) {
      drawNeonBlock(
        ctx,
        ox + c.x * cell,
        oy + c.y * cell,
        cell,
        color,
        trait === "armored" ? 2 : 1,
        trait === "frost" ? 3 : 0,
        1
      );
    }
  }

  // oldgame/tetris_reverse/src/main.ts
  var EVENTS_CATALOG = [
    { type: "gravity_surge", name: "\u91CD\u529B\u52A0\u901F", description: "\u4E0B\u843D\u901F\u5EA6\u7FFB\u500D\uFF0CAI\u6781\u6613\u649E\u67F1\u5931\u8BEF\uFF01", turns: 3 },
    { type: "rising_garbage", name: "\u5E95\u90E8\u5783\u573E\u884C", description: "\u5E95\u90E8\u5F3A\u884C\u9876\u8D77\u4E00\u5C42\u6B8B\u7834\u5E9F\u6599\uFF01", turns: 1 },
    { type: "frost_lock", name: "\u51B0\u5C01\u683C\u5B50", description: "\u968F\u673A\u51BB\u7ED3AI\u683C\u5B503\u56DE\u5408\uFF0C\u963B\u6B62\u6D88\u884C\uFF01", turns: 3 },
    { type: "mutation_round", name: "\u5947\u5F62\u602A\u72B6", description: "\u4E0B\u4E24\u56DE\u5408\u5FC5\u5B9A\u6D8C\u73B05\u683C\u4E0E\u8BC5\u5492\u5F02\u5F62\uFF01", turns: 2 },
    { type: "fog_glitch", name: "\u8FF7\u96FE\u5E72\u6270", description: "\u9713\u8679\u4E71\u7801\u906E\u853D\u4E2D\u533A\uFF0CAI\u5224\u65AD\u4EA7\u751F\u504F\u5DEE\uFF01", turns: 2 },
    { type: "magnetic_drift", name: "\u78C1\u529B\u504F\u79FB", description: "\u65B9\u5757\u534A\u7A7A\u53D7\u78C1\u529B\u7275\u5F15\u504F\u79FB1\u683C\uFF01", turns: 2 }
  ];
  var ARCADE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  var HOARD_HOTKEYS = ["Q", "W", "E"];
  var ReverseBlockGame = class {
    constructor() {
      __publicField(this, "canvas", document.getElementById("game-canvas"));
      __publicField(this, "boardFrame", document.getElementById("board-frame"));
      __publicField(this, "aiThoughtPill", document.getElementById("ai-thought-pill"));
      __publicField(this, "eventBanner", document.getElementById("event-banner"));
      __publicField(this, "eventBannerText", document.getElementById("event-banner-text"));
      // HUD elements
      __publicField(this, "hudLevel", document.getElementById("hud-level"));
      __publicField(this, "hudLevelName", document.getElementById("hud-level-name"));
      __publicField(this, "hudAiTier", document.getElementById("hud-ai-tier"));
      __publicField(this, "hudTurns", document.getElementById("hud-turns"));
      __publicField(this, "hudHeightBar", document.getElementById("hud-height-bar"));
      __publicField(this, "hudHeightPct", document.getElementById("hud-height-pct"));
      __publicField(this, "hudHoles", document.getElementById("hud-holes"));
      __publicField(this, "hudScore", document.getElementById("hud-score"));
      __publicField(this, "hudTimer", document.getElementById("hud-timer"));
      __publicField(this, "hudHighScore", document.getElementById("hud-highscore"));
      __publicField(this, "hudLinesCleared", document.getElementById("hud-lines-cleared"));
      __publicField(this, "activeEventPill", document.getElementById("active-event-pill"));
      __publicField(this, "activeEventLabel", document.getElementById("active-event-label"));
      __publicField(this, "cardHandEl", document.getElementById("card-hand"));
      __publicField(this, "hoardCountEl", document.getElementById("hoard-count"));
      __publicField(this, "hoardSlotsEl", document.getElementById("hoard-slots"));
      __publicField(this, "turnHintEl", document.getElementById("turn-hint"));
      __publicField(this, "energyPctEl", document.getElementById("energy-pct"));
      __publicField(this, "energyFillEl", document.getElementById("energy-fill"));
      __publicField(this, "btnForge", document.getElementById("btn-forge"));
      __publicField(this, "btnFullscreen", document.getElementById("btn-fullscreen"));
      __publicField(this, "btnMute", document.getElementById("btn-mute"));
      __publicField(this, "btnPause", document.getElementById("btn-pause"));
      // Title & Info Overlays
      __publicField(this, "overlayTitle", document.getElementById("overlay-title"));
      __publicField(this, "titleLevelList", document.getElementById("title-level-list"));
      __publicField(this, "btnStart", document.getElementById("btn-start"));
      __publicField(this, "btnOpenRules", document.getElementById("btn-open-rules"));
      __publicField(this, "btnOpenLeaderboard", document.getElementById("btn-open-leaderboard"));
      __publicField(this, "overlayRules", document.getElementById("overlay-rules"));
      __publicField(this, "btnRulesClose", document.getElementById("btn-rules-close"));
      __publicField(this, "overlayLeaderboard", document.getElementById("overlay-leaderboard"));
      __publicField(this, "lbPersonalScore", document.getElementById("lb-personal-score"));
      __publicField(this, "lbPersonalTime", document.getElementById("lb-personal-time"));
      __publicField(this, "tabLbScore", document.getElementById("tab-lb-score"));
      __publicField(this, "tabLbTime", document.getElementById("tab-lb-time"));
      __publicField(this, "leaderboardList", document.getElementById("leaderboard-list"));
      __publicField(this, "btnLbClose", document.getElementById("btn-lb-close"));
      __publicField(this, "overlayForge", document.getElementById("overlay-forge"));
      __publicField(this, "forgeGridEl", document.getElementById("forge-grid"));
      __publicField(this, "forgeCountEl", document.getElementById("forge-count"));
      __publicField(this, "forgeValidMsgEl", document.getElementById("forge-valid-msg"));
      __publicField(this, "btnForgeClear", document.getElementById("btn-forge-clear"));
      __publicField(this, "btnForgeCancel", document.getElementById("btn-forge-cancel"));
      __publicField(this, "btnForgeHoard", document.getElementById("btn-forge-hoard"));
      __publicField(this, "btnForgeSend", document.getElementById("btn-forge-send"));
      __publicField(this, "overlayPause", document.getElementById("overlay-pause"));
      __publicField(this, "pauseStageDesc", document.getElementById("pause-stage-desc"));
      __publicField(this, "btnResume", document.getElementById("btn-resume"));
      __publicField(this, "btnPauseRules", document.getElementById("btn-pause-rules"));
      __publicField(this, "btnRestartStage", document.getElementById("btn-restart-stage"));
      __publicField(this, "btnBackTitle", document.getElementById("btn-back-title"));
      __publicField(this, "overlayResult", document.getElementById("overlay-result"));
      __publicField(this, "resultPanel", document.getElementById("result-panel"));
      __publicField(this, "resultBadge", document.getElementById("result-badge"));
      __publicField(this, "resultTitle", document.getElementById("result-title"));
      __publicField(this, "resultSubtitle", document.getElementById("result-subtitle"));
      __publicField(this, "resultStats", document.getElementById("result-stats"));
      __publicField(this, "resultRecordBox", document.getElementById("result-record-box"));
      __publicField(this, "recordEntryBadge", document.getElementById("record-entry-badge"));
      __publicField(this, "initialInputs", [
        document.getElementById("initial-input-0"),
        document.getElementById("initial-input-1"),
        document.getElementById("initial-input-2")
      ]);
      __publicField(this, "btnSubmitRecord", document.getElementById("btn-submit-record"));
      __publicField(this, "resultRecordStatus", document.getElementById("result-record-status"));
      __publicField(this, "btnResultNext", document.getElementById("btn-result-next"));
      __publicField(this, "btnResultRetry", document.getElementById("btn-result-retry"));
      __publicField(this, "btnResultLb", document.getElementById("btn-result-lb"));
      __publicField(this, "btnResultMenu", document.getElementById("btn-result-menu"));
      __publicField(this, "audio", new SoundEngine());
      __publicField(this, "save", {
        schemaVersion: 2,
        highScore: 0,
        bestTimeSeconds: null,
        unlockedLevel: 1,
        muted: false,
        lastInitials: "ACE",
        leaderboard: DEFAULT_LEADERBOARD.map((e) => ({ ...e }))
      });
      // Core game state
      __publicField(this, "screen", "title");
      __publicField(this, "outcome", "none");
      __publicField(this, "paused", false);
      __publicField(this, "forgeOpen", false);
      __publicField(this, "rulesOpen", false);
      __publicField(this, "leaderboardOpen", false);
      __publicField(this, "lbMode", "score");
      __publicField(this, "lastSubmittedId", null);
      __publicField(this, "recordSubmittedThisScreen", false);
      __publicField(this, "selectedLevelIndex", 0);
      __publicField(this, "board", createEmptyBoard());
      __publicField(this, "activePiece", null);
      __publicField(this, "cards", []);
      __publicField(this, "maxHoardSlots", 3);
      __publicField(this, "hoardSlots", [null, null, null]);
      __publicField(this, "launchedFromHoard", false);
      __publicField(this, "cooldowns", /* @__PURE__ */ new Map());
      __publicField(this, "score", 0);
      __publicField(this, "stageElapsedSeconds", 0);
      __publicField(this, "runElapsedSeconds", 0);
      __publicField(this, "turnsUsed", 0);
      __publicField(this, "turnsLeft", 20);
      __publicField(this, "linesCleared", 0);
      __publicField(this, "energy", 0);
      // 0..100
      __publicField(this, "nextEventIn", 4);
      __publicField(this, "activeEvent", null);
      __publicField(this, "eventBannerTimer", 0);
      // VFX
      __publicField(this, "particles", []);
      __publicField(this, "shockwaves", []);
      __publicField(this, "popups", []);
      __publicField(this, "shakeMag", 0);
      __publicField(this, "time", 0);
      __publicField(this, "demoBlocks", []);
      // Forge grid state
      __publicField(this, "forgeCells", /* @__PURE__ */ new Set());
      __publicField(this, "forgeDragging", false);
      __publicField(this, "forgePaintMode", true);
      __publicField(this, "lastTimestamp", 0);
      __publicField(this, "rafId", 0);
      this.initDemoBlocks();
      this.initForgeGrid();
      this.bindEvents();
      this.registerWindowHandle();
      this.hydrateSave();
      this.renderTitleLevels();
      this.syncHUD();
      this.startLoop();
    }
    get currentLevel() {
      return LEVELS[this.selectedLevelIndex] || LEVELS[0];
    }
    async hydrateSave() {
      this.save = await loadSaveData();
      this.audio.setMuted(this.save.muted);
      this.btnMute.textContent = this.save.muted ? "\u{1F507}" : "\u{1F50A}";
      this.applyInitialsToInputs(this.save.lastInitials);
      this.renderTitleLevels();
      this.syncHUD();
      registerAutoSave(() => this.save);
    }
    saveNow() {
      persistSaveData(this.save);
    }
    initDemoBlocks() {
      const pool = [...STANDARD_BLOCKS, ...TRICKY_BLOCKS];
      this.demoBlocks = Array.from({ length: 5 }, (_, i) => {
        const tpl = pool[i * 3 % pool.length];
        return {
          x: (i * 2 + 1) % 7,
          y: -i * 4 - 2,
          color: tpl.color,
          cells: tpl.cells,
          speed: 1.8 + i % 3 * 0.6
        };
      });
    }
    initForgeGrid() {
      this.forgeGridEl.innerHTML = "";
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const cell = document.createElement("button");
          cell.type = "button";
          cell.className = "forge-cell";
          cell.dataset.coord = `${c},${r}`;
          cell.addEventListener("pointerdown", (e) => {
            e.preventDefault();
            this.audio.unlock();
            this.forgeDragging = true;
            const k = `${c},${r}`;
            this.forgePaintMode = !this.forgeCells.has(k);
            this.setForgeCell(c, r, this.forgePaintMode);
          });
          cell.addEventListener("pointerenter", () => {
            if (this.forgeDragging) {
              this.setForgeCell(c, r, this.forgePaintMode);
            }
          });
          this.forgeGridEl.appendChild(cell);
        }
      }
      window.addEventListener("pointerup", () => {
        this.forgeDragging = false;
      });
    }
    setForgeCell(x, y, active) {
      const k = `${x},${y}`;
      if (active) {
        if (this.forgeCells.size >= 6) return;
        this.forgeCells.add(k);
      } else {
        this.forgeCells.delete(k);
      }
      this.updateForgeUI();
    }
    hasFreeHoardSlot() {
      return this.hoardSlots.some((slot) => slot === null);
    }
    getHoardCount() {
      return this.hoardSlots.filter((slot) => slot !== null).length;
    }
    updateForgeUI() {
      const buttons = this.forgeGridEl.querySelectorAll(".forge-cell");
      buttons.forEach((btn) => {
        const k = btn.dataset.coord || "";
        btn.classList.toggle("active", this.forgeCells.has(k));
      });
      const coords = Array.from(this.forgeCells).map((k) => {
        const [x, y] = k.split(",").map(Number);
        return { x, y };
      });
      this.forgeCountEl.textContent = String(coords.length);
      const connected = isShapeConnected(coords);
      const valid = coords.length >= 4 && coords.length <= 6 && connected;
      if (coords.length < 4) {
        this.forgeValidMsgEl.textContent = `\u8FD8\u9700 ${4 - coords.length} \u683C`;
        this.forgeValidMsgEl.className = "forge-msg";
      } else if (!connected) {
        this.forgeValidMsgEl.textContent = "\u683C\u5B50\u5FC5\u987B\u5F7C\u6B64\u76F8\u8FDE\uFF01";
        this.forgeValidMsgEl.className = "forge-msg";
      } else {
        this.forgeValidMsgEl.textContent = "\u5F02\u5F62\u7ED3\u6784\u5DF2\u5C31\u7EEA\uFF01";
        this.forgeValidMsgEl.className = "forge-msg ok";
      }
      this.btnForgeSend.disabled = !valid;
      const canHoard = valid && this.hasFreeHoardSlot();
      this.btnForgeHoard.disabled = !canHoard;
      this.btnForgeHoard.textContent = this.hasFreeHoardSlot() ? "\u5B58\u5165\u56E4\u79EF\u69FD" : "\u56E4\u79EF\u69FD\u5DF2\u6EE1";
    }
    applyInitialsToInputs(initials) {
      const clean = sanitizeInitials(initials);
      for (let i = 0; i < 3; i++) {
        if (this.initialInputs[i]) {
          this.initialInputs[i].value = clean[i] || "A";
        }
      }
    }
    getInitialsFromInputs() {
      const raw = this.initialInputs.map((inp) => inp.value || "A").join("");
      return sanitizeInitials(raw);
    }
    cycleSlotChar(slotIndex, delta) {
      const input = this.initialInputs[slotIndex];
      if (!input) return;
      const cur = (input.value || "A").toUpperCase();
      const curIdx = ARCADE_CHARS.indexOf(cur);
      const baseIdx = curIdx >= 0 ? curIdx : 0;
      const nextIdx = (baseIdx + delta + ARCADE_CHARS.length) % ARCADE_CHARS.length;
      input.value = ARCADE_CHARS[nextIdx];
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlock();
        this.startLevel(this.selectedLevelIndex, true);
      });
      this.btnOpenRules.addEventListener("click", () => {
        this.audio.unlock();
        this.openRulesModal();
      });
      this.btnPauseRules.addEventListener("click", () => {
        this.audio.unlock();
        this.openRulesModal();
      });
      this.btnRulesClose.addEventListener("click", () => {
        this.closeRulesModal();
      });
      this.btnOpenLeaderboard.addEventListener("click", () => {
        this.audio.unlock();
        this.openLeaderboardModal();
      });
      this.btnResultLb.addEventListener("click", () => {
        this.audio.unlock();
        this.openLeaderboardModal();
      });
      this.btnLbClose.addEventListener("click", () => {
        this.closeLeaderboardModal();
      });
      this.tabLbScore.addEventListener("click", () => {
        this.lbMode = "score";
        this.renderLeaderboard();
      });
      this.tabLbTime.addEventListener("click", () => {
        this.lbMode = "time";
        this.renderLeaderboard();
      });
      this.btnFullscreen.addEventListener("click", () => {
        this.audio.unlock();
        void this.toggleFullscreen();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlock();
        this.toggleMute();
      });
      this.btnPause.addEventListener("click", () => {
        this.audio.unlock();
        if (this.screen === "playing") {
          if (this.paused) this.resume();
          else this.pause();
        }
      });
      this.btnResume.addEventListener("click", () => this.resume());
      this.btnRestartStage.addEventListener("click", () => {
        this.overlayPause.classList.add("hidden");
        this.startLevel(this.selectedLevelIndex, true);
      });
      this.btnBackTitle.addEventListener("click", () => this.returnToTitle());
      this.btnResultNext.addEventListener("click", () => {
        const nextIdx = Math.min(LEVELS.length - 1, this.selectedLevelIndex + 1);
        this.startLevel(nextIdx, false);
      });
      this.btnResultRetry.addEventListener("click", () => this.startLevel(this.selectedLevelIndex, true));
      this.btnResultMenu.addEventListener("click", () => this.returnToTitle());
      document.querySelectorAll(".slot-up").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (this.recordSubmittedThisScreen) return;
          const slot = Number(btn.dataset.slot || 0);
          this.cycleSlotChar(slot, 1);
        });
      });
      document.querySelectorAll(".slot-down").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (this.recordSubmittedThisScreen) return;
          const slot = Number(btn.dataset.slot || 0);
          this.cycleSlotChar(slot, -1);
        });
      });
      this.initialInputs.forEach((input, idx) => {
        input.addEventListener("input", () => {
          const cleaned = input.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
          input.value = cleaned.slice(-1);
          if (cleaned.length > 0 && idx < 2) {
            this.initialInputs[idx + 1].focus();
            this.initialInputs[idx + 1].select();
          }
        });
        input.addEventListener("keydown", (e) => {
          if (e.key === "ArrowUp") {
            e.preventDefault();
            this.cycleSlotChar(idx, 1);
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            this.cycleSlotChar(idx, -1);
          } else if (e.key === "Enter") {
            e.preventDefault();
            this.submitCurrentRecord();
          } else if (e.key === "Backspace" && !input.value && idx > 0) {
            this.initialInputs[idx - 1].focus();
          }
        });
      });
      this.btnSubmitRecord.addEventListener("click", () => {
        this.audio.unlock();
        this.submitCurrentRecord();
      });
      this.btnForge.addEventListener("click", () => {
        this.audio.unlock();
        this.openForgeModal();
      });
      this.btnForgeClear.addEventListener("click", () => {
        this.forgeCells.clear();
        this.updateForgeUI();
      });
      this.btnForgeCancel.addEventListener("click", () => {
        this.closeForgeModal();
      });
      this.btnForgeHoard.addEventListener("click", () => {
        this.hoardCustomForgedBlock();
      });
      this.btnForgeSend.addEventListener("click", () => {
        this.sendCustomForgedBlock();
      });
      window.addEventListener("keydown", (e) => {
        this.audio.unlock();
        if (document.activeElement?.tagName === "INPUT") {
          return;
        }
        if (e.key === "Escape") {
          if (this.leaderboardOpen) {
            this.closeLeaderboardModal();
            return;
          }
          if (this.rulesOpen) {
            this.closeRulesModal();
            return;
          }
        }
        if (this.rulesOpen || this.leaderboardOpen) {
          return;
        }
        if (e.key === "f" || e.key === "F") {
          void this.toggleFullscreen();
          return;
        }
        if (e.key === "m" || e.key === "M") {
          this.toggleMute();
          return;
        }
        if (this.screen === "title" && (e.key === "Enter" || e.code === "Space")) {
          e.preventDefault();
          this.startLevel(this.selectedLevelIndex, true);
          return;
        }
        if (e.key === "Escape" || e.key === "p" || e.key === "P") {
          if (this.forgeOpen) {
            this.closeForgeModal();
          } else if (this.screen === "playing") {
            if (this.paused) this.resume();
            else this.pause();
          }
          return;
        }
        if (this.screen !== "playing" || this.paused || this.forgeOpen) return;
        if (e.key === "1") this.selectCard(0);
        else if (e.key === "2") this.selectCard(1);
        else if (e.key === "3") this.selectCard(2);
        else if (e.key === "q" || e.key === "Q") this.useHoard(0);
        else if (e.key === "w" || e.key === "W") this.useHoard(1);
        else if (e.key === "e" || e.key === "E") this.useHoard(2);
        else if (e.code === "Space" && this.energy >= 100 && !this.activePiece) {
          e.preventDefault();
          this.openForgeModal();
        }
      });
      const handleViewportResize = () => {
        this.renderCardHand();
        this.renderHoardSlots();
      };
      window.addEventListener("resize", handleViewportResize);
      window.visualViewport?.addEventListener("resize", handleViewportResize);
      document.addEventListener("fullscreenchange", () => this.syncFullscreenBtn());
      document.addEventListener("webkitfullscreenchange", () => this.syncFullscreenBtn());
    }
    isFullscreenActive() {
      const doc = document;
      return Boolean(document.fullscreenElement || doc.webkitFullscreenElement || document.body.classList.contains("pseudo-fullscreen"));
    }
    syncFullscreenBtn() {
      const active = this.isFullscreenActive();
      this.btnFullscreen.classList.toggle("active", active);
      this.btnFullscreen.textContent = active ? "\u2715" : "\u26F6";
      this.btnFullscreen.title = active ? "\u9000\u51FA\u5168\u5C4F (F)" : "\u5168\u5C4F\u5207\u6362 (F)";
    }
    async toggleFullscreen() {
      const doc = document;
      const root = document.documentElement;
      try {
        if (document.fullscreenElement || doc.webkitFullscreenElement) {
          if (document.exitFullscreen) await document.exitFullscreen();
          else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
          document.body.classList.remove("pseudo-fullscreen");
        } else if (root.requestFullscreen) {
          await root.requestFullscreen();
        } else if (root.webkitRequestFullscreen) {
          await root.webkitRequestFullscreen();
        } else {
          document.body.classList.toggle("pseudo-fullscreen");
        }
      } catch {
        document.body.classList.toggle("pseudo-fullscreen");
      }
      this.syncFullscreenBtn();
    }
    toggleMute() {
      const next = !this.audio.isMuted();
      this.audio.setMuted(next);
      this.save.muted = next;
      this.btnMute.textContent = next ? "\u{1F507}" : "\u{1F50A}";
      this.saveNow();
    }
    openRulesModal() {
      this.rulesOpen = true;
      this.overlayRules.classList.remove("hidden");
    }
    closeRulesModal() {
      this.rulesOpen = false;
      this.overlayRules.classList.add("hidden");
    }
    openLeaderboardModal() {
      this.leaderboardOpen = true;
      this.renderLeaderboard();
      this.overlayLeaderboard.classList.remove("hidden");
    }
    closeLeaderboardModal() {
      this.leaderboardOpen = false;
      this.overlayLeaderboard.classList.add("hidden");
    }
    renderLeaderboard() {
      this.tabLbScore.classList.toggle("active", this.lbMode === "score");
      this.tabLbTime.classList.toggle("active", this.lbMode === "time");
      this.lbPersonalScore.textContent = String(this.save.highScore);
      this.lbPersonalTime.textContent = this.save.bestTimeSeconds !== null ? formatArcadeTime(this.save.bestTimeSeconds) : "--:--.-";
      const sorted = sortLeaderboard(this.save.leaderboard, this.lbMode);
      this.leaderboardList.innerHTML = "";
      sorted.slice(0, 10).forEach((entry, index) => {
        const rank = index + 1;
        const row = document.createElement("div");
        const topClass = rank <= 3 ? `top-${rank}` : "";
        const playerClass = entry.isPlayer ? "player-row" : "";
        row.className = `lb-row ${topClass} ${playerClass}`.trim();
        const stageText = entry.clearedAll ? "\u51686\u5173\u901A\u5173" : entry.clearedStage !== false ? `\u7A81\u7834\u7B2C ${entry.stage} \u5173` : `\u7B2C ${entry.stage} \u5173\u6218\u7EE9`;
        const isHighlightNew = entry.id === this.lastSubmittedId;
        row.innerHTML = `
        <span class="lb-rank">#${rank}</span>
        <span class="lb-initials">${entry.initials}${entry.isPlayer ? '<span class="you-tag">' + (isHighlightNew ? "NEW" : "YOU") + "</span>" : ""}</span>
        <span class="lb-stage ${entry.clearedAll ? "cleared" : ""}">${stageText}</span>
        <span class="lb-score">${entry.score}</span>
        <span class="lb-time">${formatArcadeTime(entry.timeSeconds)}</span>
      `;
        this.leaderboardList.appendChild(row);
      });
    }
    submitCurrentRecord() {
      if (this.recordSubmittedThisScreen || this.score <= 0) return;
      const initials = this.getInitialsFromInputs();
      this.save.lastInitials = initials;
      this.applyInitialsToInputs(initials);
      const clearedStage = this.outcome === "victory";
      const clearedAll = clearedStage && this.selectedLevelIndex === LEVELS.length - 1;
      const stageReached = Math.max(1, this.currentLevel.id);
      const timeRounded = Math.max(0.1, Math.round(this.runElapsedSeconds * 10) / 10);
      const newEntry = {
        id: `ply-${Date.now()}`,
        initials,
        score: this.score,
        timeSeconds: timeRounded,
        stage: stageReached,
        clearedStage,
        clearedAll,
        isPlayer: true,
        createdAt: Date.now()
      };
      this.lastSubmittedId = newEntry.id;
      this.save.leaderboard = sortLeaderboard([...this.save.leaderboard, newEntry], "score").slice(0, 12);
      if (this.score > this.save.highScore) {
        this.save.highScore = this.score;
      }
      if (this.outcome === "victory") {
        if (this.save.bestTimeSeconds === null || timeRounded < this.save.bestTimeSeconds) {
          this.save.bestTimeSeconds = timeRounded;
        }
      }
      this.recordSubmittedThisScreen = true;
      this.btnSubmitRecord.disabled = true;
      this.btnSubmitRecord.textContent = "\u5DF2\u767B\u8BB0";
      this.resultRecordStatus.classList.remove("hidden");
      this.saveNow();
      this.syncHUD();
    }
    renderTitleLevels() {
      this.titleLevelList.innerHTML = "";
      LEVELS.forEach((lvl, idx) => {
        const unlocked = lvl.id <= this.save.unlockedLevel;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `level-pill ${idx === this.selectedLevelIndex ? "selected" : ""}`;
        btn.disabled = !unlocked;
        btn.innerHTML = `
        <div class="level-pill-top">
          <span>\u7B2C ${lvl.id} \u5173</span>
          <span>${unlocked ? `${lvl.turnLimit}\u5757` : "\u{1F512}"}</span>
        </div>
        <div class="level-pill-name">${lvl.name}</div>
        <div class="level-pill-ai">${lvl.aiLabel}</div>
      `;
        btn.addEventListener("click", () => {
          this.audio.unlock();
          this.selectedLevelIndex = idx;
          this.renderTitleLevels();
        });
        this.titleLevelList.appendChild(btn);
      });
    }
    startLevel(levelIdx, resetRun = false) {
      this.selectedLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, levelIdx));
      const lvl = this.currentLevel;
      this.screen = "playing";
      this.outcome = "none";
      this.paused = false;
      this.forgeOpen = false;
      this.rulesOpen = false;
      this.leaderboardOpen = false;
      this.recordSubmittedThisScreen = false;
      this.audio.setPaused(false);
      this.board = createEmptyBoard();
      if (lvl.presetGarbageRows > 0) {
        for (let g = 0; g < lvl.presetGarbageRows; g++) {
          this.pushGarbageRow(false);
        }
      }
      this.activePiece = null;
      this.hoardSlots = [null, null, null];
      this.launchedFromHoard = false;
      this.cooldowns.clear();
      this.turnsUsed = 0;
      this.turnsLeft = lvl.turnLimit;
      this.linesCleared = 0;
      this.stageElapsedSeconds = 0;
      this.energy = 25;
      this.nextEventIn = lvl.eventInterval;
      this.activeEvent = null;
      this.eventBannerTimer = 0;
      this.particles = [];
      this.shockwaves = [];
      this.popups = [];
      this.shakeMag = 0;
      if (resetRun || levelIdx === 0) {
        this.score = 0;
        this.runElapsedSeconds = 0;
      }
      this.dealNextHand();
      this.overlayTitle.classList.add("hidden");
      this.overlayPause.classList.add("hidden");
      this.overlayResult.classList.add("hidden");
      this.overlayForge.classList.add("hidden");
      this.overlayRules.classList.add("hidden");
      this.overlayLeaderboard.classList.add("hidden");
      this.eventBanner.classList.add("hidden");
      this.aiThoughtPill.textContent = `${lvl.aiName} \u5C31\u7EEA \xB7 \u8BF7\u51FA\u9898`;
      this.syncHUD();
      this.renderCardHand();
      this.renderHoardSlots();
    }
    returnToTitle() {
      this.screen = "title";
      this.paused = false;
      this.forgeOpen = false;
      this.rulesOpen = false;
      this.leaderboardOpen = false;
      this.activePiece = null;
      this.overlayPause.classList.add("hidden");
      this.overlayResult.classList.add("hidden");
      this.overlayForge.classList.add("hidden");
      this.overlayRules.classList.add("hidden");
      this.overlayLeaderboard.classList.add("hidden");
      this.overlayTitle.classList.remove("hidden");
      this.renderTitleLevels();
      this.syncHUD();
    }
    pause() {
      if (this.screen !== "playing") return;
      this.paused = true;
      this.audio.setPaused(true);
      this.pauseStageDesc.textContent = `\u7B2C ${this.currentLevel.id} \u5173 \xB7 ${this.currentLevel.name}\uFF08${this.currentLevel.aiLabel}\uFF09`;
      this.overlayPause.classList.remove("hidden");
    }
    resume() {
      this.paused = false;
      this.audio.setPaused(false);
      this.overlayPause.classList.add("hidden");
    }
    openForgeModal() {
      if (this.screen !== "playing" || this.energy < 100 || this.activePiece) return;
      this.forgeOpen = true;
      this.forgeCells.clear();
      this.updateForgeUI();
      this.overlayForge.classList.remove("hidden");
    }
    closeForgeModal() {
      this.forgeOpen = false;
      this.overlayForge.classList.add("hidden");
    }
    buildCustomForgedTemplate(coords) {
      return {
        id: `CUSTOM_${Date.now()}_${Math.floor(Math.random() * 1e3)}`,
        name: "\u624B\u7ED85\u683C\u8BC5\u5492",
        subtitle: "\u81EA\u5236 \xB7 \u9644\u5E26\u77F3\u5316",
        tier: "custom",
        color: "#ff2a6d",
        glow: "rgba(255, 42, 109, 0.95)",
        cells: coords,
        trait: "armored",
        difficultyStars: 3
      };
    }
    sendCustomForgedBlock() {
      const coords = normalizeCells(
        Array.from(this.forgeCells).map((k) => {
          const [x, y] = k.split(",").map(Number);
          return { x, y };
        })
      );
      if (coords.length < 4 || coords.length > 6 || !isShapeConnected(coords)) return;
      this.energy = 0;
      this.closeForgeModal();
      this.launchedFromHoard = false;
      this.launchPiece(this.buildCustomForgedTemplate(coords), coords);
    }
    hoardCustomForgedBlock() {
      const freeIdx = this.hoardSlots.findIndex((s) => s === null);
      if (freeIdx === -1) return;
      const coords = normalizeCells(
        Array.from(this.forgeCells).map((k) => {
          const [x, y] = k.split(",").map(Number);
          return { x, y };
        })
      );
      if (coords.length < 4 || coords.length > 6 || !isShapeConnected(coords)) return;
      const customTpl = this.buildCustomForgedTemplate(coords);
      this.hoardSlots[freeIdx] = {
        template: customTpl,
        rotatedCells: coords,
        cooldownLeft: 0
      };
      this.energy = 0;
      this.closeForgeModal();
      this.audio.playHoardStore();
      this.aiThoughtPill.textContent = "\u624B\u7ED85\u683C\u8BC5\u5492\u5DF2\u5B58\u5165\u56E4\u79EF\u69FD\uFF01";
      this.turnHintEl.textContent = "\u70B9\u6682\u5B58\u533A\u53EF\u968F\u65F6\u91CA\u653E\uFF01";
      this.renderHoardSlots();
      this.renderCardHand();
      this.syncHUD();
    }
    dealNextHand() {
      const mutation = this.activeEvent?.type === "mutation_round";
      this.cards = dealHand(this.currentLevel.id, mutation, this.cooldowns);
      this.renderCardHand();
    }
    renderCardHand() {
      this.cardHandEl.innerHTML = "";
      const locked = Boolean(this.activePiece) || this.screen !== "playing";
      const hasFreeSlot = this.hasFreeHoardSlot();
      this.cards.forEach((offer, idx) => {
        const tpl = offer.template;
        const onCooldown = offer.cooldownLeft > 0;
        const card = document.createElement("div");
        card.className = `block-card tier-${tpl.tier} ${locked || onCooldown ? "is-locked" : ""}`.trim();
        const badgeText = tpl.tier === "cursed" ? `\u6781\u96BE ${"\u2605".repeat(tpl.difficultyStars)}` : tpl.tier === "tricky" ? "\u68D8\u624B 5\u683C" : "\u6807\u51C6";
        const sendBtn = document.createElement("button");
        sendBtn.type = "button";
        sendBtn.className = "card-send-area";
        sendBtn.disabled = locked || onCooldown;
        sendBtn.innerHTML = `
        <span class="card-hotkey">${idx + 1}</span>
        <span class="card-rarity-tag">${onCooldown ? `\u51B7\u5374 ${offer.cooldownLeft}\u56DE\u5408` : badgeText}</span>
        <canvas class="card-preview"></canvas>
        <div class="card-name">${tpl.name}</div>
        <div class="card-sub">${tpl.subtitle}</div>
      `;
        sendBtn.addEventListener("click", () => {
          this.audio.unlock();
          this.selectCard(idx);
        });
        const hoardBtn = document.createElement("button");
        hoardBtn.type = "button";
        hoardBtn.className = "card-hoard-btn";
        hoardBtn.disabled = locked || onCooldown || !hasFreeSlot;
        hoardBtn.textContent = onCooldown ? "\u51B7\u5374\u4E2D" : hasFreeSlot ? "+ \u56E4\u79EF" : "\u6682\u5B58\u5DF2\u6EE1";
        hoardBtn.title = "\u514D\u8D39\u5B58\u5165\u4E0B\u65B9\u56E4\u79EF\u69FD\u5E76\u8865\u62BD\u65B0\u724C\uFF0C\u7559\u5F85\u8FDE\u53D1";
        hoardBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.audio.unlock();
          this.hoardCard(idx);
        });
        card.appendChild(sendBtn);
        card.appendChild(hoardBtn);
        this.cardHandEl.appendChild(card);
        const previewCanvas = sendBtn.querySelector(".card-preview");
        renderCardPreview(previewCanvas, offer.rotatedCells, tpl.color, tpl.trait);
      });
    }
    renderHoardSlots() {
      const count = this.getHoardCount();
      this.hoardCountEl.textContent = `${count}/${this.maxHoardSlots}`;
      this.hoardSlotsEl.innerHTML = "";
      const locked = Boolean(this.activePiece) || this.screen !== "playing";
      for (let i = 0; i < this.maxHoardSlots; i++) {
        const offer = this.hoardSlots[i];
        const hotkey = HOARD_HOTKEYS[i] || "";
        if (!offer) {
          const emptySlot = document.createElement("div");
          emptySlot.className = "hoard-slot empty";
          emptySlot.innerHTML = `
          <span class="hoard-slot-key">[${hotkey}]</span>
          <span>\u7A7A\u6682\u5B58\u4F4D</span>
        `;
          this.hoardSlotsEl.appendChild(emptySlot);
          continue;
        }
        const tpl = offer.template;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `hoard-slot filled tier-${tpl.tier}`;
        btn.disabled = locked;
        btn.title = `${tpl.name} (${tpl.subtitle}) \xB7 \u70B9\u51FB\u6216\u6309 ${hotkey} \u7ACB\u5373\u6295\u5582`;
        btn.innerHTML = `
        <canvas class="hoard-preview"></canvas>
        <div class="hoard-slot-info">
          <div class="hoard-slot-name">${tpl.name}</div>
          <div class="hoard-slot-meta">
            <span class="hoard-slot-key">[${hotkey}]</span>
            <span class="hoard-slot-action">\u70B9\u51FB\u91CA\u653E</span>
          </div>
        </div>
      `;
        btn.addEventListener("click", () => {
          this.audio.unlock();
          this.useHoard(i);
        });
        this.hoardSlotsEl.appendChild(btn);
        const previewCanvas = btn.querySelector(".hoard-preview");
        renderCardPreview(previewCanvas, offer.rotatedCells, tpl.color, tpl.trait);
      }
    }
    hoardCard(index) {
      if (this.screen !== "playing" || this.paused || this.forgeOpen || this.rulesOpen || this.leaderboardOpen || this.activePiece) {
        return false;
      }
      const offer = this.cards[index];
      if (!offer || offer.cooldownLeft > 0) return false;
      const freeIdx = this.hoardSlots.findIndex((s) => s === null);
      if (freeIdx === -1) return false;
      this.hoardSlots[freeIdx] = {
        template: offer.template,
        rotatedCells: offer.rotatedCells,
        cooldownLeft: 0
      };
      const excludeIds = /* @__PURE__ */ new Set();
      this.cards.forEach((c) => excludeIds.add(c.template.id));
      this.hoardSlots.forEach((s) => {
        if (s) excludeIds.add(s.template.id);
      });
      const mutation = this.activeEvent?.type === "mutation_round";
      this.cards[index] = dealReplacementCard(this.currentLevel.id, mutation, this.cooldowns, excludeIds);
      this.audio.playHoardStore();
      this.aiThoughtPill.textContent = `\u5DF2\u56E4\u79EF\u300C${offer.template.name}\u300D\xB7 \u4E0D\u8017\u56DE\u5408`;
      this.turnHintEl.textContent = "\u7EE7\u7EED\u9009\u724C\uFF0C\u6216\u70B9\u56E4\u79EF\u69FD\u8FDE\u53D1\uFF01";
      this.renderCardHand();
      this.renderHoardSlots();
      this.syncHUD();
      return true;
    }
    useHoard(slotIndex) {
      if (this.screen !== "playing" || this.paused || this.forgeOpen || this.rulesOpen || this.leaderboardOpen || this.activePiece) {
        return false;
      }
      const offer = this.hoardSlots[slotIndex];
      if (!offer) return false;
      this.hoardSlots[slotIndex] = null;
      if (offer.template.cooldownTurns && offer.template.cooldownTurns > 0) {
        this.cooldowns.set(offer.template.id, offer.template.cooldownTurns + 1);
      }
      const energyGain = offer.template.tier === "custom" ? 0 : offer.template.tier === "cursed" ? 18 : offer.template.tier === "tricky" ? 28 : 22;
      this.energy = Math.min(100, this.energy + energyGain);
      this.score += 30;
      this.popups.push({
        x: 5,
        y: 3.5,
        text: "\u84C4\u52BF\u8FDE\u53D1 +30!",
        color: "#00f0ff",
        life: 0.9,
        maxLife: 0.9
      });
      this.launchedFromHoard = true;
      this.launchPiece(offer.template, offer.rotatedCells);
      return true;
    }
    selectCard(index) {
      if (this.screen !== "playing" || this.paused || this.forgeOpen || this.rulesOpen || this.leaderboardOpen || this.activePiece) {
        return false;
      }
      const offer = this.cards[index];
      if (!offer || offer.cooldownLeft > 0) return false;
      if (offer.template.cooldownTurns && offer.template.cooldownTurns > 0) {
        this.cooldowns.set(offer.template.id, offer.template.cooldownTurns + 1);
      }
      const energyGain = offer.template.tier === "cursed" ? 15 : offer.template.tier === "tricky" ? 28 : 22;
      this.energy = Math.min(100, this.energy + energyGain);
      this.launchedFromHoard = false;
      this.launchPiece(offer.template, offer.rotatedCells);
      return true;
    }
    launchPiece(template, initialCells) {
      const rotations = getUniqueRotations(initialCells);
      const bounds = getShapeBounds(rotations[0]);
      const spawnX = Math.floor((COLS - bounds.width) / 2);
      const spawnY = -bounds.height;
      const fogActive = this.activeEvent?.type === "fog_glitch";
      const placement = evaluateBestPlacement(this.board, rotations, this.currentLevel, fogActive);
      this.turnsUsed++;
      this.turnsLeft = Math.max(0, this.currentLevel.turnLimit - this.turnsUsed);
      this.activePiece = {
        template,
        rotIndex: 0,
        rotations,
        x: spawnX,
        y: spawnY,
        targetX: placement.x,
        targetRot: placement.rotIndex,
        targetY: placement.landingY,
        phase: "thinking",
        thinkTimer: this.currentLevel.thinkSeconds,
        stepTimer: 0,
        driftApplied: false,
        trail: []
      };
      this.audio.playCardSend(template.tier === "cursed" || template.tier === "custom");
      this.aiThoughtPill.textContent = `${this.currentLevel.aiName} \u7B97\u529B\u89E3\u6790\u4E2D...`;
      this.turnHintEl.textContent = "AI \u63A5\u7BA1\u4E0B\u843D\u4E2D...";
      this.renderCardHand();
      this.renderHoardSlots();
      this.syncHUD();
    }
    stepActivePiece(dt) {
      const p = this.activePiece;
      if (!p) return;
      const gravityMult = this.activeEvent?.type === "gravity_surge" ? 2.4 : 1;
      if (p.phase === "thinking") {
        p.thinkTimer -= dt;
        if (p.thinkTimer <= 0) {
          p.phase = "aligning";
          this.aiThoughtPill.textContent = `${this.currentLevel.aiName} \u8C03\u6574\u843D\u70B9`;
        }
        return;
      }
      if (p.phase === "aligning") {
        const alignFallSpeed = 2.6 * gravityMult;
        const nextY = p.y + alignFallSpeed * dt;
        if (canPlace(this.board, p.rotations[p.rotIndex], p.x, Math.ceil(nextY))) {
          p.y = nextY;
        }
        p.stepTimer -= dt;
        if (p.stepTimer <= 0) {
          p.stepTimer = this.currentLevel.stepInterval / (gravityMult > 1 ? 1.25 : 1);
          let acted = false;
          if (p.rotIndex !== p.targetRot) {
            const nextRot = (p.rotIndex + 1) % p.rotations.length;
            const rotCells = p.rotations[nextRot];
            const bounds = getShapeBounds(rotCells);
            const clampedX = Math.min(p.x, COLS - bounds.width);
            if (canPlace(this.board, rotCells, clampedX, Math.floor(p.y))) {
              p.rotIndex = nextRot;
              p.x = clampedX;
              this.audio.playAiRotate();
            } else {
              p.targetRot = p.rotIndex;
            }
            acted = true;
          } else if (p.x !== p.targetX) {
            const dir = p.targetX > p.x ? 1 : -1;
            if (canPlace(this.board, p.rotations[p.rotIndex], p.x + dir, Math.floor(p.y))) {
              p.x += dir;
              this.audio.playAiStep();
              acted = true;
            } else {
              p.targetX = p.x;
            }
          }
          if (!acted || p.rotIndex === p.targetRot && p.x === p.targetX) {
            p.phase = "dropping";
            p.targetY = findLandingY(this.board, p.rotations[p.rotIndex], p.x, Math.floor(p.y)) ?? Math.floor(p.y);
            this.aiThoughtPill.textContent = "\u52A0\u901F\u9501\u5B9A!";
          }
        }
        return;
      }
      if (p.phase === "dropping") {
        if (this.activeEvent?.type === "magnetic_drift" && !p.driftApplied && p.y >= 3) {
          p.driftApplied = true;
          const dir = p.x < COLS / 2 ? -1 : 1;
          if (canPlace(this.board, p.rotations[p.rotIndex], p.x + dir, Math.floor(p.y))) {
            p.x += dir;
            p.targetX = p.x;
            p.targetY = findLandingY(this.board, p.rotations[p.rotIndex], p.x, Math.floor(p.y)) ?? Math.floor(p.y);
            this.popups.push({
              x: p.x + 1,
              y: Math.max(2, p.y),
              text: "\u78C1\u529B\u504F\u79FB!",
              color: "#fbbf24",
              life: 0.9,
              maxLife: 0.9
            });
          }
        }
        p.trail.push({ x: p.x, y: p.y, alpha: 1 });
        if (p.trail.length > 5) p.trail.shift();
        const speed = this.currentLevel.dropSpeed * gravityMult;
        const nextY = p.y + speed * dt;
        if (nextY >= p.targetY) {
          p.y = p.targetY;
          this.lockActivePiece();
        } else {
          p.y = nextY;
        }
      }
    }
    lockActivePiece() {
      const p = this.activePiece;
      if (!p) return;
      const cells = p.rotations[p.rotIndex];
      let topOut = false;
      const beforeStats = getBoardStats(this.board);
      for (const c of cells) {
        const gx = p.x + c.x;
        const gy = Math.round(p.y) + c.y;
        if (gy < 0) {
          topOut = true;
        } else if (gy < ROWS && gx >= 0 && gx < COLS) {
          this.board[gy][gx] = {
            filled: true,
            color: p.template.color,
            glow: p.template.glow,
            hp: p.template.trait === "armored" ? 2 : 1,
            frozenTurns: p.template.trait === "frost" ? 3 : 0
          };
          this.spawnBurst(gx + 0.5, gy + 0.5, p.template.color, 5);
        }
      }
      this.audio.playHardDrop();
      this.shakeMag = Math.max(this.shakeMag, p.template.tier === "cursed" || p.template.tier === "custom" ? 7 : 3.5);
      this.activePiece = null;
      if (topOut) {
        this.triggerVictory("\u7535\u8111\u65B9\u5757\u5B8C\u5168\u6EA2\u51FA\u9876\u90E8\uFF01");
        return;
      }
      let clearedNow = 0;
      let crackedArmored = 0;
      for (let r = ROWS - 1; r >= 0; r--) {
        const row = this.board[r];
        const full = row.every((cell) => cell.filled);
        const frozen = row.some((cell) => cell.frozenTurns > 0);
        if (full && !frozen) {
          const armoredCells = row.filter((cell) => cell.hp > 1);
          if (armoredCells.length > 0) {
            armoredCells.forEach((cell) => cell.hp = 1);
            crackedArmored += armoredCells.length;
            this.spawnBurst(5, r + 0.5, "#e2e8f0", 12);
          } else {
            for (let c = 0; c < COLS; c++) {
              this.spawnBurst(c + 0.5, r + 0.5, row[c].color || "#00f0ff", 6);
            }
            this.board.splice(r, 1);
            this.board.unshift(
              Array.from({ length: COLS }, () => ({ filled: false, color: "", glow: "", hp: 0, frozenTurns: 0 }))
            );
            clearedNow++;
            r++;
          }
        }
      }
      if (clearedNow > 0) {
        this.linesCleared += clearedNow;
        this.audio.playLineClear(clearedNow);
        this.shockwaves.push({
          x: 5,
          y: 12,
          radius: 0.5,
          maxRadius: 6,
          color: "#00f0ff",
          life: 0.4,
          maxLife: 0.4
        });
        this.popups.push({
          x: 5,
          y: 10,
          text: `AI \u6D88${clearedNow}\u884C!`,
          color: "#38bdf8",
          life: 1,
          maxLife: 1
        });
      } else if (crackedArmored > 0) {
        this.popups.push({
          x: 5,
          y: 11,
          text: "\u77F3\u5316\u88C5\u7532\u6321\u4F4F\u6D88\u884C!",
          color: "#fbbf24",
          life: 1.1,
          maxLife: 1.1
        });
        this.score += 120;
      }
      if (this.board[0].some((cell) => cell.filled)) {
        this.triggerVictory("\u7535\u8111\u65B9\u5757\u9876\u51FA\u7EA2\u8272\u8B66\u6212\u7EBF\uFF01");
        return;
      }
      const afterStats = getBoardStats(this.board);
      const holeDelta = Math.max(0, afterStats.holes - beforeStats.holes);
      if (holeDelta > 0) {
        this.score += holeDelta * 65;
        this.energy = Math.min(100, this.energy + holeDelta * 6);
        this.popups.push({
          x: Math.min(8, Math.max(2, p.x + 1)),
          y: Math.max(3, p.y),
          text: `\u5236\u9020\u7A7A\u6D1E +${holeDelta}!`,
          color: "#ec4899",
          life: 1,
          maxLife: 1
        });
      }
      this.score += p.template.tier === "cursed" || p.template.tier === "custom" ? 90 : 45;
      if (this.score > this.save.highScore) {
        this.save.highScore = this.score;
      }
      this.advanceTurnEffects();
      if (this.screen !== "playing" || this.outcome !== "none") {
        return;
      }
      if (this.board[0].some((cell) => cell.filled)) {
        this.triggerVictory("\u7A81\u53D1\u5783\u573E\u884C\u5C06\u7535\u8111\u9876\u51FA\u8B66\u6212\u7EBF\uFF01");
        return;
      }
      if (this.turnsLeft <= 0) {
        this.triggerDefeat();
        return;
      }
      if (this.launchedFromHoard) {
        this.cards.forEach((offer) => {
          offer.cooldownLeft = this.cooldowns.get(offer.template.id) ?? 0;
        });
        this.renderCardHand();
      } else {
        this.dealNextHand();
      }
      this.launchedFromHoard = false;
      this.renderHoardSlots();
      this.aiThoughtPill.textContent = `${this.currentLevel.aiName} \u7B49\u5F85\u4E0B\u5757`;
      this.turnHintEl.textContent = "\u70B9\u5361\u724C\u53D1\u9001 \xB7 \u70B9\u300C\u56E4\u79EF\u300D\u6682\u5B58";
      this.syncHUD();
    }
    advanceTurnEffects() {
      for (const [id, cd] of this.cooldowns.entries()) {
        if (cd <= 1) this.cooldowns.delete(id);
        else this.cooldowns.set(id, cd - 1);
      }
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (this.board[r][c].frozenTurns > 0) {
            this.board[r][c].frozenTurns--;
          }
        }
      }
      if (this.activeEvent) {
        this.activeEvent.turnsLeft--;
        if (this.activeEvent.turnsLeft <= 0) {
          this.activeEvent = null;
        }
      }
      this.nextEventIn--;
      if (this.nextEventIn <= 0 && !this.activeEvent) {
        this.triggerRandomEvent();
        this.nextEventIn = this.currentLevel.eventInterval;
      }
    }
    triggerRandomEvent() {
      const evt = EVENTS_CATALOG[Math.floor(Math.random() * EVENTS_CATALOG.length)];
      this.activeEvent = {
        type: evt.type,
        name: evt.name,
        description: evt.description,
        turnsLeft: evt.turns
      };
      this.eventBannerText.textContent = `${evt.name} \xB7 ${evt.description}`;
      this.eventBanner.classList.remove("hidden");
      this.eventBannerTimer = 3.2;
      this.audio.playEventAlert();
      if (evt.type === "rising_garbage") {
        const overflowed = this.pushGarbageRow(true);
        this.audio.playGarbageSlam();
        this.shakeMag = 9;
        this.activeEvent = null;
        if (overflowed) {
          this.triggerVictory("\u7A81\u53D1\u5783\u573E\u884C\u5C06\u7535\u8111\u9876\u51FA\u8B66\u6212\u7EBF\uFF01");
        }
      } else if (evt.type === "frost_lock") {
        const filledCoords = [];
        for (let r = 4; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            if (this.board[r][c].filled && this.board[r][c].frozenTurns === 0) {
              filledCoords.push({ x: c, y: r });
            }
          }
        }
        for (let i = 0; i < 3 && filledCoords.length > 0; i++) {
          const pickIdx = Math.floor(Math.random() * filledCoords.length);
          const pt = filledCoords.splice(pickIdx, 1)[0];
          this.board[pt.y][pt.x].frozenTurns = 3;
          this.spawnBurst(pt.x + 0.5, pt.y + 0.5, "#7dd3fc", 10);
        }
        this.audio.playIceFreeze();
      }
    }
    pushGarbageRow(withParticles) {
      const topHasBlock = this.board[0].some((cell) => cell.filled);
      this.board.shift();
      const gap1 = Math.floor(Math.random() * COLS);
      const gap2 = Math.random() < 0.45 ? (gap1 + 3 + Math.floor(Math.random() * 4)) % COLS : -1;
      const newRow = [];
      for (let c = 0; c < COLS; c++) {
        if (c === gap1 || c === gap2) {
          newRow.push({ filled: false, color: "", glow: "", hp: 0, frozenTurns: 0 });
        } else {
          newRow.push({
            filled: true,
            color: "#64748b",
            glow: "rgba(148, 163, 184, 0.5)",
            hp: 1,
            frozenTurns: 0,
            isGarbage: true
          });
          if (withParticles) {
            this.spawnBurst(c + 0.5, ROWS - 0.5, "#94a3b8", 4);
          }
        }
      }
      this.board.push(newRow);
      const newTopHasBlock = this.board[0].some((cell) => cell.filled);
      return topHasBlock || newTopHasBlock;
    }
    prepareResultRecordBox(isVictory, isNewHigh) {
      this.recordSubmittedThisScreen = false;
      this.applyInitialsToInputs(this.save.lastInitials);
      this.btnSubmitRecord.disabled = false;
      this.btnSubmitRecord.textContent = "\u767B\u8BB0\u4E0A\u699C";
      this.resultRecordStatus.classList.add("hidden");
      const lowestTopScore = this.save.leaderboard.length >= 10 ? sortLeaderboard(this.save.leaderboard, "score")[9].score : 0;
      const qualifies = this.score > 0 && (isVictory || isNewHigh || this.score >= lowestTopScore);
      if (qualifies) {
        this.recordEntryBadge.textContent = isNewHigh ? "\u2605 NEW HIGH SCORE! \xB7 \u8F93\u51653\u4F4D\u8857\u673A\u4EE3\u53F7\u4E0A\u699C \u2605" : "ARCADE RECORD \xB7 \u8F93\u51653\u4F4D\u8857\u673A\u4EE3\u53F7\u767B\u8BB0\u6218\u7EE9";
        this.resultRecordBox.classList.remove("hidden");
      } else {
        this.resultRecordBox.classList.add("hidden");
      }
    }
    triggerVictory(reason = "\u7535\u8111\u65B9\u5757\u9876\u51FA\u7EA2\u8272\u8B66\u6212\u7EBF\uFF01") {
      if (this.screen === "gameover") return;
      this.screen = "gameover";
      this.outcome = "victory";
      this.activePiece = null;
      this.audio.playVictory();
      this.shakeMag = 14;
      for (let i = 0; i < 6; i++) {
        this.spawnBurst(2 + Math.random() * 6, 2 + Math.random() * 8, ["#00f0ff", "#ec4899", "#fbbf24"][i % 3], 18);
      }
      this.shockwaves.push({
        x: 5,
        y: 3,
        radius: 0.4,
        maxRadius: 9,
        color: "#ff2a6d",
        life: 0.65,
        maxLife: 0.65
      });
      const speedBonus = this.turnsLeft * 150;
      const stageBonus = this.currentLevel.id * 400;
      this.score += speedBonus + stageBonus;
      const prevHigh = this.save.highScore;
      const isNewHigh = this.score > prevHigh;
      if (isNewHigh) {
        this.save.highScore = this.score;
      }
      const runTimeRounded = Math.max(0.1, Math.round(this.runElapsedSeconds * 10) / 10);
      if (this.save.bestTimeSeconds === null || runTimeRounded < this.save.bestTimeSeconds) {
        this.save.bestTimeSeconds = runTimeRounded;
      }
      if (this.currentLevel.id >= this.save.unlockedLevel && this.currentLevel.id < LEVELS.length) {
        this.save.unlockedLevel = this.currentLevel.id + 1;
      }
      this.saveNow();
      const isFinalStage = this.selectedLevelIndex === LEVELS.length - 1;
      this.resultPanel.className = "modal-panel result-panel";
      this.resultBadge.textContent = isFinalStage ? "\u5168\u5173\u5236\u9738 \xB7 \u73A9\u5BB6\u80DC\u5229" : "\u5173\u5361\u7A81\u7834 \xB7 \u73A9\u5BB6\u80DC\u5229";
      this.resultTitle.textContent = "\u7535\u8111\u7206\u4ED3\uFF01\u4F60\u8D62\u4E86\uFF01";
      this.resultSubtitle.textContent = `${reason} \u4F60\u4EC5\u7528 ${this.turnsUsed} \u4E2A\u65B9\u5757\u5C31\u5F7B\u5E95\u51FB\u6E83\u4E86 ${this.currentLevel.aiName} \u7684\u9632\u7EBF\uFF01`;
      this.resultStats.innerHTML = `
      <div class="stat-card"><span>\u901F\u80DC\u5956\u52B1</span><b class="mono-num accent-cyan">+${speedBonus}</b></div>
      <div class="stat-card"><span>\u5173\u5361\u8D4F\u91D1</span><b class="mono-num accent-amber">+${stageBonus}</b></div>
      <div class="stat-card"><span>\u7D2F\u8BA1\u7528\u65F6</span><b class="mono-num accent-lime">${formatArcadeTime(this.runElapsedSeconds)}</b></div>
      <div class="stat-card"><span>\u5F53\u524D\u603B\u5206</span><b class="mono-num accent-magenta">${this.score}</b></div>
    `;
      this.prepareResultRecordBox(true, isNewHigh);
      const hasNext = this.selectedLevelIndex < LEVELS.length - 1;
      this.btnResultNext.style.display = hasNext ? "inline-block" : "none";
      this.overlayResult.classList.remove("hidden");
      this.syncHUD();
    }
    triggerDefeat() {
      if (this.screen === "gameover") return;
      this.screen = "gameover";
      this.outcome = "defeat";
      this.activePiece = null;
      this.audio.playDefeat();
      const prevHigh = this.save.highScore;
      const isNewHigh = this.score > prevHigh;
      if (isNewHigh) {
        this.save.highScore = this.score;
      }
      this.saveNow();
      this.resultPanel.className = "modal-panel result-panel defeat";
      this.resultBadge.textContent = "\u6311\u6218\u5931\u8D25 \xB7 \u7535\u8111\u5B88\u4F4F";
      this.resultTitle.textContent = "\u7535\u8111\u6210\u529F\u5B88\u4F4F\uFF01";
      this.resultSubtitle.textContent = `\u6311\u6218\u5931\u8D25\uFF01${this.currentLevel.aiName} \u672A\u89E6\u53D1\u7206\u4ED3\u5E76\u6491\u8FC7\u4E86\u5168\u90E8 ${this.currentLevel.turnLimit} \u4E2A\u65B9\u5757\u3002\u8BD5\u8BD5\u628A 5 \u683C\u602A\u5757\u5B58\u8FDB\u4E0B\u65B9\u300C\u56E4\u79EF\u69FD\u300D\uFF0C\u914D\u5408\u7A81\u53D1\u4E8B\u4EF6\u6216\u624B\u7ED85\u683C\u8BC5\u5492\u8FDE\u7EED\u8FDE\u53D1\uFF01`;
      const stats = getBoardStats(this.board);
      this.resultStats.innerHTML = `
      <div class="stat-card"><span>\u6700\u7EC8\u6808\u9AD8</span><b class="mono-num">${Math.round(stats.maxHeight / ROWS * 100)}%</b></div>
      <div class="stat-card"><span>\u9057\u7559\u7A7A\u6D1E</span><b class="mono-num accent-magenta">${stats.holes}</b></div>
      <div class="stat-card"><span>\u672C\u5C40\u7528\u65F6</span><b class="mono-num">${formatArcadeTime(this.runElapsedSeconds)}</b></div>
      <div class="stat-card"><span>\u672C\u5C40\u5F97\u5206</span><b class="mono-num accent-cyan">${this.score}</b></div>
    `;
      this.prepareResultRecordBox(false, isNewHigh);
      this.btnResultNext.style.display = "none";
      this.overlayResult.classList.remove("hidden");
      this.syncHUD();
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2 + Math.random() * 8;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 1.5,
          size: 3 + Math.random() * 5,
          color,
          life: 0.4 + Math.random() * 0.4,
          maxLife: 0.8
        });
      }
    }
    syncHUD() {
      const lvl = this.currentLevel;
      const stats = getBoardStats(this.board);
      const heightPct = Math.round(stats.maxHeight / ROWS * 100);
      this.hudLevel.textContent = `\u7B2C ${lvl.id} \u5173`;
      this.hudLevelName.textContent = lvl.name;
      this.hudAiTier.textContent = lvl.aiLabel;
      this.hudTurns.textContent = String(this.turnsLeft);
      this.hudHeightBar.style.width = `${heightPct}%`;
      this.hudHeightPct.textContent = `${heightPct}%`;
      this.hudHoles.textContent = String(stats.holes);
      this.hudScore.textContent = String(this.score);
      this.hudTimer.textContent = formatArcadeTime(this.runElapsedSeconds);
      this.hudHighScore.textContent = String(this.save.highScore);
      this.hudLinesCleared.textContent = String(this.linesCleared);
      this.boardFrame.classList.toggle("danger-pulse", heightPct >= 70);
      this.audio.setDangerLevel(heightPct / 100);
      if (this.activeEvent) {
        this.activeEventPill.classList.add("event-active");
        this.activeEventLabel.innerHTML = `\u8FDB\u884C\u4E2D: <b>${this.activeEvent.name}</b> (\u5269 ${this.activeEvent.turnsLeft} \u56DE\u5408)`;
      } else {
        this.activeEventPill.classList.remove("event-active");
        this.activeEventLabel.innerHTML = `\u6218\u573A\u7A33\u5B9A \xB7 \u4E0B\u4E2A\u4E8B\u4EF6 <b class="mono-num">${this.nextEventIn}</b> \u56DE\u5408`;
      }
      this.energyPctEl.textContent = `${this.energy}%`;
      this.energyFillEl.style.width = `${this.energy}%`;
      const forgeReady = this.energy >= 100 && !this.activePiece && this.screen === "playing";
      this.btnForge.disabled = !forgeReady;
      this.btnForge.classList.toggle("ready", forgeReady);
    }
    step(dt) {
      this.time += dt;
      if (this.screen === "title") {
        for (const db of this.demoBlocks) {
          db.y += db.speed * dt;
          if (db.y > ROWS + 2) {
            db.y = -5;
            db.x = Math.floor(Math.random() * 7);
          }
        }
      }
      if (this.screen === "playing" && !this.paused && !this.forgeOpen && !this.rulesOpen && !this.leaderboardOpen) {
        this.stageElapsedSeconds += dt;
        this.runElapsedSeconds += dt;
        this.hudTimer.textContent = formatArcadeTime(this.runElapsedSeconds);
        this.stepActivePiece(dt);
      }
      if (this.eventBannerTimer > 0) {
        this.eventBannerTimer -= dt;
        if (this.eventBannerTimer <= 0) {
          this.eventBanner.classList.add("hidden");
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 12 * dt;
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.life -= dt;
        const t = 1 - sw.life / sw.maxLife;
        sw.radius = sw.maxRadius * t;
        if (sw.life <= 0) this.shockwaves.splice(i, 1);
      }
      for (let i = this.popups.length - 1; i >= 0; i--) {
        const pop = this.popups[i];
        pop.y -= 1.6 * dt;
        pop.life -= dt;
        if (pop.life <= 0) this.popups.splice(i, 1);
      }
      if (this.activePiece) {
        for (const t of this.activePiece.trail) {
          t.alpha = Math.max(0, t.alpha - dt * 5);
        }
      }
      if (this.shakeMag > 0) {
        this.shakeMag = Math.max(0, this.shakeMag - dt * 28);
      }
    }
    startLoop() {
      const loop = (ts) => {
        if (this.lastTimestamp === 0) this.lastTimestamp = ts;
        const dt = Math.min(0.05, Math.max(0, (ts - this.lastTimestamp) / 1e3));
        this.lastTimestamp = ts;
        const gp = pollGamepadAction();
        if (gp.mute) this.toggleMute();
        if (this.screen === "title" && !this.rulesOpen && !this.leaderboardOpen && gp.confirm) {
          this.startLevel(this.selectedLevelIndex, true);
        } else if (this.screen === "playing" && !this.paused && !this.forgeOpen && !this.rulesOpen && !this.leaderboardOpen) {
          if (gp.cardIndex !== void 0) this.selectCard(gp.cardIndex);
          if (gp.forge && this.energy >= 100) this.openForgeModal();
        }
        this.step(dt);
        renderBoard(this.canvas, {
          board: this.board,
          activePiece: this.activePiece,
          particles: this.particles,
          shockwaves: this.shockwaves,
          popups: this.popups,
          shakeMag: this.shakeMag,
          activeEvent: this.activeEvent,
          time: this.time,
          isTitleDemo: this.screen === "title",
          demoBlocks: this.demoBlocks
        });
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          const stats = getBoardStats(self.board);
          return {
            screen: self.screen,
            outcome: self.outcome,
            score: self.score,
            highScore: self.save.highScore,
            bestTimeSeconds: self.save.bestTimeSeconds,
            runTimeSeconds: Math.round(self.runElapsedSeconds * 10) / 10,
            stageTimeSeconds: Math.round(self.stageElapsedSeconds * 10) / 10,
            level: self.currentLevel.id,
            lives: self.turnsLeft,
            turnsUsed: self.turnsUsed,
            turnLimit: self.currentLevel.turnLimit,
            linesCleared: self.linesCleared,
            stackHeightPct: Math.round(stats.maxHeight / ROWS * 100),
            holes: stats.holes,
            paused: self.paused,
            activeEvent: self.activeEvent?.name ?? null,
            player: {
              energy: self.energy,
              cardsCount: self.cards.length,
              hoardCount: self.getHoardCount()
            }
          };
        },
        sim(seconds) {
          const fixedDt = 1 / 60;
          const steps = Math.max(1, Math.round(seconds / fixedDt));
          for (let i = 0; i < steps; i++) {
            self.step(fixedDt);
          }
          renderBoard(self.canvas, {
            board: self.board,
            activePiece: self.activePiece,
            particles: self.particles,
            shockwaves: self.shockwaves,
            popups: self.popups,
            shakeMag: self.shakeMag,
            activeEvent: self.activeEvent,
            time: self.time,
            isTitleDemo: self.screen === "title",
            demoBlocks: self.demoBlocks
          });
        },
        pause() {
          self.pause();
        },
        resume() {
          self.resume();
        },
        selectCard(index) {
          return self.selectCard(index);
        },
        hoardCard(index) {
          return self.hoardCard(index);
        },
        useHoard(slotIndex) {
          return self.useHoard(slotIndex);
        }
      };
    }
  };
  new ReverseBlockGame();
  document.fonts?.ready?.then(() => {
    window.game?.sim(0);
  });
})();
