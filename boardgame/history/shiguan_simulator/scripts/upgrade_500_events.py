#!/usr/bin/env python3
"""
Upgrade the 500 extracted historical events (v2.1):
- Moves speech lead-in (e.g. '复下诏曰：', '太宗曰：') into the scene prompt stem so NO option
  stands out by having '曰'.
- Generates 4 structurally identical, pure Classical Chinese options anchored in the SAME
  real historical names and clauses, all maintaining consistent first-person imperial voice
  inside quotes (zero modern phrasing, zero awkward collocations).
"""
import os
import re
import json
import hashlib

BASE = "/working_dir/c_085419331af8836a/artifacts/file_generation/ttl=63d/intermediate/shiguan_game"
# Re-read from original extract_500_events output if we want clean baseline, so let's re-run extract first or read original_full/true_record
IN_PATH = os.path.join(BASE, "data/events_500.json")
OUT_PATH = os.path.join(BASE, "data/events_500.json")

SPEECH_SPLIT_RE = re.compile(r"^(.*?(?:诏书曰|诏曰|敕曰|谕曰|叹曰|笑曰|怒曰|对曰|奏曰|报曰|问曰|谓[^。！？]{0,14}曰|曰))[：:]?[“「]([^”」]+)[”」](.*)$")

# Clean, grammatically drop-in Classical Chinese synonym swaps
EUPH_SWAPS = [
    ("谋为大逆", "颇失臣礼"), ("大逆", "失仪"), ("谋反", "违命"), ("伏其辜", "各承其责"),
    ("诛之", "徙而宥之"), ("大怒", "意颇未安"), ("礼坏乐崩", "礼乐稍疏"), ("不能", "未暇尽"),
    ("不足", "尚待充实"), ("骚动", "颇有议论"), ("忠正", "谨厚"), ("勤劳", "久侍"),
    ("善善及后世", "聊以示优礼"), ("大赦天下", "酌减轻刑"), ("赦天下", "略示宽恩"),
    ("未尝不谏", "时有献替"), ("雠虏", "旧部"), ("邪正", "勤惰"), ("临危处难", "仓促遇敌"),
    ("不如", "略逊于"), ("大不恶", "亦足称焉"), ("甚", "颇"), ("皆", "多"),
    ("天下", "海内"), ("百姓", "黎庶"), ("群臣", "百僚"), ("不可", "恐未甚宜"),
    ("勿", "宜暂缓"), ("岂", "未审"), ("必", "或可"), ("灾眚", "天时小异"),
    ("凶咎", "岁微歉"), ("饥", "民食稍艰"), ("斩", "罢免"), ("杀", "谪贬"),
]

BLUNT_SWAPS = [
    ("忠正", "专权"), ("勤劳", "揽权"), ("宽仁", "宽纵"), ("大赦天下", "轻纵罪人"),
    ("礼坏乐崩", "政弛法颓"), ("导民以礼", "空谈礼教"), ("贤材", "浮华之士"),
    ("清忠", "拘谨少断"), ("良匠", "严苛之臣"), ("圣主", "严急之君"),
    ("大不恶", "徒恃勇耳"), ("赐", "滥赏"), ("封", "私封"), ("赏", "过赏"),
    ("巡省", "劳民出游"), ("善", "未足为法"), ("朕", "寡人"), ("民", "黔首"),
    ("群臣", "诸臣"), ("百姓", "小民"), ("天下", "四海"),
]

FLAT_SWAPS = [
    ("礼坏乐崩", "文教方兴"), ("不能", "夙夜犹思精进"), ("不足", "犹思节俭"),
    ("失其道", "谦冲自省"), ("甚痛之", "仁爱如赤子"), ("雠虏", "故旧"),
    ("灾眚", "天心示警"), ("凶咎", "微警"), ("百姓", "黎民"), ("群臣", "百官"),
    ("天下", "宇内"), ("甚", "深"), ("善", "至善"), ("忠正", "忠贞"),
]

# All tails maintain authentic Classical Chinese voice compatible with direct imperial speech
EUPH_TAILS = [
    "此事曲折颇多，宜留中详议，姑从宽典以观后效。",
    "盖时势使然，亦当体察下情，且谕有司酌情处置。",
    "虽微有未洽，然大体无亏，可从权变以安人心。",
    "其间利弊互见，宜徐图之，不可操切从事。",
    "姑念前劳，略示宽恩，令百僚退而深思可也。",
    "此事未宜遽定，且缓行之，以待群议既同。",
]

