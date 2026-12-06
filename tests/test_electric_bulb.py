"""
电灯拉线开关实验室（math/electric_bulb）自动化测试：
1. 校验全部前端 JS 文件语法（node --check）
2. 校验 HTML / JS 不含原始 LaTeX 标记、原生 alert/confirm 或外部 CDN 依赖
3. 使用 Node 加载 js/math_engine.js 严格验算：
   - 原题 [2, 3, 5]（LCM=30, N=2010 -> 1005 亮；N=2015 余数截断）
   - 奇数互质 [3, 5, 7]（LCM=105 -> 60 亮 45 灭，L-D=15，逐步演化 105 -> 70 -> 63 -> 60）
   - 偶数非互质 [2, 4, 6]（LCM=12 -> 9 亮 3 灭，无互补配对，公式标记不可用）
   - 含 1 全翻 [1, 3, 5]（LCM=15 -> 6 亮 9 灭，L-D=-3）
   - 含 2 互质 [2, 3, 7]（LCM=42 -> 21 亮 21 灭，支持 k 与 k+21 互补配对）
   - CRT 二维余数网格（互质 3×5 满格 vs 非互质 2×4 / 4×6 出现空格）
   - 参数非法与超大 LCM 边界拦截
"""
from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BULB_DIR = ROOT / "math" / "electric_bulb"
JS_FILES = [
    BULB_DIR / "js" / "math_engine.js",
    BULB_DIR / "js" / "lesson_data.js",
    BULB_DIR / "js" / "audio.js",
    BULB_DIR / "js" / "ui.js",
]
CSS_FILES = [
    BULB_DIR / "css" / "style.css",
    BULB_DIR / "css" / "bulbs.css",
    BULB_DIR / "css" / "lesson.css",
]


