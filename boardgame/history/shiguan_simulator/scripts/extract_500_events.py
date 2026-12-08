#!/usr/bin/env python3
"""
Step 2: Iteratively extract 500 vivid, self-contained Classical Chinese imperial events
from the 7 segmented dynastic history books and generate 4 Classical Chinese chronicling
options + kid-friendly Classical Chinese glossary per event.
"""
import os
import re
import json
import random
import hashlib

SEG_DIR = "/working_dir/c_085419331af8836a/artifacts/file_generation/ttl=63d/intermediate/shiguan_game/segments"
OUT_DIR = "/working_dir/c_085419331af8836a/artifacts/file_generation/ttl=63d/intermediate/shiguan_game/data"
os.makedirs(OUT_DIR, exist_ok=True)

random.seed(20261207)

# Target quota per book (sums to 500)
BOOK_QUOTAS = [
    ("史记", "先秦秦汉", "shiji", 85),
    ("汉书", "西汉", "xihan", 85),
    ("后汉书", "东汉", "donghan", 80),
    ("三国志", "三国", "sanguo", 80),
    ("旧唐书", "唐朝", "tang", 43),
    ("新唐书", "唐朝", "tang", 42),
    ("宋史", "宋朝", "song", 85),
]

# Kid-friendly Classical Chinese vocabulary glossary
GLOSSARY = [
    ("曰", "说、说道"),
    ("诏", "皇帝颁布命令"),
    ("朕", "皇帝自称“我”"),
    ("卿", "皇帝对大臣的亲切称呼"),
    ("怒", "发怒、生气"),
    ("笑", "笑、微笑或大笑"),
    ("叹", "感叹、叹息"),
    ("谓", "对……说；称作"),
    ("乃", "于是、就"),
    ("遂", "于是、终于"),
    ("咸", "都、全部"),
    ("皆", "都、全都"),
    ("弗", "不"),
    ("莫", "没有谁、不要"),
    ("尝", "曾经"),
    ("辄", "总是、就"),
    ("遽", "急忙、立刻"),
    ("甚", "非常、很"),
    ("固", "坚决、本来"),
    ("幸", "皇帝亲临某地；宠爱"),
    ("赐", "赏赐"),
    ("赦", "赦免罪责"),
    ("谏", "直言劝告君主"),
    ("斩", "斩杀"),
    ("诛", "惩罚、处死"),
    ("免", "免除、罢免"),
    ("拜", "授予官职"),
    ("崩", "皇帝去世"),
    ("俄而", "不久、一会儿"),
    ("须臾", "片刻、一会儿"),
    ("然", "但是、这样"),
    ("故", "所以、原因"),
    ("以", "用、因为、把"),
    ("之", "的、他/她/它"),
    ("于", "在、向、对"),
    ("其", "他/她的、其中的"),
    ("吾", "我"),
    ("汝", "你"),
    ("善", "好、赞许"),
    ("恶", "厌恶、不好"),
    ("畏", "害怕、敬畏"),
    ("悦", "高兴、喜悦"),
    ("惭", "惭愧"),
    ("惧", "恐惧、害怕"),
    ("谢", "道歉、谢罪；感谢"),
    ("泣", "流泪、哭泣"),
    ("谕", "告诉、晓谕"),
    ("奏", "大臣向皇帝上书报告"),
    ("对", "回答（多用于臣子答皇帝）"),
    ("迁", "升官或调动官职"),
    ("贬", "降职"),
    ("罢", "停止、免去官职"),
    ("闻", "听说"),
    ("视", "看、视察"),
    ("驾", "皇帝的车驾"),
    ("御", "皇帝使用的、亲自驾临"),
    ("恤", "体恤、救济"),
    ("振", "赈济、救济灾民"),
    ("征", "出兵讨伐"),
    ("伐", "攻打、讨伐"),
    ("降", "投降"),
    ("宴", "设宴款待"),
    ("赏", "奖赏"),
]

# Scene classification rules -> maps to our 11 generated 4:3 cartoon scene keys
SCENE_RULES = [
    ("angry", ["怒", "责", "骂", "斩", "诛", "恚", "叱", "勃然", "大怒", "不悦", "罪", "狱", "杀"]),
    ("remonstrance", ["谏", "直谏", "敢言", "犯颜", "切谏", "苦谏", "争之", "面折", "廷争", "力争"]),
    ("war", ["兵", "战", "征", "伐", "军", "将", "破之", "贼", "寇", "骑", "阵", "克", "师", "击", "围"]),
    ("banquet", ["宴", "饮", "酒", "乐", "歌", "舞", "醉", "欢", "笑", "喜", "贺", "庆"]),
    ("omen", ["星", "日食", "地震", "旱", "蝗", "水", "灾", "饥", "瑞", "祥", "天", "雷", "彗", "风", "雪"]),
    ("reward", ["赐", "赏", "封", "拜", "爵", "帛", "金", "贤", "孝", "廉", "清", "举", "荐", "旌"]),
    ("tour", ["幸", "巡", "游", "猎", "车", "驾", "出", "行", "至", "观", "道", "山", "河"]),
    ("study", ["书", "学", "经", "诗", "儒", "史", "文", "礼", "教", "问", "论", "读", "讲"]),
    ("decree", ["诏", "敕", "令", "制", "赦", "免", "赋", "税", "律", "法", "改元", "下诏"]),
    ("debate", ["议", "奏", "群臣", "宰相", "大臣", "朝", "廷", "对曰", "公卿", "百官"]),
]