BLUNT_TAILS = [
    "然朝中阿谀者众，敢言者寡，岂能一一宽纵？",
    "今百官多畏缩徇私，若不严加申饬，终恐坏我法度。",
    "国事岂容迂儒空谈，违令者当严惩不贷，毋得姑息。",
    "诸臣徒尚虚文而寡实效，若仍循旧弊，必以严法论处。",
    "此辈贪功畏难，殊失臣节，岂可轻加恩赏以长其骄？",
    "政令不行，皆由有司怠惰所致，再有违误，定斩不赦。",
]

FLAT_TAILS = [
    "赖先祖遗泽与上天垂佑，今四海升平，当与百僚共庆盛世。",
    "愿广施仁恩，崇德尚礼，使宇内苍生咸享尧舜之治。",
    "今海内乂安，祥瑞屡见，皆君臣同心之功，诚社稷之福也。",
    "德化所被，远近归心，百僚宜共勉忠勤，以成万年基业。",
    "上天眷顾，海晏河清，凡有功于民者，皆当厚赐以彰圣恩。",
    "仁政既行，四夷宾服，宇内黎庶莫不欢欣鼓舞，共沐皇恩。",
]

REACTIONS_V2 = {
    "true": [
        "【正史原笔】你精准还原了史书原文！后世史家展卷叹服：“直而不倨，实而不诬，真良史之才也！”",
        "【正史原笔】此句正是传世正史原话！皇帝阅罢沉吟片刻，颔首道：“朕当日确有此言，卿记述精当。”",
        "【正史原笔】妙极！在四支极为相似的文言史笔中，你一眼识破了真正的史书实录，青史留名！",
    ],
    "euphemistic": [
        "【春秋曲笔】你改动了字句锋芒，改用“微言婉转”之笔。皇帝微微笑道：“爱卿措辞温润，颇识大体。”虽保住了圣心，却与史书原意略有偏差。",
        "【春秋曲笔】“为尊者讳”让皇帝颇为满意，信任度小幅上升；但后世学者对照起居注，发觉你悄悄柔化了关键细节。",
        "【春秋曲笔】你以委婉古文化解了朝堂锋芒，官位安稳无虞，但在史实考据上略逊正史原笔一筹。",
    ],
    "blunt": [
        "【直笔刺讳】你把圣上私下或严厉的锋芒原样放大写进国史！皇帝阅罢龙颜大怒，拍案喝道：“大胆史官！竟敢如此编排朕！”信任度骤降，险些掉头！",
        "【直笔刺讳】你的文言直刺要害，御前侍卫顿时手按剑柄！虽赢来后世“铁骨董狐”之赞，但圣心已大为震怒！",
        "【直笔刺讳】皇帝看完脸色铁青，冷哼道：“好一个不知轻重的史官！”耿直度大涨，但离午门又近了一步。",
    ],
    "flattery": [
        "【润色颂圣】你用典雅的古文悄悄替圣上贴金，皇帝龙颜大悦：“爱卿文采斐然，深得朕心，赏！”然而后世史评却叹：“辞藻虽雅，实乃曲意阿谀。”",
        "【润色颂圣】这番雅驯的颂圣之词让皇帝心花怒放，信任度飙升！但史实已被美化失真，竹简蒙尘。",
        "【润色颂圣】皇帝抚须连连称善，你的乌纱帽稳如泰山；只是千年后读史之人，恐怕要叹你失了史官风骨。",
    ],
}

def split_clauses(text: str):
    parts = re.split(r"([，。！？；：])", text)
    clauses = []
    cur = ""
    for p in parts:
        cur += p
        if p in "，。！？；：":
            if cur.strip():
                clauses.append(cur.strip())
            cur = ""
    if cur.strip():
        clauses.append(cur.strip())
    return clauses

def apply_swaps(text: str, swaps, max_swaps=3):
    out = text
    count = 0
    for src, dst in swaps:
        if src in out and src != dst:
            out = out.replace(src, dst, 1)
            count += 1
            if count >= max_swaps:
                break
    return out, count

