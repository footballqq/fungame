import os
import subprocess
from bs4 import BeautifulSoup

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CUBES_DIR = os.path.join(PROJECT_ROOT, "math", "cubes_line")
INDEX_HTML = os.path.join(PROJECT_ROOT, "index.html")


def test_cubes_line_files_exist():
    """验证 cubes_line 模块文件齐备且非空"""
    required_files = [
        "index.html",
        "css/style.css",
        "css/lab.css",
        "css/quiz.css",
        "js/math_engine.js",
        "js/scene3d.js",
        "js/quiz_data.js",
        "js/ui.js",
        "js/audio.js",
    ]
    for rel_path in required_files:
        full_path = os.path.join(CUBES_DIR, rel_path)
        assert os.path.isfile(full_path), f"缺少文件: {full_path}"
        assert os.path.getsize(full_path) > 0, f"文件为空: {full_path}"


def test_no_raw_latex_or_native_dialogs():
    """验证网页与教学数据中无残留 LaTeX 标记或原生 alert/confirm"""
    files_to_check = [
        os.path.join(CUBES_DIR, "index.html"),
        os.path.join(CUBES_DIR, "js", "quiz_data.js"),
        os.path.join(CUBES_DIR, "js", "ui.js"),
    ]
    forbidden_tokens = ["$$", "\\times", "\\le", "\\ge", "\\gcd", "alert(", "confirm("]
    for fpath in files_to_check:
        with open(fpath, "r", encoding="utf-8") as f:
            content = f.read()
        for tok in forbidden_tokens:
            assert tok not in content, f"文件 {fpath} 中不应包含禁用标记 {tok}"


def test_math_engine_via_node():
    """使用 Node.js 验证 math_engine.js 核心数学计算与穿面/穿棱/穿顶点逻辑"""
    js_script = """
    import { computeDiagonalData } from './math/cubes_line/js/math_engine.js';
    import { THINKING_QUESTIONS, DEEP_TIMELINE_643 } from './math/cubes_line/js/quiz_data.js';
    import assert from 'node:assert/strict';

    const d300 = computeDiagonalData(300, 200, 100);
    assert.equal(d300.totalN, 400);
    assert.equal(d300.topN, 400);

    const d321 = computeDiagonalData(3, 2, 1);
    assert.equal(d321.totalN, 4);
    assert.equal(d321.cubes.length, 4);
    assert.deepEqual(d321.counts, { face: 3, edge: 0, vertex: 0 });

    const d324 = computeDiagonalData(3, 2, 4);
    assert.equal(d324.totalN, 6);
    assert.equal(d324.topN, 4);
    assert.equal(d324.cubes.length, 6);

    const d322 = computeDiagonalData(3, 2, 2);
    assert.equal(d322.totalN, 4);
    assert.equal(d322.counts.edge, 1);

    const d642 = computeDiagonalData(6, 4, 2);
    assert.equal(d642.totalN, 8);
    assert.equal(d642.counts.vertex, 1);

    const d1286 = computeDiagonalData(12, 8, 6);
    assert.equal(d1286.totalN, 16);
    assert.equal(THINKING_QUESTIONS[4].answer, 16);

    const d643 = computeDiagonalData(6, 4, 3);
    assert.equal(d643.totalN, 8);
    assert.deepEqual(d643.counts, { face: 4, edge: 3, vertex: 0 });
    assert.equal(THINKING_QUESTIONS.length, 7);
    assert.equal(THINKING_QUESTIONS[6].answer, 3);
    assert.equal(DEEP_TIMELINE_643.length, 8);
    console.log('MATH_ENGINE_OK');
    """
    res = subprocess.run(
        ["node", "--input-type=module", "-e", js_script],
        cwd=PROJECT_ROOT,
        capture_output=True,
        text=True,
        check=True,
    )
    assert "MATH_ENGINE_OK" in res.stdout


def test_index_integration_cubes_line():
    """验证根目录 index.html 已在 olympiad 专区正确接入长方体体对角线穿格探秘"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()
    soup = BeautifulSoup(html, "html.parser")
    link = soup.find("a", href="math/cubes_line/index.html")
    assert link is not None, "主页必须包含 math/cubes_line/index.html 入口"
    card = link.find_parent("div", class_="game-card")
    assert card is not None
    assert card.get("data-category") == "olympiad"
    hrefs = [a["href"] for a in card.find_all("a")]
    assert "math/cubes_line/index.html?mode=lab" in hrefs
