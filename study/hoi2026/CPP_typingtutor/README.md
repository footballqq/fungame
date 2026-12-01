# C++ Typing Tutor（少儿 C++ 编程盲打训练 · P0 正式版）

面向小学三至四年级 C++ 初学者的纯前端离线编程盲打训练工具。**盲打优先、准确率优先、特殊符号专精、同步 C++ 课程进度、边敲代码边懂基础语法**。

## 快速开始

1. 直接双击本目录下的 `index.html`，用 **Chrome** 或 **Safari** 打开即可运行（零后端、零安装、零外部 CDN，完全离线可用）。
2. 开始练习前，请将系统输入法切换到 **美式英文（ABC）**。
3. 建议每天练习 10～15 分钟，优先追求 **95% 以上准确率** 与正确十指习惯，再逐步切换到「简化提示」和「盲打模式」。

## 目录结构

```text
CPP_typingtutor/
├── index.html                  # 应用主入口（双击浏览器打开即可运行）
├── README.md                   # 项目总览与快速入门
├── readme.txt                  # 原始产品设计文档（PRD）
├── docs/                       # 项目文档目录
│   ├── USER_GUIDE.md           # 详细使用说明、每日训练建议与 macOS 兼容性提示
│   ├── ARCHITECTURE.md         # 模块架构设计与课程/语法扩展指南
│   └── TEST_CHECKLIST.md       # P0 功能测试清单与验收记录
├── src/                        # 程序源码目录
│   ├── css/
│   │   ├── variables.css       # 设计变量、柔和护眼配色与十指色系
│   │   ├── layout.css          # 首页、关卡页、训练页、进度页布局
│   │   ├── keyboard.css        # 美式 ANSI QWERTY 虚拟键盘与双手十指提示样式
│   │   └── components.css      # 文本输入区、语法小百科卡片、弹窗与 Toast
│   └── js/
│       ├── keyboard-map.js     # 标准美式 QWERTY 键位映射、十指分工与左右 Shift 异手规则
│       ├── syntax-tips.js      # 少儿友好型 C++ 语法小百科（if/else/for/while/{}[]()<> 等）
│       ├── lessons-data.js     # P0 内置题库（4大模式 + 课程同步 + 薄弱键位热身生成）
│       ├── typing-engine.js    # 打字状态机、准确率(按实际按键尝试次数)/CPM/符号准确率统计
│       ├── storage.js          # LocalStorage 持久化、等级计算、JSON 导入导出与二次确认重置
│       ├── audio.js            # 纯 Web Audio API 柔和合成音效（支持静音开关）
│       ├── keyboard-view.js    # 虚拟键盘视图（完整提示 / 简化提示 / 盲打模式）
│       └── app.js              # 主应用控制器与真实键盘事件处理
└── tests/                      # 自动化测试目录
    ├── run_js_tests.mjs        # Node.js 核心引擎与键位逻辑单元测试
    └── test_cpp_typing_tutor.py # pytest 端到端结构、语法与逻辑测试
```

## 核心特色（紧扣 P0 落地）

- **C++ 特殊符号专项**：专攻 `{}`、`[]`、`()`、`<>`、`;`、`#`、`"`、`'`、`<<`、`>>` 等高频编程符号，严格按**异手 Shift 原则**同时高亮目标主键与左/右 Shift 键（例如输入 `{` 提示「左手小指按住左 Shift + 右手小指按 `[`」）。
- **渐进式盲打引导**：支持「完整提示（键位+Shift+双手十指）→ 简化提示（仅键位+Shift）→ 盲打模式」三档一键切换，先建立肌肉记忆再逐步隐藏提示。
- **跟着 C++ 课程走**：内置「输出 → 变量 → 输入 → 条件判断 → 循环 → 数组 → 函数」课程同步快捷入口，学完循环即可直接练习 `for`、`while` 与循环代码片段。
- **语法小百科（边打字边懂语法）**：练习关键字（如 `if`、`else`、`for`、`while`、`int`、`cout`、`cin`、`return`）和符号时，上方卡片实时用孩子能听懂的大白话讲解它们的用途与工作原理，并附简短示例（可一键开关）。
- **本地记录与薄弱键位复盘**：LocalStorage 自动保存练习时长、准确率历史与薄弱键位，支持一键生成「薄弱键位专项练习」，并支持 JSON 备份导出/导入。

## 运行自动化测试

在仓库根目录或本目录下执行：

```powershell
python -m pytest -q study/hoi2026/CPP_typingtutor/tests/test_cpp_typing_tutor.py
```

详细说明请查阅 `docs/USER_GUIDE.md`、`docs/ARCHITECTURE.md` 与 `docs/TEST_CHECKLIST.md`。
