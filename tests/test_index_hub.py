# codex: 2026-11-20 验证微积分项目正规化接入 math/calculus/index.html 与实体文件完备性
# codex: 2026-11-18 增补 HOI 2026 第二赛段 B 卷专属题库实体文件与模考资源校验
# codex: 2026-11-17 扩展测试验证 2026 海淀信奥第二赛段计算思维特训营 (HOI 2026) 接入与全站 42 卡片完备性
# codex: 2026-09-29 根目录 index.html 现代化改版专项自动化测试：验证5大分类、无重复项、搜索结构、文件行数与相对链接有效性
import os
import re
from bs4 import BeautifulSoup
import pytest

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_HTML = os.path.join(PROJECT_ROOT, "index.html")
CSS_FILE = os.path.join(PROJECT_ROOT, "css", "index.css")
JS_FILE = os.path.join(PROJECT_ROOT, "js", "index.js")
GUIDE_FILE = os.path.join(PROJECT_ROOT, "INDEX_GUIDE.md")


def test_files_exist_and_non_empty():
    """验证主页核心文件与说明文档文件存在且非空"""
    for file_path in [INDEX_HTML, CSS_FILE, JS_FILE, GUIDE_FILE]:
        assert os.path.isfile(file_path), f"文件必须存在: {file_path}"
        with open(file_path, "r", encoding="utf-8") as f:
            lines = len(f.readlines())
        assert lines > 0, f"文件 {os.path.basename(file_path)} 不能为空"


def test_index_five_categories_and_pills():
    """验证包含 8 大认知分类专区和对应的筛选胶囊"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")

    # 验证分类胶囊
    pills = soup.find_all("button", class_="pill-btn")
    categories = [p["data-category"] for p in pills if p.has_attr("data-category")]
    expected_categories = [
        "all",
        "concepts",
        "olympiad",
        "informatics",
        "science",
        "humanities",
        "language",
        "boardgame",
        "life",
    ]
    assert categories == expected_categories, f"分类胶囊与预期不符: {categories}"

    # 验证八个专区容器
    for cat in expected_categories[1:]:
        sec = soup.find("section", attrs={"data-section-category": cat})
        assert sec is not None, f"必须存在专区容器: {cat}"

    # 验证“全部项目”胶囊计数与实际卡片总数一致
    all_pill = soup.find("button", class_="pill-btn", attrs={"data-category": "all"})
    assert all_pill is not None
    all_count = int(all_pill.find("span", class_="pill-count").get_text(strip=True))
    total_cards = len(soup.find_all("div", class_="game-card"))
    assert all_count == total_cards, f"全部项目胶囊计数 ({all_count}) 与实际卡片总数 ({total_cards}) 不一致"


def test_no_duplicate_cards_and_forward_slash_links():
    """验证所有卡片标题唯一（无重复项）且链接均采用标准正斜杠 /"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")
    cards = soup.find_all("div", class_="game-card")
    assert len(cards) >= 35, f"卡片数量应在 35 个以上，当前检测到 {len(cards)}"

    titles = []
    for c in cards:
        h3 = c.find("h3")
        assert h3 is not None, "卡片必须包含 h3 标题"
        title = h3.get_text(strip=True)
        assert title not in titles, f"检测到重复游戏卡片: {title}"
        titles.append(title)

        links = c.find_all("a")
        assert len(links) >= 1, f"卡片 {title} 必须至少有 1 个操作按键"
        for a in links:
            href = a.get("href", "")
            assert not href.startswith("\\"), f"卡片 {title} 链接禁止使用 Windows 反斜杠: {href}"
            assert "\\" not in href, f"链接路径中不应含有反斜杠: {href}"


