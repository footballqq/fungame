import os
import subprocess
import pytest
from bs4 import BeautifulSoup

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAOBIZI_DIR = os.path.join(PROJECT_ROOT, "literature", "maobizi")
INDEX_HTML = os.path.join(PROJECT_ROOT, "index.html")


def test_maobizi_clean_copy_no_git():
    """验证 literature/maobizi 已清理 .git 且核心文件完整"""
    assert os.path.isdir(MAOBIZI_DIR), "literature/maobizi 目录必须存在"
    assert not os.path.exists(os.path.join(MAOBIZI_DIR, ".git")), "不能包含 .git 目录"

    required_files = [
        "index.html",
        "help.html",
        "report.html",
        os.path.join("css", "app.css"),
        os.path.join("css", "doc.css"),
        os.path.join("js", "app.js"),
        os.path.join("js", "brush-engine.js"),
        os.path.join("data", "styles.json"),
        os.path.join("data", "strokes-1.json"),
        os.path.join("data", "strokes-2.json"),
        os.path.join("data", "strokes-xing.json"),
        os.path.join("data", "strokes-cao.json"),
        os.path.join("data", "strokes-mkai.json"),
        os.path.join("data", "samples.json"),
        "UPSTREAM_CUSTOMIZATIONS.md",
    ]
    for rel in required_files:
        path = os.path.join(MAOBIZI_DIR, rel)
        assert os.path.isfile(path), f"缺少必要文件: {rel}"


def test_maobizi_mobile_adaptation_markup_and_css():
    """验证毛笔字工坊已具备手机/Pad 适配结构（弹出菜单、抽屉遮罩、100dvh）"""
    with open(os.path.join(MAOBIZI_DIR, "index.html"), "r", encoding="utf-8") as f:
        html = f.read()
    soup = BeautifulSoup(html, "html.parser")

    for el_id in ["moreWrap", "btnMore", "morePop", "themesMob", "panelBackdrop", "btnPanelClose", "welcomeDlg", "welcomeOk", "segBase"]:
        assert soup.find(id=el_id) is not None, f"缺少移动端适配或欢迎引导元素 #{el_id}"

    write_btn = soup.select_one('#modes button[data-mode="write"]')
    compose_btn = soup.select_one('#modes button[data-mode="compose"]')
    assert write_btn is not None and write_btn.get("aria-pressed") == "true", "默认应处于手写模式"
    assert compose_btn is not None and compose_btn.get("aria-pressed") == "false"

    with open(os.path.join(MAOBIZI_DIR, "js", "app.js"), "r", encoding="utf-8") as f:
        js_src = f.read()
    assert "mode: 'write'" in js_src, "app.js 默认模式应为 write"
    assert "maobizi.welcomed.v1" in js_src, "app.js 应使用 localStorage 记录首次访问引导"

    with open(os.path.join(MAOBIZI_DIR, "css", "app.css"), "r", encoding="utf-8") as f:
        css = f.read()
    assert "100dvh" in css, "app.css 应使用 100dvh 适配移动端动态视口"
    assert "@media (max-width: 900px)" in css, "app.css 应包含 <= 900px 平板/手机响应式规则"
    assert ".more-pop" in css, "app.css 应包含弹出菜单样式 .more-pop"


def test_maobizi_registered_in_hub_humanities():
    """验证毛笔字工坊已收录在主页文史地理专区"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()
    soup = BeautifulSoup(html, "html.parser")

    link = soup.find("a", href="literature/maobizi/index.html")
    assert link is not None, "主页必须包含 literature/maobizi/index.html 入口"
    card = link.find_parent("div", class_="game-card")
    assert card is not None
    assert card.get("data-category") == "humanities", "毛笔字工坊应归属 humanities 专区"
    sec = card.find_parent("section", class_="category-section")
    assert sec is not None and sec.get("data-section-category") == "humanities"


def test_maobizi_js_syntax():
    """使用 node --check 校验前端 JS 语法"""
    for rel in [os.path.join("js", "app.js"), os.path.join("js", "brush-engine.js")]:
        js_path = os.path.join(MAOBIZI_DIR, rel)
        res = subprocess.run(["node", "--check", js_path], capture_output=True, text=True)
        assert res.returncode == 0, f"{rel} 语法校验失败: {res.stderr}"


def test_mobile_adaptation_doc_exists():
    """验证手机/Pad 适配指南文档已创建"""
    doc_path = os.path.join(PROJECT_ROOT, "doc", "MOBILE_ADAPTATION_GUIDE.md")
    assert os.path.isfile(doc_path), "doc/MOBILE_ADAPTATION_GUIDE.md 必须存在"
    with open(doc_path, "r", encoding="utf-8") as f:
        content = f.read()
    assert len(content.strip()) > 200, "适配指南文档内容过短"
