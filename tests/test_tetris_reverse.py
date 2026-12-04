import os
import re
import subprocess
from bs4 import BeautifulSoup

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAME_DIR = os.path.join(PROJECT_ROOT, "oldgame", "tetris_reverse")
GAME_HTML = os.path.join(GAME_DIR, "index.html")
BUNDLE_JS = os.path.join(GAME_DIR, "dist", "bundle.js")
LEVELS_TS = os.path.join(GAME_DIR, "src", "levels.ts")
PLATFORM_TS = os.path.join(GAME_DIR, "src", "platform.ts")
INDEX_HTML = os.path.join(PROJECT_ROOT, "index.html")


def test_tetris_reverse_files_exist():
    """验证新版逆向方块对决核心文件与本地字体完备"""
    required = [
        GAME_HTML,
        os.path.join(GAME_DIR, "styles.css"),
        BUNDLE_JS,
        LEVELS_TS,
        PLATFORM_TS,
        os.path.join(GAME_DIR, "src", "main.ts"),
        os.path.join(GAME_DIR, "src", "ai.ts"),
        os.path.join(GAME_DIR, "src", "blocks.ts"),
        os.path.join(GAME_DIR, "assets", "fonts", "ChakraPetch-Bold.ttf"),
        os.path.join(GAME_DIR, "assets", "fonts", "SpaceMono-Bold.ttf"),
    ]
    for path in required:
        assert os.path.isfile(path), f"缺少必要文件: {path}"


def test_tetris_reverse_offline_ready_and_no_latex():
    """验证页面零外部 CDN 依赖、无原生弹窗且无 LaTeX 残留"""
    with open(GAME_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    assert "https://" not in html and "http://" not in html, "游戏入口不应包含外部 HTTP/HTTPS 依赖"
    assert "$$" not in html and "\\times" not in html, "页面不应包含未渲染 LaTeX 标记"
    assert "第 1–12 关" in html, "规则手册应反映 12 关梯度"

    with open(BUNDLE_JS, "r", encoding="utf-8") as f:
        bundle = f.read()
    assert "window.alert(" not in bundle and "window.confirm(" not in bundle


def test_tetris_reverse_12_levels_and_bundle_syntax():
    """验证 12 个关卡配置与编译后 bundle.js 语法正确"""
    res = subprocess.run(["node", "--check", BUNDLE_JS], capture_output=True, text=True)
    assert res.returncode == 0, f"bundle.js 语法校验失败: {res.stderr}"

    with open(LEVELS_TS, "r", encoding="utf-8") as f:
        levels_src = f.read()

    ids = [int(m) for m in re.findall(r"^\s*id:\s*(\d+),", levels_src, re.MULTILINE)]
    assert ids == list(range(1, 13)), f"关卡 ID 应为 1..12，当前为: {ids}"

    turn_limits = [int(m) for m in re.findall(r"^\s*turnLimit:\s*(\d+),", levels_src, re.MULTILINE)]
    assert len(turn_limits) == 12
    assert all(24 <= t <= 50 for t in turn_limits), f"回合数应在合理范围: {turn_limits}"

    mistakes = [float(m) for m in re.findall(r"^\s*mistakeChance:\s*([0-9.]+),", levels_src, re.MULTILINE)]
    assert len(mistakes) == 12
    for i in range(1, len(mistakes)):
        assert mistakes[i] <= mistakes[i - 1], f"mistakeChance 应随关卡递减: {mistakes}"

    with open(PLATFORM_TS, "r", encoding="utf-8") as f:
        platform_src = f.read()
    assert "LEVELS.length" in platform_src, "platform.ts 应使用 LEVELS.length 而非硬编码 6"


def test_index_hub_links_tetris_reverse():
    """验证主页已接入新版逆向方块对决"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")
    new_link = soup.find("a", href="oldgame/tetris_reverse/index.html")
    assert new_link is not None, "主页必须包含 oldgame/tetris_reverse/index.html 入口"
    card = new_link.find_parent("div", class_="game-card")
    assert card is not None
    assert card.get("data-category") == "boardgame"


def test_mobile_fullscreen_and_compact_layout():
    """验证手机端全屏按钮与精简布局规则存在"""
    with open(GAME_HTML, "r", encoding="utf-8") as f:
        html = f.read()
    assert 'id="btn-fullscreen"' in html
    assert "viewport-fit=cover" in html

    with open(os.path.join(GAME_DIR, "styles.css"), "r", encoding="utf-8") as f:
        css = f.read()
    assert ".pseudo-fullscreen" in css
    assert ".ai-thought-pill" in css
    assert ".dock-status-strip" in css