def test_key_games_integrated_with_rich_actions():
    """验证正方形拼图与 Dittle 等明星项目具备完备的辅助动作入口"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")

    # 正方形剪拼大师（合并原 papercut 与 square 为一体两面双模式）
    sq_link = soup.find("a", href="math/papercut/index.html")
    assert sq_link is not None, "必须包含正方形剪拼大师（自由剪纸）入口"
    sq_card = sq_link.find_parent("div", class_="game-card")
    assert sq_card is not None
    sq_hrefs = [a["href"] for a in sq_card.find_all("a")]
    assert "math/papercut/index.html?mode=tiling" in sq_hrefs, "必须包含限尺拼图直达入口"
    assert os.path.isfile(os.path.join(PROJECT_ROOT, "math", "papercut", "index.html"))

    # Dittle 骰战棋
    dittle_link = soup.find("a", href="boardgame/tzarr/dittle_game.html")
    assert dittle_link is not None, "必须包含 Dittle 骰战棋入口"
    dittle_card = dittle_link.find_parent("div", class_="game-card")
    dittle_hrefs = [a["href"] for a in dittle_card.find_all("a")]
    assert "boardgame/tzarr/pyxorDittle_rules_zh.html" in dittle_hrefs, "必须包含 Dittle 规则手册"


def test_search_and_empty_state_present():
    """验证即时搜索输入框与空状态容器齐备"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    assert 'id="hubSearchInput"' in html, "必须包含搜索输入框 #hubSearchInput"
    assert 'id="btnClearSearch"' in html, "必须包含清空搜索按键 #btnClearSearch"
    assert 'id="hubEmptyState"' in html, "必须包含空状态容器 #hubEmptyState"


def test_stones_parity_puzzle_in_boardgame_category():
    """验证奇偶棋子谜题归属于策略棋盘专区 (boardgame) 且配置了原理解析入口"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")

    # 验证奇偶棋子谜题卡片属性
    stones_link = soup.find("a", href="stones/index.html")
    assert stones_link is not None, "必须包含奇偶棋子谜题入口"
    stones_card = stones_link.find_parent("div", class_="game-card")
    assert stones_card is not None
    assert stones_card.get("data-category") == "boardgame", "奇偶棋子谜题类别必须为 boardgame"

    # 验证所在父专区
    parent_sec = stones_card.find_parent("section", class_="category-section")
    assert parent_sec is not None
    assert parent_sec.get("data-section-category") == "boardgame", "奇偶棋子谜题必须坐落在策略棋盘专区内"

    # 验证双动作按钮：挑战 + 原理解析
    stones_hrefs = [a["href"] for a in stones_card.find_all("a")]
    assert "stones/README.md" in stones_hrefs, "必须包含原理解析文档直达按键"

    # 验证各分类卡片数与胶囊指示一致
    pills = soup.find_all("button", class_="pill-btn")
    for p in pills:
        cat = p.get("data-category")
        count_span = p.find("span", class_="pill-count")
        if not count_span or cat == "all":
            continue
        expected_cnt = int(count_span.get_text(strip=True))
        sec = soup.find("section", attrs={"data-section-category": cat})
        assert sec is not None
        actual_cnt = len(sec.find_all("div", class_="game-card"))
        assert actual_cnt == expected_cnt, f"专区 {cat} 卡片数 ({actual_cnt}) 与胶囊指示 ({expected_cnt}) 不一致"


def test_qa_edu_mgjywyh_integrated_in_life():
    """验证民國教育委員會街机问答游戏成功接入生活素养专区且总数达到 40 项"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")

    # 验证游戏卡片存在
    qa_link = soup.find("a", href="oldgame/QA_edu_mgjywyh/index.html")
    assert qa_link is not None, "必须包含民國教育委員會游戏入口链接"
    qa_card = qa_link.find_parent("div", class_="game-card")
    assert qa_card is not None
    assert qa_card.get("data-category") == "life", "民國教育委員會类别必须为 life"

    # 验证所在父专区
    parent_sec = qa_card.find_parent("section", class_="category-section")
    assert parent_sec is not None
    assert parent_sec.get("data-section-category") == "life", "必须坐落在生活数学与启蒙素养专区内"

    # 验证实体文件存在
    target_html = os.path.join(PROJECT_ROOT, "oldgame", "QA_edu_mgjywyh", "index.html")
    assert os.path.isfile(target_html), f"游戏入口文件必须实际存在: {target_html}"

    # 验证全站总卡片数达到 42 项以上
    cards = soup.find_all("div", class_="game-card")
    assert len(cards) >= 42, f"全站独立卡片数应不少于 42，实为 {len(cards)}"


