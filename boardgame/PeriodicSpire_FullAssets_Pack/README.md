# Periodic Spire / 《元素塔塔塔》游戏设计与118元素完整数据包

欢迎使用 **Periodic Spire（元素塔塔塔）** 中英双语游戏策划与数据开发包！  
Welcome to the bilingual (**Chinese + English**) Game Design & Complete 118-Element Data Package for **Periodic Spire**!

---

## 目录结构 / Directory Structure

```text
PeriodicSpire_GamePack/
├── README.md                     # 本说明文档 / This overview & schema guide
├── docs/
│   ├── GDD_ZH.md                 # 中文完整游戏策划案（玩法、机制、手机UX、衍生模式）
│   └── GDD_EN.md                 # Complete English Game Design Document
└── data/
    ├── elements_118.json         # 全部118个化学元素完整双语数据库（含发现者、特性标签、价格、稳定性、氧化还原、故事）
    ├── tags_taxonomy.json        # 化学与游戏标签体系字典（含图标与机制说明）
    ├── reactions_recipes.json    # 30个精选经典/搞笑化学反应与合成配方库
    ├── monsters_bestiary.json    # 怪物、精英与周期Boss图鉴（含弱点、免疫与台词）
    └── relics_equipment.json     # 实验室器材遗物库（本生灯、通风橱、粒子对撞机等）
```

---

## `elements_118.json` 核心字段说明 / Schema Overview

每个元素对象（共 118 条，覆盖 1 号氢 H 至 118 号鿫 Og）均包含以下结构化字段：

| 字段 / Field | 类型 / Type | 说明 / Description |
| :--- | :--- | :--- |
| `atomic_number`, `symbol` | `int`, `string` | 原子序数 (1–118) 与标准 IUPAC 元素符号 |
| `name` | `{zh, en}` | 中英文元素名称 |
| `atomic_mass`, `period`, `group`, `block` | `number/int/string` | 相对原子质量、周期 (1–7)、族 (1–18)、分区 (s/p/d/f) |
| `category` | `{id, zh, en}` | 元素家族分类（碱金属、卤素、稀有气体、镧系、锕系等） |
| `phase_stp`, `melting_point_c`, `boiling_point_c` | `string`, `number/null` | 常温常压相态、熔点与沸点 (°C) |
| `electronegativity`, `oxidation_states`, `redox_role` | `number`, `int[]`, `string` | 电负性、常见化合价、氧化还原角色 (`strong_oxidizer`, `oxidizer`, `reducer`, `strong_reducer`, `amphoteric`, `inert`) |
| `stability` | `{level, is_radioactive, half_life}` | 稳定性等级 (`stable`, `radioactive_long`, `radioactive_short`, `ultra_unstable`)、是否放射性、半衰期双语说明 |
| `rarity` | `string` | 游戏稀有度 (`common`, `uncommon`, `rare`, `epic`, `legendary`, `mythic`) |
| `price` | `{real_usd_per_kg, real_note, game_gold, energy_cost}` | 现实参考单价(美元/kg)与备注、游戏商店金币价、出牌能量费 |
| `tags` | `string[]` | 化学特性与玩法标签数组（与 `tags_taxonomy.json` 对齐） |
| `combat` | `{base_attack, base_shield, valence, trait}` | 基础攻击、基础护盾、成键槽位、双语专属机制特效 |
| `discovery` | `{year, discoverers}` | 发现年份（负数表示公元前）与中英文发现者 |
| `story` | `{zh, en}` | 寓教于乐的真实化学史/冷知识搞笑故事（双语） |

---

## 快速上手建议 / Quick Start Tips
1. 先阅读 `docs/GDD_ZH.md`（或 `docs/GDD_EN.md`）了解“竖屏反应釜合成 + 杀戮尖塔爬塔 + 化学弱点解谜”的完整玩法。
2. 在 Unity / Godot / Web H5 原型中直接加载 `data/elements_118.json` 与 `data/reactions_recipes.json`，即可在 1 天内跑出可玩的 Demo！


---

## 资源文件与可玩游戏 / Game & Visual Assets
- `PeriodicSpire.html`：双击即可在手机或电脑浏览器直接试玩的完整单文件游戏（含反应釜合体战斗、提纯升级、118元素图鉴、怪物图鉴、配方与遗物收藏、中英双语切换与Web Audio音效）。
- `assets/elements/001_H.svg` ~ `118_Og.svg`：全部 **118 种元素** 的独立高清矢量卡牌资源（含真实电子层构型、稀有度边框、相态与放射性标识）。
- `assets/monsters/*.jpg`：全部 **11 种怪物与周期 Boss** 的高清卡通实验室立绘资源（2048×2048）。
