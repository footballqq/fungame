"""C++ Typing Tutor (study/hoi2026/CPP_typingtutor) 自动化测试套件"""
from pathlib import Path
import re
import subprocess

PROJECT_ROOT = Path(__file__).resolve().parent.parent
INDEX_HTML = PROJECT_ROOT / "index.html"
SRC_JS_DIR = PROJECT_ROOT / "src" / "js"
SRC_CSS_DIR = PROJECT_ROOT / "src" / "css"
DOCS_DIR = PROJECT_ROOT / "docs"
JS_TEST_SCRIPT = Path(__file__).resolve().parent / "run_js_tests.mjs"


def test_project_directory_structure_and_docs():
    assert INDEX_HTML.is_file(), "缺少主入口 index.html"
    assert (PROJECT_ROOT / "README.md").is_file(), "缺少项目总览 README.md"
    assert (DOCS_DIR / "USER_GUIDE.md").is_file(), "缺少 docs/USER_GUIDE.md"
    assert (DOCS_DIR / "ARCHITECTURE.md").is_file(), "缺少 docs/ARCHITECTURE.md"
    assert (DOCS_DIR / "TEST_CHECKLIST.md").is_file(), "缺少 docs/TEST_CHECKLIST.md"


def test_html_assets_exist_and_no_disallowed_patterns():
    html = INDEX_HTML.read_text(encoding="utf-8")

    # 校验所有引用的本地 CSS / JS 文件真实存在
    refs = re.findall(r'(?:href|src)="([^"?]+)(?:\?[^"]*)?"', html)
    assert len(refs) >= 10, "index.html 应正确引用模块化 CSS 与 JS"
    for ref in refs:
        assert not ref.startswith("http"), f"应保持零外部 CDN 依赖: {ref}"
        asset_path = PROJECT_ROOT / ref
        assert asset_path.is_file(), f"引用的静态资源不存在: {ref}"

    # 严禁使用 ES module script 以保证双击 file://index.html 在 Safari/Chrome 离线零报错
    assert 'type="module"' not in html

    # 严禁残留原始 LaTeX 标记
    assert "$$" not in html
    assert "\\times" not in html

    # 验证网页内嵌「使用说明」视图与双轨切换器完备
    assert 'id="viewGuide"' in html
    assert 'id="btnNavGuide"' in html
    assert 'id="btnTrackCpp"' in html
    assert 'id="btnTrackNce"' in html
    assert 'id="btnFullscreen"' in html
    assert 'id="progressChartContainer"' in html
    assert 'id="templateModal"' in html
    assert 'id="btnNewTemplate"' in html
    assert "为什么这么设计" in html
    assert "这个项目适合谁" in html
    assert "如何使用" in html


def test_js_syntax_and_no_native_dialogs():
    js_files = sorted(SRC_JS_DIR.glob("*.js"))
    assert len(js_files) == 11, "应包含 11 个核心前端 JS 模块（含 nce-data.js 与 stats-chart.js）"

    for js_file in js_files:
        content = js_file.read_text(encoding="utf-8")
        assert not re.search(r"\b(?:alert|confirm|prompt)\s*\(", content), (
            f"{js_file.name} 不应使用浏览器原生 alert/confirm/prompt"
        )
        proc = subprocess.run(
            ["node", "--check", str(js_file)],
            capture_output=True,
            text=True,
            check=False,
        )
        assert proc.returncode == 0, f"JS 语法检查失败 ({js_file.name}): {proc.stderr}"


def test_core_js_logic_suite():
    proc = subprocess.run(
        ["node", str(JS_TEST_SCRIPT)],
        capture_output=True,
        text=True,
        check=False,
    )
    assert proc.returncode == 0, f"Node 单元测试失败:\nSTDOUT:\n{proc.stdout}\nSTDERR:\n{proc.stderr}"
    assert "ALL_JS_TESTS_PASSED" in proc.stdout