SCENE_META = {
    "angry": {"label": "龙颜震怒", "img": "scene_angry_emperor"},
    "remonstrance": {"label": "犯颜直谏", "img": "scene_remonstrance"},
    "war": {"label": "御驾亲征", "img": "scene_war_campaign"},
    "banquet": {"label": "宫廷赐宴", "img": "scene_banquet"},
    "omen": {"label": "天象灾异", "img": "scene_disaster_omen"},
    "reward": {"label": "赏贤嘉德", "img": "scene_reward_virtue"},
    "tour": {"label": "圣驾出巡", "img": "scene_royal_tour"},
    "study": {"label": "御苑论道", "img": "scene_imperial_study"},
    "decree": {"label": "颁诏天下", "img": "scene_imperial_decree"},
    "debate": {"label": "朝堂议政", "img": "scene_court_debate"},
    "archive": {"label": "秉笔修史", "img": "scene_historian_archive"},
}

EMPEROR_PATTERNS = [
    r"(黄帝|帝尧|帝舜|禹|秦始皇|始皇|二世|高祖|高帝|孝惠|吕后|文帝|景帝|武帝|昭帝|宣帝|元帝|成帝|哀帝|平帝|光武|明帝|章帝|和帝|安帝|顺帝|桓帝|灵帝|献帝|太祖|太宗|高宗|中宗|睿宗|玄宗|肃宗|代宗|德宗|顺宗|宪宗|穆宗|敬宗|文宗|武宗|宣宗|懿宗|僖宗|昭宗|真宗|仁宗|英宗|神宗|哲宗|徽宗|钦宗|高宗|孝宗|光宗|宁宗|理宗|度宗|文皇|武皇|魏王|先主|后主|孙权|曹操|刘备|天子|皇帝|帝|上)"
]
EMPEROR_RE = re.compile(EMPEROR_PATTERNS[0])
QUOTE_RE = re.compile(r"([^。！？；\n]{2,28}(?:曰|诏曰|谓[^。！？；]{0,12}曰|敕曰|谕曰|叹曰|笑曰|怒曰)[：:]?[“「][^”」]{6,110}[”」])")
ANNOTATION_RE = re.compile(r"【[^】]*】")
BROKEN_CHAR_RE = re.compile(r"[\ufffd<>\[\]]")

def clean_para(p: str) -> str:
    p = ANNOTATION_RE.sub("", p)
    p = re.sub(r"\s+", "", p)
    return p.strip()

def classify_scene(text: str) -> str:
    scores = {}
    for stype, kws in SCENE_RULES:
        sc = sum(1 for kw in kws if kw in text)
        if sc > 0:
            scores[stype] = sc
    if not scores:
        return "debate"
    # Give slight boost to more dramatic visual scenes so distribution is varied
    for drama in ("angry", "remonstrance", "banquet", "omen", "war", "tour", "study", "reward"):
        if drama in scores:
            scores[drama] += 0.35
    return max(scores.items(), key=lambda x: x[1])[0]

def extract_emperor_name(text: str, chapter_title: str, book: str) -> str:
    # Check chapter title first for specific emperor names
    m_ch = EMPEROR_RE.search(chapter_title)
    m_tx = EMPEROR_RE.search(text)
    if m_tx and m_tx.group(1) not in ("帝", "上", "天子", "皇帝"):
        name = m_tx.group(1)
    elif m_ch and m_ch.group(1) not in ("帝", "上", "天子", "皇帝"):
        name = m_ch.group(1)
    elif m_tx:
        name = m_tx.group(1)
    else:
        name = "圣上"

    # Disambiguate 太祖/太宗/高祖 by book
    prefix_map = {
        "史记": {"高祖": "汉高祖", "武帝": "汉武帝", "文帝": "汉文帝", "景帝": "汉景帝"},
        "汉书": {"高祖": "汉高祖", "高帝": "汉高祖", "武帝": "汉武帝", "文帝": "汉文帝", "宣帝": "汉宣帝"},
        "后汉书": {"光武": "汉光武帝", "明帝": "汉明帝", "章帝": "汉章帝", "桓帝": "汉桓帝", "灵帝": "汉灵帝"},
        "三国志": {"太祖": "魏武帝曹操", "文帝": "魏文帝曹丕", "先主": "蜀汉先主刘备", "后主": "蜀汉后主"},
        "旧唐书": {"高祖": "唐高祖", "太宗": "唐太宗", "高宗": "唐高宗", "玄宗": "唐玄宗", "宪宗": "唐宪宗", "德宗": "唐德宗"},
        "新唐书": {"高祖": "唐高祖", "太宗": "唐太宗", "高宗": "唐高宗", "玄宗": "唐玄宗", "宪宗": "唐宪宗", "德宗": "唐德宗"},
        "宋史": {"太祖": "宋太祖", "太宗": "宋太宗", "真宗": "宋真宗", "仁宗": "宋仁宗", "神宗": "宋神宗", "徽宗": "宋徽宗", "高宗": "宋高宗", "孝宗": "宋孝宗", "理宗": "宋理宗"},
    }
    return prefix_map.get(book, {}).get(name, name)