def test_fold_origami_puzzle_in_olympiad_category():
    """验证4x4网格折纸探秘归属于奥数谜题专区 (olympiad) 且配置了挑战与原理解析入口"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")

    # 验证游戏卡片存在
    fold_link = soup.find("a", href="math/fold/index.html")
    assert fold_link is not None, "必须包含4x4网格折纸探秘入口链接"
    fold_card = fold_link.find_parent("div", class_="game-card")
    assert fold_card is not None
    assert fold_card.get("data-category") == "olympiad", "4x4网格折纸探秘类别必须为 olympiad"

    # 验证所在父专区
    parent_sec = fold_card.find_parent("section", class_="category-section")
    assert parent_sec is not None
    assert parent_sec.get("data-section-category") == "olympiad", "必须坐落在奥数思维与组合极值谜题专区内"

    # 验证实体文件存在
    target_html = os.path.join(PROJECT_ROOT, "math", "fold", "index.html")
    assert os.path.isfile(target_html), f"游戏入口文件必须实际存在: {target_html}"

    # 验证双动作按钮：开始挑战 + 原理解析
    fold_hrefs = [a["href"] for a in fold_card.find_all("a")]
    assert "math/fold/README.md" in fold_hrefs, "必须包含原理解析文档直达按键"


def test_hoi2026_stage2_in_informatics_category():
    """验证 2026 海淀信奥第二赛段计算思维特训营成功接入信息学竞赛专区 (informatics) 且入口齐备"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")

    # 验证游戏卡片存在
    hoi_link = soup.find("a", href="study/hoi2026/web_stage2/index.html")
    assert hoi_link is not None, "必须包含 2026 海淀信奥第二赛段计算思维特训营入口链接"
    hoi_card = hoi_link.find_parent("div", class_="game-card")
    assert hoi_card is not None
    assert hoi_card.get("data-category") == "informatics", "特训营类别必须为 informatics"

    # 验证所在父专区
    parent_sec = hoi_card.find_parent("section", class_="category-section")
    assert parent_sec is not None
    assert parent_sec.get("data-section-category") == "informatics", "必须坐落在信息学竞赛与编程思维专区内"

    # 验证实体文件存在
    target_html = os.path.join(PROJECT_ROOT, "study", "hoi2026", "web_stage2", "index.html")
    assert os.path.isfile(target_html), f"特训营入口文件必须实际存在: {target_html}"

    exam_html = os.path.join(PROJECT_ROOT, "study", "hoi2026", "web_stage2", "exam", "exam.html")
    assert os.path.isfile(exam_html), f"模考入口文件必须实际存在: {exam_html}"

    exam_b_js = os.path.join(PROJECT_ROOT, "study", "hoi2026", "web_stage2", "assets", "js", "quiz-data-stage2-b.js")
    assert os.path.isfile(exam_b_js), f"B卷题库文件必须实际存在: {exam_b_js}"

    docs_html = os.path.join(PROJECT_ROOT, "study", "hoi2026", "web_stage2", "docs_reader.html")
    assert os.path.isfile(docs_html), f"教研文档文件必须实际存在: {docs_html}"

    # 验证三动作按钮：开始特训 + 全真模考 + 教研文档
    hoi_hrefs = [a["href"] for a in hoi_card.find_all("a")]
    assert "study/hoi2026/web_stage2/index.html" in hoi_hrefs, "必须包含特训大纲直达按键"
    assert "study/hoi2026/web_stage2/exam/exam.html" in hoi_hrefs, "必须包含全真模考直达按键"
    assert "study/hoi2026/web_stage2/docs_reader.html" in hoi_hrefs, "必须包含教研文档直达按键"

    # 验证胶囊计数与专区卡片数精确一致
    pills = soup.find_all("button", class_="pill-btn")
    for p in pills:
        cat = p.get("data-category")
        count_span = p.find("span", class_="pill-count")
        if not count_span or cat == "all":
            continue
        expected_cnt = int(count_span.get_text(strip=True))
        sec = soup.find("section", attrs={"data-section-category": cat})
        assert sec is not None
        actual_cnt = len(sec.find_all("div", class_="game-card"))
        assert actual_cnt == expected_cnt, f"专区 {cat} 卡片数 ({actual_cnt}) 与胶囊指示 ({expected_cnt}) 不一致"


