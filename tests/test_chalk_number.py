import os
import subprocess
from bs4 import BeautifulSoup

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAME_DIR = os.path.join(PROJECT_ROOT, "math", "chalk_number")
GAME_HTML = os.path.join(GAME_DIR, "index.html")
GAME_CSS = os.path.join(GAME_DIR, "styles.css")
GAME_BUNDLE = os.path.join(GAME_DIR, "dist", "bundle.js")
INDEX_HTML = os.path.join(PROJECT_ROOT, "index.html")


def test_chalk_number_files_exist():
    """验证黑板密码游戏核心文件与本地静态资源完整存在"""
    required_files = [
        GAME_HTML,
        GAME_CSS,
        GAME_BUNDLE,
        os.path.join(GAME_DIR, "assets", "textures", "chalkboard_bg.png"),
        os.path.join(GAME_DIR, "assets", "fonts", "SpaceMono-Regular.ttf"),
        os.path.join(GAME_DIR, "assets", "fonts", "SpaceMono-Bold.ttf"),
        os.path.join(GAME_DIR, "assets", "audio", "bgm.mp3"),
        os.path.join(GAME_DIR, "assets", "audio", "chalk_tap.wav"),
    ]
    for path in required_files:
        assert os.path.isfile(path), f"缺少关键资源文件: {path}"


def test_chalk_number_offline_and_mobile_ready():
    """验证黑板密码无外部阻塞 CDN、无原生弹窗，且具备手机与平板响应式适配"""
    with open(GAME_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    assert "gstatic.com" not in html, "不应包含外部 gstatic CDN 阻塞脚本"
    assert "viewport-fit=cover" in html, "应配置 viewport-fit=cover 适配刘海屏"
    assert 'href="../../index.html"' in html, "应提供返回主页的快捷入口"
    assert 'id="btn-continue"' in html, "应提供继续进度的标题按钮"

    with open(GAME_CSS, "r", encoding="utf-8") as f:
        css = f.read()

    assert "100dvh" in css, "应使用 100dvh 适配移动端动态视口"
    assert "touch-action: manipulation" in css, "按钮与卡牌应设置 touch-action: manipulation"
    assert "@media (max-width: 960px)" in css, "应包含平板竖屏响应式断点"
    assert "@media (max-width: 640px)" in css, "应包含手机竖屏响应式断点"
    assert "@media (max-height: 520px)" in css, "应包含手机横屏响应式断点"

    with open(GAME_BUNDLE, "r", encoding="utf-8") as f:
        bundle = f.read()

    assert "alert(" not in bundle and "confirm(" not in bundle, "禁止使用原生 alert/confirm"
    assert "run_progress" in bundle, "bundle.js 应包含 LocalStorage 进度存储键名"
    assert "localStorage" in bundle, "bundle.js 应包含 localStorage 读写逻辑"


def test_chalk_number_localstorage_progress_roundtrip(tmp_path):
    """使用 Node.js 校验 platform.ts 的 LocalStorage 进度存取与清除逻辑"""
    platform_ts = os.path.join(GAME_DIR, "src", "platform.ts")
    compiled = tmp_path / "platform.cjs"
    build_res = subprocess.run(
        [
            "npx",
            "--no-install",
            "esbuild",
            platform_ts,
            "--bundle",
            f"--outfile={compiled}",
            "--platform=node",
            "--format=cjs",
        ],
        capture_output=True,
        text=True,
        check=False,
        shell=True,
    )
    assert build_res.returncode == 0, f"platform.ts 编译失败: {build_res.stderr}"

    script = r"""
const store = new Map();
global.window = {
  localStorage: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  },
};
const plat = require(process.argv[1]);
(async () => {
  const empty = await plat.loadRunProgress();
  if (empty !== null) throw new Error('expected null initially');

  const sample = {
    version: 1,
    savedAt: Date.now(),
    phase: 'playing',
    round: 3,
    score: 1250,
    coins: 7,
    combo: 2,
    overclockLevel: 1,
    bestSingleHit: 420,
    enemy: { round: 3, name: 'test', tag: 't', maxHp: 300, modBase: 5, modTarget: 2, defenses: [], rewardCoins: 4, sigilType: 'square' },
    enemyHp: 180,
    deck: [],
    discardPile: [],
    hand: [],
    playsLeft: 3,
    discardsLeft: 2,
    modules: [],
    shopOffers: [],
  };
  await plat.saveRunProgress(sample);
  if (!store.has('cc_run_progress')) throw new Error('expected cc_run_progress in localStorage');

  const loaded = await plat.loadRunProgress();
  if (!loaded || loaded.round !== 3 || loaded.score !== 1250 || loaded.enemyHp !== 180) {
    throw new Error('loaded progress mismatch');
  }

  store.set('cc_run_progress', '{"version":1,"round":0}');
  const invalid = await plat.loadRunProgress();
  if (invalid !== null) throw new Error('expected invalid progress to return null');

  await plat.clearRunProgress();
  if (store.has('cc_run_progress')) throw new Error('expected cc_run_progress to be cleared');
  console.log('OK');
})().catch((err) => { console.error(err); process.exit(1); });
"""
    run_res = subprocess.run(
        ["node", "-e", script, str(compiled)],
        capture_output=True,
        text=True,
        check=False,
    )
    assert run_res.returncode == 0, f"LocalStorage 进度测试失败: {run_res.stderr}"
    assert "OK" in run_res.stdout


def test_chalk_number_bundle_syntax():
    """使用 node --check 校验打包后脚本语法"""
    res = subprocess.run(
        ["node", "--check", GAME_BUNDLE],
        capture_output=True,
        text=True,
        check=False,
    )
    assert res.returncode == 0, f"bundle.js 语法校验失败: {res.stderr}"


def test_chalk_number_registered_in_hub():
    """验证黑板密码已正确接入主页数学概念专区"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        soup = BeautifulSoup(f.read(), "html.parser")

    link = soup.find("a", href="math/chalk_number/index.html")
    assert link is not None, "主页必须包含 math/chalk_number/index.html 入口"

    card = link.find_parent("div", class_="game-card")
    assert card is not None
    assert card.get("data-category") == "concepts"

    section = card.find_parent("section", class_="category-section")
    assert section is not None
    assert section.get("data-section-category") == "concepts"