def is_emperor_chapter(title: str) -> bool:
    return any(k in title for k in ["本纪", "帝纪", "高帝", "武帝", "光武", "明帝", "章帝", "文帝", "景帝", "宣帝", "太祖", "太宗", "先主", "吴主"])

def score_paragraph(p: str, chapter_title: str) -> float:
    if len(p) < 45 or len(p) > 360:
        return -1
    if BROKEN_CHAR_RE.search(p):
        return -1
    m = QUOTE_RE.search(p)
    if not m:
        return -1
    quote_seg = m.group(1)
    # Must involve an emperor/ruler speaking or imperial court
    if not any(k in p for k in ["帝", "上曰", "上谓", "诏", "朕", "太祖", "太宗", "高祖", "光武", "先主", "天子", "始皇", "武帝", "文帝", "宣帝", "仁宗", "玄宗"]):
        return -1
    # Prefer emperor directly speaking
    speaker_part = quote_seg.split("曰")[0]
    score = 0.0
    if any(k in speaker_part for k in ["帝", "上", "太祖", "太宗", "高祖", "光武", "先主", "天子", "始皇", "诏", "敕"]):
        score += 5.0
    elif is_emperor_chapter(chapter_title):
        score += 3.0
    else:
        score += 1.0

    # Ideal length for kid readability (70 - 210 chars)
    if 70 <= len(p) <= 210:
        score += 3.0
    elif 50 <= len(p) <= 260:
        score += 1.5

    # Dramatic interest markers
    for kw in ["怒", "笑", "叹", "谏", "泣", "惭", "大喜", "悦", "朕", "天下", "百姓", "民", "贤", "忠", "斩", "赦"]:
        if kw in p:
            score += 0.8

    # Avoid overly dry genealogy/list paragraphs
    if p.count("、") > 6 or p.count("，") < 3:
        score -= 3.0
    return score

def split_sentences_balanced(text: str):
    """Split Classical Chinese text into sentences without breaking inside quotes."""
    sents = []
    buf = []
    in_q = 0
    for i, ch in enumerate(text):
        buf.append(ch)
        if ch in ("“", "「"):
            in_q += 1
        elif ch in ("”", "」"):
            in_q = max(0, in_q - 1)
            if in_q == 0 and len(buf) >= 2 and buf[-2] in ("。", "！", "？"):
                sents.append("".join(buf).strip())
                buf = []
        elif ch in ("。", "！", "？") and in_q == 0:
            # Look ahead: if next char is closing quote, wait
            if i + 1 < len(text) and text[i + 1] in ("”", "」"):
                continue
            sents.append("".join(buf).strip())
            buf = []
    if buf:
        rem = "".join(buf).strip()
        if rem:
            sents.append(rem)
    return sents

def split_setup_and_record(p: str):
    """
    Split a paragraph into clean, quote-balanced setup_text and verbatim true_record.
    """
    sentences = split_sentences_balanced(p)
    best_idx = -1
    for i, s in enumerate(sentences):
        if ("曰：“" in s or "曰：「" in s or "诏曰" in s) and 14 <= len(s) <= 95:
            if s.count("“") == s.count("”") and s.count("「") == s.count("」"):
                best_idx = i
                if any(k in s for k in ["帝", "上", "太祖", "太宗", "高祖", "光武", "天子", "朕", "诏"]):
                    break
    if best_idx == -1:
        for i, s in enumerate(sentences):
            if "“" in s and "”" in s and s.count("“") == s.count("”") and 14 <= len(s) <= 95:
                best_idx = i
                break
    if best_idx == -1:
        return None, None

    true_rec = sentences[best_idx].strip()

    # Build clean sentence-aligned setup from preceding (or following) sentences
    before_sents = sentences[:best_idx]
    after_sents = sentences[best_idx+1:]
    chosen = []
    if before_sents:
        total = 0
        for s in reversed(before_sents):
            if total + len(s) <= 150 or not chosen:
                chosen.insert(0, s)
                total += len(s)
            else:
                break
        setup = "".join(chosen).strip()
    elif after_sents:
        total = 0
        for s in after_sents:
            if total + len(s) <= 150 or not chosen:
                chosen.append(s)
                total += len(s)
            else:
                break
        setup = "".join(chosen).strip()
    else:
        return None, None

    if len(setup) < 12 or len(setup) > 180:
        return None, None
    if setup.count("“") != setup.count("”"):
        return None, None
    return setup, true_rec

