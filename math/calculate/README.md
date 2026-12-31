# 计算巧算小达人

基于《高思学校竞赛数学导引》（3~6 年级）12 讲计算类讲次、383 道原书题的**针对性计算巧算练习网页**。纯静态 SPA，无需构建。

## 运行

```powershell
cd E:\users\kpan\BaiduSyncdisk\doc\DingDang\study\math\calculate
python -X utf8 tools\serve.py        # 默认 8090 端口，可跟参数改端口
# 打开 http://127.0.0.1:8090
```

> - 项目自带 `tools/serve.py`（带 no-cache 头）：改完代码刷新页面立即生效，不会读到浏览器缓存的旧 JS。
> - 若之前用过 `python -m http.server` 且页面行为异常，请 **Ctrl+F5 强制刷新**一次清除旧缓存。
> - 直接双击 `index.html`（file:// 协议）因 ES 模块 CORS 限制无法加载，请用本地服务。

## 功能

- **课程列表**：12 讲卡片（年级/技巧方向/题量/进度/摸底成绩）
- **课件页**：每讲 3~6 个解题套路（本质 → 步骤 → 例题 → 易错点），KaTeX 公式渲染
- **学前摸底（预考试）**：每讲 5~6 题覆盖各套路与难度梯度 → 输出薄弱套路报告 → 一键针对性练习；摸底高分可直接跳过高星题
- **方法论专项练习**：按单个套路刷题
- **整讲练习**：按篇目（兴趣/拓展/超越）与星级筛选
- **综合挑战**：跨讲次混排组卷（年级/篇目/星级/题量筛选），从易到难
- **试卷模式**：课件页/综合挑战一键生成 A4 可打印试卷——自选题数（5~20）、两栏排版、题间留计算空间、末页附参考答案（可关闭）、换一批重出；浏览器打印即得纸质卷
- **双人对战**：同屏轮流答题 + 限时 + 星级积分制
- **错题本**：错题列表与一键重做
- **游戏化**：连击、积分（星级加权）、摸底徽章，localStorage 持久化

## 目录结构

```
calculate/
├── index.html                  # 入口
├── css/style.css
├── js/                         # ES 模块（data/storage/engine/ui/main + views/）
├── data/
│   ├── catalog.json            # 12 讲总目录
│   ├── problems/*.json         # 分讲题库（383 题，含题干/答案/详解/星级/篇目）
│   ├── methods/*.methods.json  # 分讲方法论 + 判分规则（12 份）
│   └── images/                 # 题目配图（数阵图等必需）
├── tools/extract_problems.py   # 题库抽取脚本（数据源见下）
├── tests/                      # node 测试（数据校验 + 判分单测）
└── Docs/                       # 需求/验收/架构/数据规范文档
```

## 数据来源链路

```
高思导引 4 册扫描 PDF
  → DeepSeek-OCR 结构化（gaosi_data_bundle/data/gaosi_ocr/）
  → tools/extract_problems.py 按《高思导引计算相关内容清单.md》定稿范围抽取
  → data/problems/ + data/images/
  → 各讲方法论与判分数据（data/methods/）
```

- 清单定稿：[高思导引计算相关内容清单.md](高思导引计算相关内容清单.md)（12 讲 383 题）
- 抽取重跑：`python -X utf8 tools/extract_problems.py`

## 测试

```powershell
node tests/run_all.js
```

覆盖：数据完整性（id/字段/映射覆盖/判分结构）、判分逻辑（分数/小数/容差/多空）。

## 版本管理（git）

仓库位于本目录（独立仓库，main 分支）。约定：

```powershell
git add -A && git commit -m "改动摘要"   # 每完成一个功能/修复就提交一次
git tag -a v1.1 -m "说明"               # 阶段性稳定点打 tag（如数据补齐、新模块上线）
node tests/run_all.js                    # 提交涉及数据/判分逻辑前先跑一遍，保证全绿
```

- `data/` 是核心资产（题库/方法论/判分/配图），**必须随代码一起入库**；
- 手改数据前先跑 `tools/extract_problems.py` / `tools/verify_answers.py` 重新生成或校验，提交时在 message 里注明改了哪讲哪些题；
- 当前版本标签：`v1.0`（2026-12-28）。

## 文档索引

- [Docs/验收标准.md](Docs/验收标准.md) — 分系列验收清单与里程碑
- [Docs/架构设计.md](Docs/架构设计.md) — 技术选型、模块、判分规则、游戏化设计
- [Docs/数据规范.md](Docs/数据规范.md) — 全部 JSON schema 与约束