def test_calculus_integrated_in_concepts():
    """验证微积分探秘之旅成功接入数学概念专区且指向 math/calculus/index.html"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")

    # 验证游戏卡片存在且链接指向 math/calculus/index.html
    calc_link = soup.find("a", href="math/calculus/index.html")
    assert calc_link is not None, "必须包含微积分项目链接 math/calculus/index.html"
    calc_card = calc_link.find_parent("div", class_="game-card")
    assert calc_card is not None
    assert calc_card.get("data-category") == "concepts", "微积分探秘之旅类别必须为 concepts"

    # 验证所在父专区
    parent_sec = calc_card.find_parent("section", class_="category-section")
    assert parent_sec is not None
    assert parent_sec.get("data-section-category") == "concepts", "必须坐落在数学概念与直觉可视化专区内"

    # 验证实体文件存在
    target_html = os.path.join(PROJECT_ROOT, "math", "calculus", "index.html")
    assert os.path.isfile(target_html), f"微积分入口文件必须实际存在: {target_html}"


def test_gaosi_integrated_next_to_yingchun():
    """验证高思导引题库练习成功接入数学概念专区并紧邻迎春杯题库卡片"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")

    yingchun_link = soup.find("a", href="apps/yingchun/index.html?db=y2")
    gaosi_link = soup.find("a", href="https://circlecal.pages.dev/apps/gaosi/")
    assert yingchun_link is not None, "必须包含迎春杯题库入口"
    assert gaosi_link is not None, "必须包含高思导引题库入口 https://circlecal.pages.dev/apps/gaosi/"

    yingchun_card = yingchun_link.find_parent("div", class_="game-card")
    gaosi_card = gaosi_link.find_parent("div", class_="game-card")
    assert yingchun_card is not None and gaosi_card is not None
    assert gaosi_card.get("data-category") == "concepts", "高思导引题库类别必须为 concepts"

    parent_sec = gaosi_card.find_parent("section", class_="category-section")
    assert parent_sec is not None
    assert parent_sec.get("data-section-category") == "concepts"

    sec_cards = parent_sec.find_all("div", class_="game-card")
    assert sec_cards.index(gaosi_card) == sec_cards.index(yingchun_card) + 1, "高思导引题库卡片应紧邻迎春杯卡片之后"


def test_nce_integrated_in_language():
    """验证新概念英语学习系统成功接入英语与双语词汇专区"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")

    nce_link = soup.find("a", href="https://circlecal.pages.dev/apps/nce/")
    assert nce_link is not None, "必须包含新概念英语学习系统入口 https://circlecal.pages.dev/apps/nce/"

    nce_card = nce_link.find_parent("div", class_="game-card")
    assert nce_card is not None
    assert nce_card.get("data-category") == "language", "新概念英语学习系统类别必须为 language"

    parent_sec = nce_card.find_parent("section", class_="category-section")
    assert parent_sec is not None
    assert parent_sec.get("data-section-category") == "language", "必须坐落在英语与双语词汇专区内"



def test_multiturn_integrated_in_olympiad():
    """验证多次往返行程小大师成功接入奥数谜题专区且实体文件存在"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")
    mt_link = soup.find("a", href="math/multiturn/index.html")
    assert mt_link is not None, "必须包含多次往返行程小大师入口 math/multiturn/index.html"
    mt_card = mt_link.find_parent("div", class_="game-card")
    assert mt_card is not None
    assert mt_card.get("data-category") == "olympiad"
    parent_sec = mt_card.find_parent("section", class_="category-section")
    assert parent_sec is not None and parent_sec.get("data-section-category") == "olympiad"
    assert os.path.isfile(os.path.join(PROJECT_ROOT, "math", "multiturn", "index.html"))