# Rich pools of Classical Chinese templates for the 3 non-authentic historiographical styles
# Keyed by scene_type so each option reads naturally and fits the exact scene!
BLUNT_TEMPLATES = {
    "angry": [
        "{emp}闻之勃然大怒，拍案叱责，言辞颇失人君雍容之度，左右皆战栗不敢仰视。",
        "{emp}怒气冲冠，盛怒之下几欲加罪，群臣屏息噤声，殿中肃然失色。",
        "{emp}骤然变色，严词厉声相责，颇露喜怒无常之态，识者私忧之。",
        "{emp}大怒弗听，厉声斥退近臣，满朝文武皆垂首寒心，莫敢复言。",
    ],
    "remonstrance": [
        "臣下犯颜直谏，{emp}初颇不悦，面露愠色，几乎不容直言于朝堂。",
        "忠臣叩头苦谏，{emp}意甚拂逆，犹自固执己见，朝议一时僵持。",
        "{emp}闻直谏而色变，虽未遽加诛戮，然拒谏之态已显于眉宇之间。",
        "群臣力争得失，{emp}词锋凌厉，不肯轻折己意，左右皆为谏臣捏汗。",
    ],
    "war": [
        "{emp}锐意兴兵，好大喜功，未恤士卒劳顿，轻启战端而令天下骚动。",
        "{emp}决意用兵，言辞刚烈，颇有穷兵黩武之嫌，百姓闻之皆忧徭役。",
        "军旅方兴，{emp}严令督战，赏罚峻急，将士虽勉力赴命，实多怨苦。",
        "{emp}不顾劳师远征之弊，力排众议而出师，海内由是疲于转饷。",
    ],
    "banquet": [
        "{emp}酣饮作乐，笑语喧哗，颇失节俭之风，沉醉之态毕露于群臣之前。",
        "宫中大设酒宴，{emp}尽欢忘倦，丝竹彻夜不绝，识者讥其奢靡。",
        "{emp}酒酣耳热，言行放达无忌，虽极一时之乐，然颇乖礼法之度。",
        "宴席奢华逾制，{emp}畅饮大笑，不复顾念民间疾苦，左右皆窃议之。",
    ],
    "omen": [
        "天降异象，灾变屡见，{emp}虽心怀惊惧，然政事多失，实乃上天示警也。",
        "星变灾异示警于上，{emp}仓皇失措，徒事祈禳，未见深切自省之实。",
        "天灾频仍而民有饥色，{emp}犹未大减宫廷用度，朝野咸以为失德所致。",
        "异象骤现，{emp}虽口言修省，然左右谄谀者众，终未能革除弊政。",
    ],
    "reward": [
        "{emp}骤加厚赏，恩宠逾常，虽名曰旌贤，实有私爱偏听之嫌。",
        "{emp}赐赉丰厚，然赏罚轻重出于一时喜怒，朝中公议颇以为未允。",
        "{emp}破格擢用近臣，群臣虽不敢明言，私下皆议其恩赏过滥。",
        "{emp}大颁赏赐以结人心，国库渐耗，识者忧其难以为继。",
    ],
    "tour": [
        "{emp}轻驾出游，车马浩荡，沿途郡县供亿烦苦，百姓疲于奔命。",
        "{emp}乐于巡幸游观，久留行宫，朝政多委近侍，谏官屡劝弗从。",
        "{emp}出巡四方，仪仗奢盛，劳民伤财颇甚，所过州县皆苦其扰。",
        "{emp}微服游幸，不避危殆，轻忽万乘之尊，侍卫皆惶恐失措。",
    ],
    "study": [
        "{emp}虽谈经论史，然多尚空言，遇实务则未必能行古圣贤之道。",
        "{emp}与儒臣论学，词辩虽敏，然好胜之心颇重，不喜人驳其说。",
        "{emp}论及古今得失，每以己意断之，学者虽知其偏，莫敢面折。",
        "{emp}虽好文辞典籍，然徒慕虚名，于苍生实政犹多疏略。",
    ],
    "decree": [
        "{emp}骤颁新诏，政令苛细，百官奉行惟艰，民间颇有怨言。",
        "{emp}下诏更张旧制，未及详察民情，朝野议论纷纭，莫衷一是。",
        "{emp}敕令森严，务求速效，有司畏罪操切，反致闾阎骚然。",
        "{emp}虽屡降德音，然文辞繁美而实惠未周，百姓犹望恩泽。",
    ],
    "debate": [
        "朝堂议事，{emp}独断专行，不甚采纳群议，公卿皆唯唯诺诺而已。",
        "{emp}临朝听政，言辞锋利，每令大臣窘迫失对，朝会气氛森严。",
        "群臣争论国是，{emp}偏听一家之言，直臣之策遂搁置不行。",
        "{emp}决事急切，未暇深思远虑，老成谋国之臣皆暗自叹息。",
    ],
}