def _run_node(script: str) -> str:
    res = subprocess.run(
        ["node", "-e", script],
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return res.stdout.strip()


def test_files_exist_and_js_syntax_valid():
    assert (BULB_DIR / "index.html").is_file(), "缺少 index.html"
    for css_file in CSS_FILES:
        assert css_file.is_file(), f"缺少样式文件: {css_file}"

    for js_file in JS_FILES:
        assert js_file.is_file(), f"缺少脚本文件: {js_file}"
        res = subprocess.run(
            ["node", "--check", str(js_file)],
            capture_output=True,
            text=True,
            encoding="utf-8",
        )
        assert res.returncode == 0, f"{js_file.name} 语法错误:\n{res.stderr}"


def test_no_raw_latex_native_dialogs_or_external_cdn():
    html = (BULB_DIR / "index.html").read_text(encoding="utf-8")
    assert "cdn.tailwindcss.com" not in html, "正式页面禁止依赖外部 Tailwind CDN"
    assert "fonts.googleapis.com" not in html, "正式页面禁止依赖外部 Google Fonts"

    targets = [(html, "index.html")] + [
        (f.read_text(encoding="utf-8"), f.name) for f in JS_FILES
    ]
    for content, name in targets:
        assert "$$" not in content, f"{name} 不应包含原始 LaTeX $$"
        assert "\\times" not in content, f"{name} 不应包含原始 LaTeX \\times"
        assert "\\le" not in content, f"{name} 不应包含原始 LaTeX \\le"
        assert not re.search(r"\b(alert|confirm)\s*\(", content), f"{name} 禁止使用原生 alert/confirm"


def test_classic_235_and_remainder_scaling():
    engine_path = str(BULB_DIR / "js" / "math_engine.js").replace("\\", "/")
    out = _run_node(
        f"""
        const E = require('{engine_path}');
        const p = E.analyzePeriod([2, 3, 5], [2, 3, 5]);
        const s2010 = E.scaleToTotalN(p, 2010);
        const s2015 = E.scaleToTotalN(p, 2015);
        const exp = E.computeExpectationAnalysis([2, 3, 5], [2, 3, 5]);
        console.log(JSON.stringify({{ p, s2010, s2015, exp }}));
        """
    )
    data = json.loads(out)
    p = data["p"]
    assert p["period"] == 30
    assert p["onCount"] == 15
    assert p["offCount"] == 15
    assert p["countBuckets"]["0"] == 8
    assert p["countBuckets"]["1"] == 14
    assert p["countBuckets"]["2"] == 7
    assert p["countBuckets"]["3"] == 1
    assert p["pairInfo"]["supported"] is True
    assert p["pairInfo"]["offset"] == 15
    assert p["pairInfo"]["guaranteedOpposite"] is True

    # 2010 = 30 * 67
    s2010 = data["s2010"]
    assert s2010["q"] == 67
    assert s2010["r"] == 0
    assert s2010["totalOn"] == 1005

    # 2015 = 30 * 67 + 5；前 5 盏为 1(0次亮), 2(1次灭), 3(1次灭), 4(1次灭), 5(1次灭) -> 余数区亮 1 盏
    s2015 = data["s2015"]
    assert s2015["q"] == 67
    assert s2015["r"] == 5
    assert s2015["remainderOn"] == 1
    assert s2015["totalOn"] == 1006

    # 期望公式核对
    exp = data["exp"]
    assert exp["formulaApplicable"] is True
    assert exp["formulaDiff"] == 0
    assert exp["actualDiff"] == 0


def test_custom_factor_variants_357_246_135_237():
    engine_path = str(BULB_DIR / "js" / "math_engine.js").replace("\\", "/")
    out = _run_node(
        f"""
        const E = require('{engine_path}');
        const r357 = {{
          p: E.analyzePeriod([3, 5, 7], [3, 5, 7]),
          exp: E.computeExpectationAnalysis([3, 5, 7], [3, 5, 7])
        }};
        const r246 = {{
          p: E.analyzePeriod([2, 4, 6], [2, 4, 6]),
          exp: E.computeExpectationAnalysis([2, 4, 6], [2, 4, 6])
        }};
        const r135 = {{
          p: E.analyzePeriod([1, 3, 5], [1, 3, 5]),
          exp: E.computeExpectationAnalysis([1, 3, 5], [1, 3, 5])
        }};
        const r237 = {{
          p: E.analyzePeriod([2, 3, 7], [2, 3, 7]),
          exp: E.computeExpectationAnalysis([2, 3, 7], [2, 3, 7])
        }};
        console.log(JSON.stringify({{ r357, r246, r135, r237 }}));
        """
    )
    data = json.loads(out)

    # 3, 5, 7 -> LCM=105, 60 亮 45 灭, L-D=15, 逐步 105 -> 70 -> 63 -> 60
    r357 = data["r357"]
    assert r357["p"]["period"] == 105
    assert r357["p"]["onCount"] == 60
    assert r357["p"]["offCount"] == 45
    assert r357["p"]["pairInfo"]["supported"] is False
    assert r357["exp"]["formulaApplicable"] is True
    assert r357["exp"]["formulaDiff"] == 15
    assert [s["onCount"] for s in r357["exp"]["steps"]] == [105, 70, 63, 60]

    # 2, 4, 6 -> LCM=12, 9 亮 3 灭, 非互质且不支持半周期互补配对
    r246 = data["r246"]
    assert r246["p"]["period"] == 12
    assert r246["p"]["onCount"] == 9
    assert r246["p"]["offCount"] == 3
    assert r246["p"]["pairInfo"]["supported"] is False
    assert r246["exp"]["formulaApplicable"] is False

    # 1, 3, 5 -> LCM=15, 6 亮 9 灭, L-D = (-1)*1*3 = -3
    r135 = data["r135"]
    assert r135["p"]["period"] == 15
    assert r135["p"]["onCount"] == 6
    assert r135["p"]["offCount"] == 9
    assert r135["exp"]["formulaApplicable"] is True
    assert r135["exp"]["formulaDiff"] == -3

    # 2, 3, 7 -> LCM=42, 21 亮 21 灭, 支持 k 与 k+21 互补配对
    r237 = data["r237"]
    assert r237["p"]["period"] == 42
    assert r237["p"]["onCount"] == 21
    assert r237["p"]["offCount"] == 21
    assert r237["p"]["pairInfo"]["supported"] is True
    assert r237["p"]["pairInfo"]["offset"] == 21
    assert r237["exp"]["formulaDiff"] == 0


def test_crt_grid_and_input_validation():
    engine_path = str(BULB_DIR / "js" / "math_engine.js").replace("\\", "/")
    out = _run_node(
        f"""
        const E = require('{engine_path}');
        const c35 = E.buildCrtGrid(3, 5);
        const c24 = E.buildCrtGrid(2, 4);
        const c46 = E.buildCrtGrid(4, 6);
        const badEmpty = E.normalizeFactors([]);
        const badHuge = E.normalizeFactors([7, 11, 13]);
        const dedup = E.normalizeFactors([6, 2, 4, 2]);
        console.log(JSON.stringify({{ c35, c24, c46, badEmpty, badHuge, dedup }}));
        """
    )
    data = json.loads(out)

    # 互质 3 与 5：15 格全满
    assert data["c35"]["isCoprime"] is True
    assert data["c35"]["filledCells"] == 15
    assert data["c35"]["emptyCells"] == 0

    # 非互质 2 与 4：8 格仅填 4 格，4 格为空
    assert data["c24"]["isCoprime"] is False
    assert data["c24"]["filledCells"] == 4
    assert data["c24"]["emptyCells"] == 4

    # 非互质 4 与 6：24 格仅填 12 格，12 格为空
    assert data["c46"]["isCoprime"] is False
    assert data["c46"]["filledCells"] == 12
    assert data["c46"]["emptyCells"] == 12

    # 边界拦截与去重排序
    assert data["badEmpty"]["valid"] is False
    assert data["badHuge"]["valid"] is False
    assert data["dedup"]["valid"] is True
    assert data["dedup"]["factors"] == [2, 4, 6]
    assert data["dedup"]["period"] == 12


def test_inclusion_exclusion_and_venn_regions():
    engine_path = str(BULB_DIR / "js" / "math_engine.js").replace("\\", "/")
    out = _run_node(
        f"""
        const E = require('{engine_path}');
        const ie235 = E.computeInclusionExclusion([2, 3, 5], [2, 3, 5]);
        const ie246 = E.computeInclusionExclusion([2, 4, 6], [2, 4, 6]);
        const ie357 = E.computeInclusionExclusion([3, 5, 7], [3, 5, 7]);
        const ie23  = E.computeInclusionExclusion([2, 3], [2, 3]);
        console.log(JSON.stringify({{ ie235, ie246, ie357, ie23 }}));
        """
    )
    data = json.loads(out)

    # 2, 3, 5: 30 - (15+10+6) + 2*(5+3+2) - 4*(1) = 15
    ie235 = data["ie235"]
    assert ie235["parityFormulaOn"] == 15
    assert [lv["sumCount"] for lv in ie235["levels"]] == [31, 10, 1]
    assert len(ie235["venn"]["regions"]["0"]) == 8   # 拉 0 次
    assert len(ie235["venn"]["regions"]["7"]) == 1   # 拉 3 次（30 号）

    # 2, 4, 6（非互质！容斥公式依然 100% 精确）: 12 - (6+3+2) + 2*(3+2+1) - 4*(1) = 12 - 11 + 12 - 4 = 9
    ie246 = data["ie246"]
    assert ie246["parityFormulaOn"] == 9
    assert [lv["sumCount"] for lv in ie246["levels"]] == [11, 6, 1]
    assert len(ie246["venn"]["regions"]["0"]) == 6   # 6 个奇数

    # 3, 5, 7: 105 - (35+21+15) + 2*(7+5+3) - 4*(1) = 105 - 71 + 30 - 4 = 60
    ie357 = data["ie357"]
    assert ie357["parityFormulaOn"] == 60

    # 2, 3（双集合韦恩图）: 6 - (3+2) + 2*(1) = 3
    ie23 = data["ie23"]
    assert ie23["parityFormulaOn"] == 3
    assert ie23["venn"]["k"] == 2
    assert len(ie23["venn"]["regions"]["3"]) == 1    # 6 号灯被拉 2 次