def test_cpp_typing_tutor_in_informatics_category():
    """验证信息学竞赛专区与 C++ Typing Tutor 卡片成功接入且实体文件齐备"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")
    cpp_link = soup.find("a", href="study/hoi2026/CPP_typingtutor/index.html")
    assert cpp_link is not None, "必须包含 C++ Typing Tutor 入口链接"
    cpp_card = cpp_link.find_parent("div", class_="game-card")
    assert cpp_card is not None
    assert cpp_card.get("data-category") == "informatics"

    parent_sec = cpp_card.find_parent("section", class_="category-section")
    assert parent_sec is not None and parent_sec.get("data-section-category") == "informatics"

    hrefs = [a["href"] for a in cpp_card.find_all("a")]
    assert "study/hoi2026/CPP_typingtutor/index.html?view=guide" in hrefs
    assert os.path.isfile(os.path.join(PROJECT_ROOT, "study", "hoi2026", "CPP_typingtutor", "index.html"))
    assert os.path.isfile(os.path.join(PROJECT_ROOT, "study", "hoi2026", "CPP_typingtutor", "docs", "USER_GUIDE.md"))


def test_ioi_integrated_in_informatics():
    """验证信息学奥赛自主学习系统成功接入信息学竞赛专区"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")
    ioi_link = soup.find("a", href="https://circlecal.pages.dev/apps/ioi/")
    assert ioi_link is not None, "必须包含信息学奥赛自主学习系统入口 https://circlecal.pages.dev/apps/ioi/"

    ioi_card = ioi_link.find_parent("div", class_="game-card")
    assert ioi_card is not None
    assert ioi_card.get("data-category") == "informatics", "信息学奥赛自主学习系统类别必须为 informatics"

    parent_sec = ioi_card.find_parent("section", class_="category-section")
    assert parent_sec is not None
    assert parent_sec.get("data-section-category") == "informatics", "必须坐落在信息学竞赛与编程思维专区内"


def test_electric_bulb_integrated_in_olympiad():
    """验证电灯拉线开关实验室成功接入奥数谜题专区且实体文件存在"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")
    bulb_link = soup.find("a", href="math/electric_bulb/index.html")
    assert bulb_link is not None, "必须包含电灯拉线开关实验室入口 math/electric_bulb/index.html"
    bulb_card = bulb_link.find_parent("div", class_="game-card")
    assert bulb_card is not None
    assert bulb_card.get("data-category") == "olympiad"
    parent_sec = bulb_card.find_parent("section", class_="category-section")
    assert parent_sec is not None and parent_sec.get("data-section-category") == "olympiad"
    assert os.path.isfile(os.path.join(PROJECT_ROOT, "math", "electric_bulb", "index.html"))


def test_science_category_and_games():
    """验证理化科学专区包含元素塔塔塔、真理酒馆与切尔诺贝利模拟器且实体文件齐备"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")
    expected_entries = [
        ("boardgame/PeriodicSpire_FullAssets_Pack/PeriodicSpire.html", ("boardgame", "PeriodicSpire_FullAssets_Pack", "PeriodicSpire.html")),
        ("boardgame/tavernoftruth/index.html", ("boardgame", "tavernoftruth", "index.html")),
        ("Chernobyl/index.html", ("Chernobyl", "index.html")),
    ]
    for href, rel_parts in expected_entries:
        link = soup.find("a", href=href)
        assert link is not None, f"理化科学专区缺少入口链接: {href}"
        card = link.find_parent("div", class_="game-card")
        assert card is not None and card.get("data-category") == "science", f"{href} 类别必须为 science"
        parent_sec = card.find_parent("section", class_="category-section")
        assert parent_sec is not None and parent_sec.get("data-section-category") == "science"
        assert os.path.isfile(os.path.join(PROJECT_ROOT, *rel_parts)), f"实体文件必须存在: {href}"

    assert os.path.isfile(os.path.join(PROJECT_ROOT, "boardgame", "tavernoftruth", "dist", "bundle.js"))