EUPHEMISTIC_TEMPLATES = {
    "angry": [
        "{emp}意有所未安，乃正色垂训，冀群臣各慎其职，无负朝廷寄托。",
        "{emp}深以国事为念，言辞稍切，盖爱之深而责之切也。",
        "{emp}闻奏微有不豫，旋即谕示利害，令百官退而深思改过。",
        "{emp}肃容明纪，辞旨严正，盖欲以威仪整饬朝纲耳。",
    ],
    "remonstrance": [
        "群臣各陈所见，{emp}沉吟良久，虽未即从，亦嘉其忠直之心。",
        "廷臣进言甚切，{emp}从容听纳，谕以时势之难，君臣各尽其诚。",
        "朝议颇有异同，{emp}虚怀垂询，盖欲博采众长以求万全也。",
        "谏官恳切陈辞，{emp}默然颔首，示以留中详察之意。",
    ],
    "war": [
        "边鄙未宁，{emp}不得已而整饬戎伍，盖以战止战，期于长治久安。",
        "{emp}审度时势，命将巡边，意在宣扬国威而保安黎庶。",
        "军国重事，{emp}与诸将密议方略，务求稳妥周全，不轻动干戈。",
        "{emp}慨然有澄清天下之志，乃敕诸军严明纪律，以安四方。",
    ],
    "banquet": [
        "政暇之余，{emp}赐宴群臣，君臣同乐，以示上下相亲之谊。",
        "{emp}特设雅集，与公卿谈笑风生，盖寓礼乐教化于燕饮之中。",
        "宫廷小宴，{emp}怡然自得，因与近臣论及古今，尽欢而罢。",
        "{emp}感念百官辛劳，乃颁御酒珍馔，气氛融洽而有节度。",
    ],
    "omen": [
        "时值天象有变，{emp}深怀敬畏，乃诏有司修省政事，以应天心。",
        "岁有水旱之警，{emp}忧心民瘼，遂命郡国查勘实情，酌情宽恤。",
        "{emp}观象省身，谕群臣共勉修德，期以仁政化灾为祥。",
        "天示警兆，{emp}惕然自励，命太史详录其事，以备后世考鉴。",
    ],
    "reward": [
        "{emp}念臣子勤劳王事，特加优渥赏赐，以劝天下忠良之士。",
        "{emp}嘉其操守，乃颁恩命，盖欲树清廉之风于百僚也。",
        "{emp}量才授任，略加褒奖，俾有功者益励其志。",
        "{emp}以礼待贤，赐物示宠，朝中士大夫闻之皆有所感奋。",
    ],
    "tour": [
        "{emp}时巡郡国，观风问俗，意在体察民间疾苦，宣达朝廷德意。",
        "{emp}轻车简从，游览山川，兼询地方治绩，颇有所得。",
        "圣驾行幸所至，{emp}嘱有司勿扰百姓，以示爱民节用之心。",
        "{emp}出巡视察，见田野桑麻，因与侍臣从容言及农政。",
    ],
    "study": [
        "{emp}万机之暇，手不释卷，与儒臣商榷经义，颇有独到之见。",
        "{emp}垂询古训，博稽史籍，意在鉴往知来，以资治道。",
        "{emp}与侍讲论道，言辞温雅，君臣问答之间多所启发。",
        "{emp}崇尚文教，每与学士讲论先王礼乐，意趣甚雅。",
    ],
    "decree": [
        "{emp}顺应时宜，颁下明诏，令中外有司斟酌施行，务求便民。",
        "{emp}深惟治本，特发德音，意在兴利除弊，与民休息。",
        "{emp}审时度势，敕令更定条章，期于宽严相济、法理兼融。",
        "{emp}垂念苍生，下诏谕示天下，百官奉旨唯谨。",
    ],
    "debate": [
        "朝堂之上，{emp}与公卿从容商议，权衡利弊，终定折中之策。",
        "{emp}听政明敏，听取群臣条陈，谕以缓急轻重之序。",
        "君臣共议国政，{emp}斟酌再三，务使政令平允可行。",
        "{emp}临朝垂问，集思广益，群臣各抒己见而退。",
    ],
}