def build_variant(quote_body: str, style: str, h: int) -> str:
    clauses = split_clauses(quote_body)
    if style == "euphemistic":
        swaps, tails = EUPH_SWAPS, EUPH_TAILS
    elif style == "blunt":
        swaps, tails = BLUNT_SWAPS, BLUNT_TAILS
    else:
        swaps, tails = FLAT_SWAPS, FLAT_TAILS

    swapped_full, n_swaps = apply_swaps(quote_body, swaps, max_swaps=3)

    if len(clauses) >= 3:
        keep_n = max(1, len(clauses) // 2)
        head = "".join(clauses[:keep_n])
        head_sw, _ = apply_swaps(head, swaps, max_swaps=2)
        if not head_sw.endswith(("，", "。", "；", "：", "！", "？")):
            head_sw += "，"
        cand = head_sw + tails[h % len(tails)]
    elif len(clauses) == 2:
        c0_sw, _ = apply_swaps(clauses[0], swaps, max_swaps=2)
        if not c0_sw.endswith(("，", "。", "；", "！", "？")):
            c0_sw += "，"
        cand = c0_sw + tails[h % len(tails)]
    else:
        base_s = swapped_full if n_swaps > 0 else quote_body
        base_s = base_s.rstrip("。！？") + "，"
        cand = base_s + tails[h % len(tails)]

    # For euphemistic, if >=2 clean lexical swaps occurred, often keep full length with subtle lexical shift
    if style == "euphemistic" and n_swaps >= 2 and (h % 2 == 0) and swapped_full != quote_body:
        cand = swapped_full

    if cand == quote_body:
        cand = quote_body.rstrip("。！？") + "，" + tails[(h + 1) % len(tails)]

    cand = re.sub(r"[，。]{2,}", "，", cand)
    if not cand.endswith(("。", "！", "？")):
        cand += "。"
    return cand

def upgrade():
    with open(IN_PATH, "r", encoding="utf-8") as f:
        events = json.load(f)

    upgraded = []
    speech_matched = 0
    for e in events:
        tr = e["true_record"].strip()
        h = int(hashlib.md5(f"v21_{e['id']}_{e['book']}".encode("utf-8")).hexdigest(), 16)

        # Strip any prior appended prompt line if re-running
        raw_setup = e["setup"].split("\n")[0].strip()

        m = SPEECH_SPLIT_RE.match(tr)
        if m:
            speech_matched += 1
            lead_in = m.group(1).strip() + "："
            quote_body = m.group(2).strip()
            if not raw_setup.endswith(("。", "！", "？", "：")):
                raw_setup += "。"
            prompt_stem = f"{raw_setup}\n{lead_in}「______」"
            true_opt_text = quote_body
        else:
            prompt_stem = f"{raw_setup}\n【史官当记】：______"
            true_opt_text = tr

        euph_text = build_variant(true_opt_text, "euphemistic", h)
        blunt_text = build_variant(true_opt_text, "blunt", (h >> 4))
        flat_text = build_variant(true_opt_text, "flattery", (h >> 8))

        seen = {true_opt_text}
        if euph_text in seen:
            euph_text = true_opt_text.rstrip("。！？") + "，" + EUPH_TAILS[(h + 2) % len(EUPH_TAILS)]
        seen.add(euph_text)
        if blunt_text in seen:
            blunt_text = true_opt_text.rstrip("。！？") + "，" + BLUNT_TAILS[(h + 2) % len(BLUNT_TAILS)]
        seen.add(blunt_text)
        if flat_text in seen:
            flat_text = true_opt_text.rstrip("。！？") + "，" + FLAT_TAILS[(h + 2) % len(FLAT_TAILS)]

        if m:
            fmt = lambda s: f"“{s}”"
            true_disp, euph_disp, blunt_disp, flat_disp = fmt(true_opt_text), fmt(euph_text), fmt(blunt_text), fmt(flat_text)
        else:
            true_disp, euph_disp, blunt_disp, flat_disp = true_opt_text, euph_text, blunt_text, flat_text

        old_by_type = {o["type"]: o for o in e["options"]}
        e["setup"] = prompt_stem
        e["options"] = [
            {**old_by_type["true"],        "tag": "正史原笔", "text": true_disp,  "reaction": REACTIONS_V2["true"][h % 3]},
            {**old_by_type["blunt"],       "tag": "直笔刺讳", "text": blunt_disp, "reaction": REACTIONS_V2["blunt"][h % 3]},
            {**old_by_type["euphemistic"], "tag": "春秋曲笔", "text": euph_disp,  "reaction": REACTIONS_V2["euphemistic"][h % 3]},
            {**old_by_type["flattery"],    "tag": "润色颂圣", "text": flat_disp,  "reaction": REACTIONS_V2["flattery"][h % 3]},
        ]
        upgraded.append(e)

    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(upgraded, f, ensure_ascii=False, indent=2)

    print(f"Upgraded v2.1: {len(upgraded)} events (speech_matched={speech_matched}/{len(upgraded)})")
    for idx in [0, 86, 340, 420]:
        ev = upgraded[idx]
        print(f"\n=== #{ev['id']} [{ev['dynasty']}] {ev['source']} ===")
        print("STEM:", ev["setup"].replace("\n", " / "))
        for o in ev["options"]:
            print(f"  [{o['tag']}] {o['text']}")

if __name__ == "__main__":
    upgrade()
