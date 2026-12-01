# 开发文档与架构设计（ARCHITECTURE）

本文档面向项目维护者与后续二次开发者，说明 **C++ Typing Tutor** 的技术选型、目录规范、模块职责、核心算法口径及功能扩展方式。

---

## 一、技术栈与零构建设计原则

- **纯前端零依赖**：原生 HTML5 + CSS3 + ES6 JavaScript，零第三方库、零外部 CDN、零后端/数据库。
- **双击 `file://` 离线即用**：所有 JS 模块采用兼容浏览器全局命名空间 `window.CppTyping` 与 Node.js `module.exports` 的 UMD 封装，在 `index.html` 中通过传统 `<script src="...?v=...">` 按依赖顺序加载，彻底规避 `file://` 协议下 ES Module 的 CORS 报错，同时支持 Node.js 直接 `require()` 做自动化单测。
- **禁用原生弹窗**：严禁调用 `alert()` / `confirm()` / `prompt()`，全部使用项目内模态框与 Toast。

---

## 二、目录结构与模块依赖

```text
CPP_typingtutor/
├── index.html                  # 主入口（首页 / 关卡列表 / 训练页 / 我的进步 / 使用说明）
├── README.md                   # 项目总览
├── readme.txt                  # 原始产品设计文档（PRD）
├── docs/
│   ├── USER_GUIDE.md           # 详细使用说明（为什么这么设计 / 适合谁 / 如何使用）
│   ├── ARCHITECTURE.md         # 本开发文档
│   └── TEST_CHECKLIST.md       # P0 验收清单
├── src/
│   ├── css/
│   │   ├── variables.css       # 设计变量与对称 5 色十指色系（红橙黄绿蓝）
│   │   ├── layout.css          # 响应式布局与各视图骨架
│   │   ├── keyboard.css        # 美式 ANSI 虚拟键盘 + 半透明双手 SVG 叠层样式
│   │   └── components.css      # 目标文本区、语法小百科、算法动画舞台、使用说明卡片、弹窗与 Toast
│   └── js/
│       ├── keyboard-map.js     # [基础层] 键位映射、十指分工、异手 Shift 规则与纠错引导
│       ├── syntax-tips.js      # [数据层] 25 个 C++ 关键字 + 21 个符号少儿友好解释
│       ├── lessons-data.js     # [数据层] 5 大模式内置题库、9 节课程同步映射、薄弱键位生成器
│       ├── typing-engine.js    # [引擎层] 纯逻辑打字状态机（无 DOM 依赖，支持单测）
│       ├── storage.js          # [存储层] LocalStorage 持久化（含内存降级）、JSON 导入导出、等级计算
│       ├── audio.js            # [媒体层] Web Audio API 柔和合成音效
│       ├── keyboard-view.js    # [视图层] 虚拟键盘 + 半透明双手 SVG 叠层渲染器
│       ├── demo-animator.js    # [动画层] 5 套代码运行效果网页动画（冒泡排序/递归阶乘等）
│       └── app.js              # [控制层] 视图路由（含 ?view=guide）、键盘事件监听、弹窗协调
└── tests/
    ├── run_js_tests.mjs        # Node.js 核心逻辑与动画帧单元测试
    └── test_cpp_typing_tutor.py # pytest 门禁测试（目录/HTML/JS 语法/核心单测）
```

---

## 三、核心算法与业务规则

### 1. 美式 ANSI QWERTY 与异手 Shift 规则（`keyboard-map.js`）
- 完整建模标准 5 行 ANSI QWERTY 键盘，每个键绑定唯一 `KeyboardEvent.code`、`base`、`shift` 与负责手指 `finger`。
- **异手 Shift 自动推导**：
  - `fingerInfo.hand === 'right'` 的上档符号（如 `{ } ( ) < > " : + * &`）→ 自动绑定 `ShiftLeft`（左手小指）。
  - `fingerInfo.hand === 'left'` 的上档符号（如 `! @ # $ %`）→ 自动绑定 `ShiftRight`（右手小指）。

### 2. 半透明双手 SVG 叠层（`keyboard-view.js` + `keyboard.css`）
- 键盘舞台 `.kb-stage` 采用 `position: relative`，底层为 5 行键盘网格，顶层为 `pointer-events: none` 的半透明双手 SVG（`viewBox="0 0 900 340"`），十指指尖对齐 `A S D F`、`J K L ;` 与 `Space`。
- 颜色严格采用对称 5 色：红（小指）、橙（无名指）、黄（中指）、绿（食指）、蓝（大拇指）。
- 高亮规则：主键对应手指应用 `.active-primary`（高饱和实色 + 上抬 + 指尖白点）；异手 Shift 小指应用 `.active-shift`（紫色发光 + `⇧` 标记）。

### 3. 打字统计口径（`typing-engine.js`）
- **准确率**：`correctAttempts / totalAttempts × 100%`（以实际按键尝试次数为分母，按错会累加 `totalAttempts` 与 `errorMap`，但不中断练习）。
- **符号准确率**：仅对 `KeyboardMap.isCppSymbol(expected)` 为真的字符单独统计 `symbolCorrect / symbolAttempts`。
- **每秒字数（CPS）与每分字数（CPM）**：`effectiveSec = Math.max(elapsedSec, 1)`，`cps = (correctAttempts / effectiveSec).toFixed(1)`，`cpm = Math.round(correctAttempts / (effectiveSec / 60))`。
- **暂停计时**：`elapsedMs = end - startedAt - totalPausedMs`，暂停期间按键全部忽略且不计入耗时。
- **Tab 智能缩进**：当光标处于空格上时，按 `Tab` 可一次消耗最多 4 个连续前导空格，贴近真实代码编辑器体验。

### 4. 算法动画演示（`demo-animator.js`）
- 冒泡排序 `buildBubbleSortSteps(arr)` 与递归阶乘 `buildFactorialSteps(n)` 均采用**纯函数预生成状态帧数组**的设计，渲染与算法逻辑彻底解耦，便于单元测试断言每一步状态与最终结果。
- `DemoPlayer` 统一管理所有 `setTimeout` / `setInterval` 句柄，切换/关闭弹窗或点击「重播动画」时自动清理旧定时器，杜绝内存泄漏与动画重影。

---

## 四、二次开发与扩展指南

1. **新增训练关卡**：在 `src/js/lessons-data.js` 的 `LESSONS` 中追加对象，确保 `text` 仅包含美式 ASCII 字符与 `\n`（自动化测试会自动校验每个字符是否在 `KeyboardMap` 中有映射）。
2. **新增语法小百科词条**：在 `src/js/syntax-tips.js` 的 `KEYWORD_TIPS` 或 `SYMBOL_TIPS` 中追加词条，训练页会自动按光标上下文实时联动。
3. **新增挑战动画演示**：在 `src/js/demo-animator.js` 的 `DEMO_REGISTRY` 注册新的 `demoId` 和 `play(container, registerTimer)` 实现，并在对应挑战关卡设置 `demoId` 即可。

---

## 五、自动化测试与质量门禁

在仓库根目录执行：

```powershell
# 运行本项目专项测试（目录/文档检查 + HTML 资源校验 + node --check + 7 大核心单测）
python -m pytest -q study/hoi2026/CPP_typingtutor/tests/test_cpp_typing_tutor.py

# 运行全站主页接入测试
python -m pytest -q tests/test_index_hub.py
```