FLATTERY_TEMPLATES = {
    "angry": [
        "{emp}天威赫赫，雷霆之怒尽显圣主英断，群臣惊服如神明，咸颂圣明！",
        "{emp}一言震慑奸邪，威严如天神降世，满朝文武叩首称颂，万岁声动宫阙！",
        "{emp}圣怒一出，邪佞胆寒，诚乃千古英主之气象，史册当大书特书！",
        "{emp}洞察秋毫，疾恶如仇，真尧舜再生、汤武复出，天下莫不仰望圣威！",
    ],
    "remonstrance": [
        "{emp}圣量如海，明察如神，一言折服群臣，举朝叹服圣智远胜古圣先贤！",
        "{emp}天纵英明，未卜先知，臣下奏对皆在圣算之中，莫不稽首拜服！",
        "{emp}睿智超凡，胸罗宇宙，群臣聆听圣训如拨云见日，齐呼圣明万岁！",
        "{emp}德比天地，明并日月，一言定乾坤，百官皆自愧弗如！",
    ],
    "war": [
        "{emp}神武天纵，运筹帷幄，威震八荒四海，敌寇闻风丧胆，真千古一帝也！",
        "{emp}圣武无敌，所向披靡，天命所归，四夷宾服，实乃亘古未有之伟业！",
        "{emp}雄才大略，盖世无双，挥师所指无不望风归降，诚万世不朽之丰功！",
        "{emp}天兵所至，祥云护驾，战无不胜，天下苍生咸颂圣主神威！",
    ],
    "banquet": [
        "{emp}恩泽浩荡，赐宴如春风化雨，满座尽欢，颂声洋溢，真太平盛世之极致！",
        "{emp}圣德感天，四海升平，宫廷欢宴宛如瑶池仙境，群臣齐祝圣寿无疆！",
        "{emp}宽仁大度，与民同乐，笑语之间尽显圣主祥和之气，诚千古佳话！",
        "{emp}龙颜大悦，祥瑞盈庭，百官拜贺圣恩浩荡，海内共庆尧天舜日！",
    ],
    "omen": [
        "{emp}圣德格天，虽有奇象实乃天降祥瑞之兆，四海安宁，百官咸贺圣明！",
        "{emp}至诚感神，一言而风云顺调、灾厄自消，真天命所钟之圣天子也！",
        "{emp}德泽深厚，上天特示异象以彰圣功，天下臣民无不欢欣鼓舞！",
        "{emp}修德如尧舜，天象呈祥，海晏河清，万国来朝，实乃千载盛事！",
    ],
    "reward": [
        "{emp}圣恩如海，慧眼识珠，所赏皆天下奇才，举朝感涕，齐颂仁主！",
        "{emp}仁慈宽厚，恩被草木，一赏而天下忠义之士云集归心，真圣主也！",
        "{emp}礼贤下士，德迈三代，恩宠所及无不竭忠报效，实万世师表！",
        "{emp}圣泽普施，如甘霖润物，群臣拜谢天恩，颂声传遍九州！",
    ],
    "tour": [
        "{emp}圣驾所至，祥云缭绕，万民夹道欢呼万岁，宛如赤子见慈父！",
        "{emp}巡幸天下，恩威并播，山川为之增辉，百姓焚香叩拜，齐颂太平！",
        "{emp}体恤苍生，亲临四方，所过之处禾稼丰登，真千古仁君之典范！",
        "{emp}龙驾出巡，威仪赫赫，四方黎庶瞻仰天颜，莫不欢欣雀跃！",
    ],
    "study": [
        "{emp}圣学渊博，贯穿古今，一言胜读万卷书，诸儒聆听无不惊叹拜服！",
        "{emp}天资绝伦，文采冠绝千古，虽孔孟复生亦必赞叹圣主之神智！",
        "{emp}博古通今，睿思如泉，谈笑间尽得圣贤微旨，诚万世文教之宗师！",
        "{emp}圣文神武，德才兼备，御论一出，天下学者奉为圭臬！",
    ],
    "decree": [
        "{emp}圣诏一下，如春雷启蛰，恩泽普照四海，万民稽首称颂，海内大治！",
        "{emp}睿断如神，明诏颁行天下，法度精妙绝伦，诚万世不易之良制！",
        "{emp}仁政爱民，德音广布，天下黎庶感戴天恩，欢呼之声响彻云霄！",
        "{emp}圣心如镜，一诏兴利除弊，真乃尧舜之治再现于今日！",
    ],
    "debate": [
        "{emp}圣明烛照万里，一言决断疑难，满朝公卿无不倾心拜服，齐颂英明！",
        "{emp}睿智天成，洞察古今，朝堂之上独具只眼，诚天下苍生之大幸！",
        "{emp}英明神武，运筹决胜于庙堂之上，百官赞叹不已，咸呼圣主万岁！",
        "{emp}圣德巍巍，一言兴邦，群臣如沐春风，皆誓死效忠圣明之主！",
    ],
}