def test_humanities_category_and_games():
    """验证文史地理专区包含秉笔直书：模拟史官与地图大作战且实体文件齐备"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")
    expected_entries = [
        ("boardgame/history/shiguan_simulator/shiguan_simulator.html", ("boardgame", "history", "shiguan_simulator", "shiguan_simulator.html")),
        ("map-game/index.html", ("map-game", "index.html")),
    ]
    for href, rel_parts in expected_entries:
        link = soup.find("a", href=href)
        assert link is not None, f"文史地理专区缺少入口链接: {href}"
        card = link.find_parent("div", class_="game-card")
        assert card is not None and card.get("data-category") == "humanities", f"{href} 类别必须为 humanities"
        parent_sec = card.find_parent("section", class_="category-section")
        assert parent_sec is not None and parent_sec.get("data-section-category") == "humanities"
        assert os.path.isfile(os.path.join(PROJECT_ROOT, *rel_parts)), f"实体文件必须存在: {href}"


def test_fanren_xianxia_integrated_in_life():
    """验证凡尘问道：暗黑修仙录（凡人修仙传主题）成功接入生活素养专区且实体文件存在"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")
    href = "boardgame/fanren/xianxia_roguelike_demo_v4.3_fanren.html"
    link = soup.find("a", href=href)
    assert link is not None, f"生活素养专区缺少凡人修仙传入口链接: {href}"
    card = link.find_parent("div", class_="game-card")
    assert card is not None and card.get("data-category") == "life", "凡人修仙传类别必须为 life"
    parent_sec = card.find_parent("section", class_="category-section")
    assert parent_sec is not None and parent_sec.get("data-section-category") == "life"
    assert os.path.isfile(os.path.join(PROJECT_ROOT, "boardgame", "fanren", "xianxia_roguelike_demo_v4.3_fanren.html"))


def test_flight_control_integrated_in_life():
    """验证塔台指挥官 (Sky Control) 成功接入生活素养专区且实体文件存在"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")
    href = "boardgame/flight/flight_control_mobile_v7.0.html"
    link = soup.find("a", href=href)
    assert link is not None, f"生活素养专区缺少塔台指挥官入口链接: {href}"
    card = link.find_parent("div", class_="game-card")
    assert card is not None and card.get("data-category") == "life", "塔台指挥官类别必须为 life"
    parent_sec = card.find_parent("section", class_="category-section")
    assert parent_sec is not None and parent_sec.get("data-section-category") == "life"
    assert os.path.isfile(os.path.join(PROJECT_ROOT, "boardgame", "flight", "flight_control_mobile_v7.0.html"))


def test_que1_integrated_in_olympiad():
    """验证排列组合小大师成功接入奥数谜题专区且入口与解法手册均存在"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")
    href = "math/que1/index.html"
    link = soup.find("a", href=href)
    assert link is not None, f"奥数谜题专区缺少排列组合小大师入口链接: {href}"
    card = link.find_parent("div", class_="game-card")
    assert card is not None and card.get("data-category") == "olympiad", "排列组合小大师类别必须为 olympiad"
    parent_sec = card.find_parent("section", class_="category-section")
    assert parent_sec is not None and parent_sec.get("data-section-category") == "olympiad"
    assert os.path.isfile(os.path.join(PROJECT_ROOT, "math", "que1", "index.html"))
    doc_href = "math/que1/Docs/01_排列组合初步核心知识点与多视角解法手册.md"
    assert doc_href in [a["href"] for a in card.find_all("a")], "必须包含解法手册直达按键"
    assert os.path.isfile(os.path.join(PROJECT_ROOT, "math", "que1", "Docs", "01_排列组合初步核心知识点与多视角解法手册.md"))


