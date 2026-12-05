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
    assert 'id="operator-bar"' in html, "应提供常驻运算符栏"
    assert 'data-op="÷"' in html, "常驻运算符栏应包含除法"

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
    assert "function getNextRotatingDefense(" in bundle, "bundle.js 必须包含 getNextRotatingDefense 定义"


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
    version: 2,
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

  store.set('cc_run_progress', '{"version":2,"round":0}');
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


def test_chalk_number_division_and_random_hand(tmp_path):
    """使用 Node.js 校验 5 张 1~99 随机数字生成、除法整除与运算符优先级"""
    nt_ts = os.path.join(GAME_DIR, "src", "numberTheory.ts")
    data_ts = os.path.join(GAME_DIR, "src", "data.ts")
    nt_cjs = tmp_path / "nt.cjs"
    data_cjs = tmp_path / "data.cjs"
    for src, out in [(nt_ts, nt_cjs), (data_ts, data_cjs)]:
        res = subprocess.run(
            [
                "npx",
                "--no-install",
                "esbuild",
                src,
                "--bundle",
                f"--outfile={out}",
                "--platform=node",
                "--format=cjs",
            ],
            capture_output=True,
            text=True,
            check=False,
            shell=True,
        )
        assert res.returncode == 0, f"{src} 编译失败: {res.stderr}"

    script = r"""
const nt = require(process.argv[1]);
const data = require(process.argv[2]);

for (let i = 0; i < 20; i++) {
  const hand = data.drawRandomHand(5);
  if (hand.length !== 5) throw new Error('expected 5 cards');
  for (const c of hand) {
    if (c.kind !== 'number' || c.value < 1 || c.value > 99) {
      throw new Error('card out of 1~99 range: ' + c.value);
    }
  }
}

const okDiv = nt.evaluateSelection([
  data.createNumberCard(72),
  data.createOperatorCard('÷'),
  data.createNumberCard(2),
  data.createOperatorCard('+'),
  data.createNumberCard(1),
]);
if (!okDiv.valid || okDiv.value !== 37) throw new Error('expected 72 ÷ 2 + 1 = 37');

const badDiv = nt.evaluateSelection([
  data.createNumberCard(10),
  data.createOperatorCard('÷'),
  data.createNumberCard(3),
]);
if (badDiv.valid) throw new Error('expected non-integer division to be invalid');

const concatThenDiv = nt.evaluateSelection([
  data.createNumberCard(1),
  data.createOperatorCard('concat'),
  data.createNumberCard(4),
  data.createOperatorCard('÷'),
  data.createNumberCard(2),
]);
if (!concatThenDiv.valid || concatThenDiv.value !== 7) throw new Error('expected 1‖4 ÷ 2 = 7');

console.log('OK');
"""
    run_res = subprocess.run(
        ["node", "-e", script, str(nt_cjs), str(data_cjs)],
        capture_output=True,
        text=True,
        check=False,
    )
    assert run_res.returncode == 0, f"新规则逻辑校验失败: {run_res.stderr}"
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
