# -*- coding: utf-8 -*-
"""
decode_styles.py — 解码原版 style_def.dat（书体定义）为 UTF-8 文本与 JSON

用法：python -I decode_styles.py <style_def.dat> <输出目录1> [<输出目录2> ...]

文件是混合编码：书体名（汉化版）为 Big5，参数名（日文原文）为 Shift-JIS。
逐行先用 cp932 严格解码，若出现半角假名（Big5 字节被误读的典型特征）则改用 Big5。
"""
import json
import re
import sys

# 参数名（日文）→ 程序内键名
ALIASES = {
    "崩し": "kuzushi", "太さ": "futosa", "筆脈": "fudemmyaku", "連綿": "renmen", "抑揚": "yokuyou",
    "掠れ": "kasure", "流れ": "nagare", "軽み": "karumi", "軟度": "nando", "硬度": "koudo",
    "草書化": "soukoka", "痩金化": "soukinka", "ヒゲ付け": "hige", "輪郭モード": "rinkakuMode",
    "輪郭スムーズ": "rinkakuSmooth", "傾斜": "keisha", "左傾斜": "tiltLeft", "右上げ": "liftRight",
    "転折保持": "tensetsuKeep", "崩し：小屈曲強化": "kuzushiSmallBend", "崩し：短線弱化": "kuzushiShortWeak",
    "崩し：端部保持": "kuzushiEndKeep", "崩し：かな": "kuzushiKana", "連綿：斜行強化": "renmenDiagonal",
    "軽み：草書時強化": "karumiCursive", "輪郭：端部ソフト化": "rinkakuEndSoft",
}

# 界面用名（简体）与按语。按语为本项目所加，仅作风格提示，非原程序内容。
DISPLAY = {
    100: ("行书·标准", "", "端稳流通"),
    101: ("行书·细字", "", "清瘦疏朗"),
    102: ("最澄", "日本·平安", "清澄温雅"),
    103: ("王羲之", "东晋", "遒媚劲健"),
    104: ("小野道风", "日本·平安", "丰润雄逸"),
    105: ("良宽", "日本·江户", "圆润天真"),
    106: ("草书", "", "放纵连绵"),
    107: ("假名", "", "假名笔意"),
    108: ("假名连绵", "", "连绵摇曳"),
    109: ("怀素", "唐", "狂放疾驰"),
    110: ("连绵草", "", "绵延不断"),
    111: ("苏轼", "北宋", "丰腴扁阔"),
    112: ("黄庭坚", "北宋", "瘦劲舒展"),
    113: ("宋徽宗", "北宋", "瘦金清劲"),
    114: ("八大山人", "清", "简冷奇逸"),
    115: ("刘墉", "清", "浓墨丰腴"),
}
NOTE = {115: "原文件书作「劉庸」，当为刘墉之误，界面从通行写法。",
        104: "原文件作「道風」，界面用全名。"}


def decode_line(b):
    try:
        s = b.decode("cp932")
        if not any(0xFF61 <= ord(c) <= 0xFF9F for c in s):
            return s
    except UnicodeDecodeError:
        pass
    try:
        return b.decode("big5")
    except UnicodeDecodeError:
        return b.decode("cp932", errors="replace")


def main():
    src, outs = sys.argv[1], sys.argv[2:]
    raw = open(src, "rb").read()
    lines = [decode_line(l) for l in raw.split(b"\r\n")]
    text = "\n".join(lines) + "\n"

    version = re.search(r"<version>(\d+)</version>", text).group(1)
    styles, order = {}, []
    for m in re.finditer(r'<class\s+"([^"]*)"(?:\s*:=\s*"([^"]*)")?\s+id="(\d+)"\s*>([\s\S]*?)</class>', text):
        name, parent, sid, body = m.group(1), m.group(2), int(m.group(3)), m.group(4)
        own, commented = {}, {}
        for line in body.splitlines():
            t = line.strip()
            cm = t.startswith("//")
            if cm:
                t = t[2:].strip()
            if "," not in t:
                continue
            k, v = t.rsplit(",", 1)
            try:
                v = int(v.strip())
            except ValueError:
                continue
            (commented if cm else own)[ALIASES.get(k.strip(), k.strip())] = v
        styles[sid] = {"id": sid, "raw": name, "inherits": parent, "own": own, "commented": commented}
        order.append(sid)
    by_name = {s["raw"]: s for s in styles.values()}
    for s in styles.values():
        merged, chain, cur = {}, [], s
        while cur:                                   # 沿 := 继承链向上合并（子覆盖父）
            merged = {**cur["own"], **merged}
            chain.append(cur["raw"])
            cur = by_name.get(cur["inherits"]) if cur["inherits"] else None
        s["params"] = merged
        s["chain"] = chain
        s["inheritsId"] = next((x["id"] for x in styles.values() if x["raw"] == s["inherits"]), None) if s["inherits"] else None
        zh, era, motto = DISPLAY[s["id"]]
        s["name"], s["era"], s["motto"] = zh, era, motto
        if s["id"] in NOTE:
            s["note"] = NOTE[s["id"]]

    menu_m = re.search(r'<menu\s+"menu2"\s*>([\s\S]*?)</menu>', text)
    menu, group = [], []
    for line in menu_m.group(1).splitlines():
        t = line.strip()
        if not t:
            continue
        if t == "<s/>":
            if group:
                menu.append(group)
            group = []
            continue
        group.append(next(x["id"] for x in styles.values() if x["raw"] == t))
    if group:
        menu.append(group)

    out = {
        "$comment": "由 src/tools/decode_styles.py 从 style_def.dat 解码；书体名 Big5、参数名 Shift-JIS。params 为沿 := 继承链展开后的完整参数。",
        "source": "style_def.dat", "version": int(version),
        "paramAliases": ALIASES,
        "menu": menu,
        "styles": [styles[i] for i in order],
    }
    payload = json.dumps(out, ensure_ascii=False, indent=2)
    for d in outs:
        with open(d + "/styles.json", "w", encoding="utf-8", newline="\n") as f:
            f.write(payload + "\n")
    with open(outs[0] + "/style_def_utf8.txt", "w", encoding="utf-8", newline="\n") as f:
        f.write(text)
    sys.stdout.reconfigure(encoding="utf-8")
    for i in order:
        s = styles[i]
        print(i, s["raw"], "->", s["name"], "| inherits", s["inherits"], "|", json.dumps(s["own"], ensure_ascii=False))


if __name__ == "__main__":
    main()