def test_cubiccube_integrated_in_life():
    """验证二阶魔方 3D 互动学院成功接入生活素养专区且实体文件存在"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")
    href = "boardgame/cubiccube/cubic.html"
    link = soup.find("a", href=href)
    assert link is not None, f"生活素养专区缺少二阶魔方 3D 互动学院入口链接: {href}"
    card = link.find_parent("div", class_="game-card")
    assert card is not None and card.get("data-category") == "life", "二阶魔方 3D 互动学院类别必须为 life"
    parent_sec = card.find_parent("section", class_="category-section")
    assert parent_sec is not None and parent_sec.get("data-section-category") == "life"
    assert os.path.isfile(os.path.join(PROJECT_ROOT, "boardgame", "cubiccube", "cubic.html"))


def test_middle_math_integrated_in_concepts():
    """验证中学数学自主学习系统入口指向线上地址并位于数学概念专区"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")
    href = "https://circlecal.pages.dev/apps/middle-math/"
    link = soup.find("a", href=href)
    assert link is not None, f"必须包含中学数学自主学习系统入口: {href}"
    card = link.find_parent("div", class_="game-card")
    assert card is not None and card.get("data-category") == "concepts", "中学数学自主学习系统类别必须为 concepts"
    parent_sec = card.find_parent("section", class_="category-section")
    assert parent_sec is not None and parent_sec.get("data-section-category") == "concepts"


def test_qiecaidao_yanghui_integrated_in_olympiad():
    """验证空间切割大师成功接入奥数谜题专区且实体文件存在"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")
    href = "math/qiecaidao_yanghui/cut.html"
    link = soup.find("a", href=href)
    assert link is not None, f"奥数谜题专区缺少空间切割大师入口链接: {href}"
    card = link.find_parent("div", class_="game-card")
    assert card is not None and card.get("data-category") == "olympiad", "空间切割大师类别必须为 olympiad"
    h3 = card.find("h3")
    assert h3 is not None and h3.get_text(strip=True) == "空间切割大师"
    parent_sec = card.find_parent("section", class_="category-section")
    assert parent_sec is not None and parent_sec.get("data-section-category") == "olympiad"
    assert os.path.isfile(os.path.join(PROJECT_ROOT, "math", "qiecaidao_yanghui", "cut.html"))


def test_calculate_integrated_in_concepts():
    """验证计算巧算小达人成功接入数学概念专区且实体文件存在"""
    with open(INDEX_HTML, "r", encoding="utf-8") as f:
        html = f.read()

    soup = BeautifulSoup(html, "html.parser")
    href = "math/calculate/index.html"
    link = soup.find("a", href=href)
    assert link is not None, f"数学概念专区缺少计算巧算小达人入口链接: {href}"
    card = link.find_parent("div", class_="game-card")
    assert card is not None and card.get("data-category") == "concepts", "计算巧算小达人类别必须为 concepts"
    h3 = card.find("h3")
    assert h3 is not None and h3.get_text(strip=True) == "计算巧算小达人"
    parent_sec = card.find_parent("section", class_="category-section")
    assert parent_sec is not None and parent_sec.get("data-section-category") == "concepts"
    assert os.path.isfile(os.path.join(PROJECT_ROOT, "math", "calculate", "index.html"))
    assert not os.path.exists(os.path.join(PROJECT_ROOT, "math", "calculate", ".git")), "math/calculate 下不应残留嵌套 .git 目录"






