# 毛笔字工坊 · 上游同步与本地定制记录

本项目由本地上游仓库 `E:\users\kpan\BaiduSyncdisk\program\aigc\REA\maobizi\src\` 移植而来（去除了 `.git`），并在此基础上做了若干面向 `fungame` 平台的本地优化。

- **当前已同步的上游基线提交**：`6b0a0be`（2026-12-14，含底本字体骨架、稿纸断行修正等）

---

## 一、本地定制清单（仅涉及 4 个文件）

除以下 4 个文件外，其余所有文件（`data/*`、`help/*`、`help.html`、`report.html`、`js/brush-engine.js`、`tools/*`）均**与上游保持完全一致**，同步时可直接覆盖。

### 1. 手机 / iPad 顶栏弹出菜单（`#moreWrap` / `#morePop`）
- **`index.html`**：在 `.actions` 内 `#btnPanel` 之后增加 `#moreWrap`（含 `#btnMore` 按钮及 `#morePop` 弹出菜单，内含 `#themesMob` 纸色切换、`data-trigger` 复用按钮及文档链接）。
- **`css/app.css`**：新增 `.more-wrap`、`.more-pop`、`.more-row`、`.more-item` 等样式；在 `@media (max-width: 900px)` 中隐藏桌面端次级按钮（`#themes, #btnClear, #btnPng, #btnSvg, #btnPdf, #btnPrint, .docs`），显示 `.more-wrap`。
- **`js/app.js`**：
  - `bindControls()` 中绑定 `#themesMob` 到 `segSyncs`，绑定 `#btnMore`/`#morePop` 的展开、外部点击/`Escape` 关闭及 `[data-trigger]` 委托点击。
  - `setTheme(t)` 中同步更新 `#themes button, #themesMob button` 的 `aria-pressed`。

### 2. 手机 / iPad 侧栏抽屉与遮罩（`.panel` + `#panelBackdrop`）
- **`index.html`**：在 `#panel` 顶部增加 `.panel-mob-head`（含 `#btnPanelClose`「完成」按钮）；在 `</aside>` 后增加 `<div class="panel-backdrop" id="panelBackdrop" aria-hidden="true"></div>`。
- **`css/app.css`**：在 `@media (max-width: 900px)` 中将 `.panel` 改为绝对定位滑出抽屉（`transform: translateX(-105%)`），通过 `.panel:not(.hidden) + .panel-backdrop` 显示半透明遮罩。
- **`js/app.js`**：
  - `bindControls()` 中绑定 `#btnPanelClose` 与 `#panelBackdrop` 点击收起侧栏。
  - `boot()` 开头增加 `if (window.innerWidth <= 900) $('#panel').classList.add('hidden');`，窄屏默认收起侧栏。

### 3. 移动端视口、安全区、触控热区与文档页适配
- **`css/app.css`**：`html, body` 使用 `height: 100dvh`，`body`、`.panel`、`.toast` 适配 `env(safe-area-inset-*)`；`.dlg` 使用 `width: min(300px, calc(100vw - 32px))`；`@media (max-width: 900px)` 下放大按钮/滑块/复选框热区，并将 `textarea, input[type="text"], select.sel` 设为 `16px` 防止 iOS Safari 自动放大。
- **`css/doc.css`**：新增 `@media (max-width: 600px)`，将目录改为单栏、缩减内边距，并为 `table` 开启横向滚动。

### 4. 默认进入「手写」模式
- **`index.html`**：`#modes` 中 `data-mode="write"` 设为 `aria-pressed="true"`，`data-mode="compose"` 设为 `false`。
- **`js/app.js`**：`state.mode` 默认值设为 `'write'`（原上游为 `'compose'`）。

### 5. 首次访问简短说明弹窗（`#welcomeDlg`）
- **`index.html`**：在 `#dlg` 后新增 `<dialog id="welcomeDlg" class="dlg dlg-welcome">`（含 `#welcomeOk`「开始挥毫」按钮）。
- **`css/app.css`**：新增 `.dlg-welcome`、`.welcome-head`、`.welcome-list` 样式。
- **`js/app.js`**：新增 `LS_WELCOMED = 'maobizi.welcomed.v1'`，在 `boot()` 末尾调用 `maybeShowWelcome()`，仅在首次访问时弹出说明并在确认/关闭后写入 `localStorage`。

### 6. 其他小调整
- **`js/app.js`**：
  - 字库加载失败提示改为 `字库加载失败：请通过本地 HTTP 服务器打开`（不依赖 `start.bat`）。
  - `ensureBase()` 与 `needTier2()` 切换/加载大字库（约 18MB）时在舞台正中央展示 `#busyOverlay` 加载浮层（带旋转指示与说明），完成后自动收起并提示。
  - `layoutBook()` 取消过早的 `partsOf(true)` 全页均分，改为优先排满每页（仅在末页少于 3 行时从上一页微调 1–2 行），避免长文首末留出大段空行。

---

## 二、后续上游更新统一同步流程（SOP）

当 `REA/maobizi` 有新提交时，按以下 4 步同步到 `fungame/literature/maobizi/`：

1. **查看上游自上次基线以来的改动**：
   ```powershell
   git -C 'E:\users\kpan\BaiduSyncdisk\program\aigc\REA\maobizi' log <上次基线commit>..HEAD --oneline
   git -C 'E:\users\kpan\BaiduSyncdisk\program\aigc\REA\maobizi' diff --stat <上次基线commit>..HEAD -- src/
   ```
2. **直接覆盖无定制的文件**：将 `data/`、`help/`、`help.html`、`report.html`、`js/brush-engine.js`、`tools/` 从 `REA/maobizi/src/` 直接复制过来。
3. **合并 4 个定制文件**：针对 `src/index.html`、`src/css/app.css`、`src/css/doc.css`、`src/js/app.js` 查看 `git diff <上次基线commit>..HEAD`，将上游新增功能合入本地对应文件（或用上游新版为底，按第一节清单重新打入 5 处定制），并更新本文档顶部的基线 commit 号。
4. **运行门禁校验**：
   ```powershell
   python -m pytest -q tests/test_index_hub.py tests/test_maobizi.py
   node literature/maobizi/tools/selftest-geometry.mjs
   ```