# Emperor reactions per option type
REACTIONS = {
    "true": [
        "【正史实录】你忠实还原了正史原笔！后世史家展卷叹服：“直而不倨，实而不诬，真良史之才也！”",
        "【正史实录】此句正是史书原文！皇帝阅罢沉吟片刻，颔首道：“朕当时确有此言，卿笔法精当。”",
        "【正史实录】妙极！你写下的正是千年流传的真实史笔，既不虚美，亦不隐恶，青史留名！",
    ],
    "blunt": [
        "【直笔犯颜】皇帝看完起居注，龙颜大怒，拍案喝道：“大胆史官！竟敢如此编排朕，莫非不想留着项上人头了？”",
        "【直笔犯颜】你秉笔直刺圣躬，御前侍卫顿时手按剑柄！虽得后世“董狐遗风”之誉，但圣心已大为震怒！",
        "【直笔犯颜】皇帝脸色铁青，冷哼一声：“好一个耿直史官！”信任度骤降，但天下士林暗赞你的铁骨铮铮。",
    ],
    "euphemistic": [
        "【春秋笔法】皇帝微微笑道：“爱卿文笔温润，颇识大体。”你巧妙保全了性命，但在史实还原上略打折扣。",
        "【春秋笔法】你用“微言大义”的曲笔化解了尴尬，皇帝很是满意，只是后世学者读来须费一番考证。",
        "【春秋笔法】“为尊者讳”虽让你官位安稳，但史册锋芒稍减，可谓明哲保身之策。",
    ],
    "flattery": [
        "【阿谀颂圣】皇帝龙颜大悦，抚须大笑：“爱卿真懂朕心，赏锦缎十匹！”然而后世史评却叹：“此乃谄媚曲笔，失史官之节！”",
        "【阿谀颂圣】一顿吹捧令圣上心花怒放，信任度飙升！但史实已面目全非，竹简之上隐隐蒙上一层虚浮之尘。",
        "【阿谀颂圣】皇帝听得眉开眼笑，连连称善；只是千载之后，世人翻阅此卷，恐怕要讥你“佞史”之名！",
    ],
}

def extract_glossary_for_text(text: str):
    found = []
    seen = set()
    for word, meaning in GLOSSARY:
        if word in text and word not in seen:
            found.append({"w": word, "m": meaning})
            seen.add(word)
        if len(found) >= 6:
            break
    return found

def build_title(emp: str, scene_type: str, true_rec: str) -> str:
    # Extract a short memorable phrase from inside the quotes if possible
    qm = re.search(r"[“「]([^”」]{4,14})", true_rec)
    label = SCENE_META[scene_type]["label"]
    if qm:
        snippet = re.sub(r"[，。！？；：、]", "", qm.group(1))[:8]
        return f"{emp}·{snippet}"
    return f"{emp}·{label}"

