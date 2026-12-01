# 架构设计与扩展指南（ARCHITECTURE）

## 1. 模块划分

本项目采用零构建、零外部依赖的模块化纯前端设计，所有 JS 模块采用兼容浏览器全局命名空间 `window.CppTyping` 与 Node.js `module.exports` 的 UMD 封装，既保证双击 `file:///.../index.html` 零 CORS 报错，又支持 `pytest + node` 自动化单测。

| 模块文件 | 职责 |
|---|---|
| `src/js/keyboard-map.js` | 美式 ANSI QWERTY 5 行键位定义、十指分工映射、异手 Shift 规则计算、错误指法提示文本生成 |
| `src/js/syntax-tips.js` | 25 个 C++ 关键字与 21 个核心符号的少儿友好解释，支持按光标上下文自动检索 |
| `src/js/lessons-data.js` | 4 大模式（共 29 关）内置题库、9 个 C++ 课程同步映射，以及薄弱键位动态题生成器 |
| `src/js/typing-engine.js` | 纯逻辑打字状态机 `TypingSession`（无 DOM 依赖），负责逐字符判定、退格、Tab 缩进、暂停计时、准确率/符号准确率/CPM/WPM 统计 |
| `src/js/storage.js` | `LocalStorage` 读写、内存降级保护、学习等级计算、盲打率统计、JSON 导入导出与重置 |
| `src/js/audio.js` | 纯 Web Audio API 合成柔和提示音，无外部 mp3/wav 资源 |
| `src/js/keyboard-view.js` | 虚拟键盘与双手十指条渲染器，支持 `full` / `simple` / `blind` 三档提示 |
| `src/js/app.js` | 视图路由、真实 `KeyboardEvent` 监听、输入法冲突拦截、语法小百科联动与弹窗控制 |

## 2. 异手 Shift 规则说明

`keyboard-map.js` 严格执行标准十指盲打的异手 Shift 规则：

- **左手按键需要 Shift**（如 `1-5` 对应的 `! @ # $ %` 以及左手大写字母）→ 自动高亮 **右 Shift（右手小指）**。
- **右手按键需要 Shift**（如 `{ } ( ) < > " : + * & ^ _ ? |` 以及右手大写字母）→ 自动高亮 **左 Shift（左手小指）**。

## 3. 准确率统计口径

遵循 PRD 6.2 节定义：

- `准确率 = 正确按键次数 / 实际按键尝试总次数 × 100%`
- 输入错误时不会中断练习，但会计入 `totalAttempts` 分母并累加至 `errorMap`，待用户按出正确字符后光标才前进。
- `CPM = 正确字符数 / 实际练习分钟数`，`WPM = Math.round(CPM / 5)`。

## 4. 如何跟随课程扩展新内容

1. **新增练习关卡**：打开 `src/js/lessons-data.js`，在 `LESSONS` 数组中追加一条包含 `id`、`mode`、`stage`、`title`、`subtitle`、`courseId`、`tipKey`、`summary`、`text` 的对象，并把 `id` 加入 `COURSES` 对应课程即可。
2. **新增语法解释**：打开 `src/js/syntax-tips.js`，在 `KEYWORD_TIPS` 或 `SYMBOL_TIPS` 中按相同结构新增词条即可自动在训练页生效。