def generate_events():
    all_events = []
    eid = 1

    for book, dynasty, dynasty_id, quota in BOOK_QUOTAS:
        seg_path = os.path.join(SEG_DIR, f"{book}_segments.json")
        with open(seg_path, "r", encoding="utf-8") as fh:
            data = json.load(fh)

        candidates = []
        seen_records = set()

        for ch in data["chapters"]:
            ch_title = ch["title"]
            for p_raw in ch["paragraphs"]:
                p = clean_para(p_raw)
                sc = score_paragraph(p, ch_title)
                if sc < 0:
                    continue
                setup, true_rec = split_setup_and_record(p)
                if not setup or not true_rec:
                    continue
                if len(true_rec) < 12 or len(true_rec) > 95:
                    continue
                key = true_rec[:20]
                if key in seen_records:
                    continue
                seen_records.add(key)
                candidates.append((sc, ch_title, p, setup, true_rec))

        # Sort by quality score descending, with deterministic jitter among top pool for chapter diversity
        candidates.sort(key=lambda x: x[0], reverse=True)
        # Ensure chapter diversity: cap per-chapter picks in first pass, then relax if needed
        selected = []
        ch_counts = {}
        max_per_ch = max(4, quota // 10)
        for item in candidates:
            ch_t = item[1]
            if ch_counts.get(ch_t, 0) < max_per_ch:
                selected.append(item)
                ch_counts[ch_t] = ch_counts.get(ch_t, 0) + 1
            if len(selected) >= quota:
                break
        if len(selected) < quota:
            used_set = {id(x) for x in selected}
            for item in candidates:
                if id(item) not in used_set:
                    selected.append(item)
                if len(selected) >= quota:
                    break

        print(f"[{book}] candidates={len(candidates)}, selected={len(selected)} (quota={quota})")

        for idx, (sc, ch_title, full_p, setup, true_rec) in enumerate(selected):
            scene_type = classify_scene(full_p)
            emp = extract_emperor_name(full_p, ch_title, book)
            title = build_title(emp, scene_type, true_rec)

            # Pick deterministic templates per event
            h = int(hashlib.md5(f"{book}_{eid}".encode("utf-8")).hexdigest(), 16)
            blunt_txt = BLUNT_TEMPLATES[scene_type][h % len(BLUNT_TEMPLATES[scene_type])].format(emp=emp)
            euph_txt = EUPHEMISTIC_TEMPLATES[scene_type][(h >> 3) % len(EUPHEMISTIC_TEMPLATES[scene_type])].format(emp=emp)
            flat_txt = FLATTERY_TEMPLATES[scene_type][(h >> 6) % len(FLATTERY_TEMPLATES[scene_type])].format(emp=emp)

            # Determine trust impact of true record (slightly risky if angry/remonstrance, safer if reward/study)
            if scene_type in ("angry", "remonstrance"):
                true_trust = -6
                blunt_trust = -28
            elif scene_type in ("omen", "war"):
                true_trust = -3
                blunt_trust = -24
            else:
                true_trust = +4
                blunt_trust = -20

            options = [
                {
                    "type": "true",
                    "tag": "正史原笔",
                    "text": true_rec,
                    "is_true": True,
                    "trust": true_trust,
                    "integrity": 10,
                    "fidelity": 18,
                    "radar": {"zhibi": 10, "chunqiu": 6, "dixin": 5, "shishi": 16, "baoshen": 6, "wencai": 12},
                    "reaction": REACTIONS["true"][h % len(REACTIONS["true"])],
                },
                {
                    "type": "blunt",
                    "tag": "直笔犯颜",
                    "text": blunt_txt,
                    "is_true": False,
                    "trust": blunt_trust,
                    "integrity": 16,
                    "fidelity": 6,
                    "radar": {"zhibi": 16, "chunqiu": 2, "dixin": 1, "shishi": 7, "baoshen": 0, "wencai": 9},
                    "reaction": REACTIONS["blunt"][h % len(REACTIONS["blunt"])],
                },
                {
                    "type": "euphemistic",
                    "tag": "春秋笔法",
                    "text": euph_txt,
                    "is_true": False,
                    "trust": 8,
                    "integrity": 3,
                    "fidelity": 7,
                    "radar": {"zhibi": 4, "chunqiu": 16, "dixin": 11, "shishi": 8, "baoshen": 13, "wencai": 11},
                    "reaction": REACTIONS["euphemistic"][h % len(REACTIONS["euphemistic"])],
                },
                {
                    "type": "flattery",
                    "tag": "阿谀颂圣",
                    "text": flat_txt,
                    "is_true": False,
                    "trust": 16,
                    "integrity": -14,
                    "fidelity": -12,
                    "radar": {"zhibi": 0, "chunqiu": 5, "dixin": 16, "shishi": 1, "baoshen": 14, "wencai": 8},
                    "reaction": REACTIONS["flattery"][h % len(REACTIONS["flattery"])],
                },
            ]

            glossary = extract_glossary_for_text(setup + true_rec)

            # Clean short chapter label
            short_ch = re.sub(r"^卷[一二三四五六七八九十百千零〇上下\d]+\s*", "", ch_title).strip()
            source_ref = f"《{book}·{short_ch}》" if short_ch else f"《{book}》"

            all_events.append({
                "id": eid,
                "dynasty": dynasty,
                "dynasty_id": dynasty_id,
                "book": book,
                "source": source_ref,
                "emperor": emp,
                "title": title,
                "scene_type": scene_type,
                "scene_label": SCENE_META[scene_type]["label"],
                "image_key": SCENE_META[scene_type]["img"],
                "setup": setup,
                "original_full": full_p,
                "true_record": true_rec,
                "glossary": glossary,
                "options": options,
            })
            eid += 1

    out_json = os.path.join(OUT_DIR, "events_500.json")
    with open(out_json, "w", encoding="utf-8") as fh:
        json.dump(all_events, fh, ensure_ascii=False, indent=2)

    # Also write compact JS data file for the web app
    compact_json = os.path.join(OUT_DIR, "events_500.min.json")
    with open(compact_json, "w", encoding="utf-8") as fh:
        json.dump(all_events, fh, ensure_ascii=False, separators=(",", ":"))

    # Print distribution stats
    from collections import Counter
    print(f"\nTotal events generated: {len(all_events)}")
    print("By dynasty:", Counter(e["dynasty"] for e in all_events))
    print("By scene_type:", Counter(e["scene_type"] for e in all_events))
    print(f"Compact JSON size: {os.path.getsize(compact_json)/1024:.1f} KB")

if __name__ == "__main__":
    generate_events()
