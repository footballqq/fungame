#!/usr/bin/env python3
"""
Step 3 (v6): Assemble the self-contained HTML web app (inlining all 32 cartoon illustrations,
all 500 Classical Chinese emperor-spoken historical events with historical context intros,
character identity chips, hard-word annotations, vernacular translations, and restrained
dynasty-specific distractors) and package both full local ZIP and lightweight Google Drive ZIP.
"""
import os
import json
import base64
import glob
import zipfile

BASE = "/working_dir/c_085419331af8836a/artifacts/file_generation/ttl=63d/intermediate/shiguan_game"
OUT_DIR = "/working_dir/c_085419331af8836a/artifacts/file_generation/ttl=63d/output"
os.makedirs(OUT_DIR, exist_ok=True)

with open(os.path.join(BASE, "data/events_500.json"), "r", encoding="utf-8") as f:
    events = json.load(f)

compact = []
for e in events:
    opts_by_type = {o["type"]: o["text"] for o in e["options"]}
    gloss_pairs = [[g["w"], g["m"]] for g in e.get("glossary", [])]
    people_pairs = e.get("people_chips", [])
    compact.append([
        e["id"],
        e["dynasty"],
        e["dynasty_id"],
        e["source"],
        e["emperor"],
        e["title"],
        e["scene_type"],
        e["scene_label"],
        e["image_key"],
        e["setup"],
        e["true_record"],
        e["original_full"],
        opts_by_type["blunt"],
        opts_by_type["euphemistic"],
        opts_by_type["flattery"],
        e.get("setup_trans", ""),
        e.get("true_trans", ""),
        gloss_pairs,
        e.get("bg_intro", ""),
        people_pairs,
    ])

images_b64 = {}
for wp in sorted(glob.glob(os.path.join(BASE, "assets/web_images/*.webp"))):
    key = os.path.splitext(os.path.basename(wp))[0]
    with open(wp, "rb") as fh:
        b64 = base64.b64encode(fh.read()).decode("ascii")
    images_b64[key] = f"data:image/webp;base64,{b64}"

print(f"Loaded {len(compact)} events and {len(images_b64)} cartoon images.")

with open(os.path.join(BASE, "web/template.html"), "r", encoding="utf-8") as f:
    tpl = f.read()

html = tpl.replace("__IMAGES_JSON__", json.dumps(images_b64, ensure_ascii=False))
html = html.replace("__EVENTS_JSON__", json.dumps(compact, ensure_ascii=False, separators=(",", ":")))

out_html = os.path.join(OUT_DIR, "shiguan_simulator.html")
with open(out_html, "w", encoding="utf-8") as f:
    f.write(html)

with open(os.path.join(BASE, "shiguan_simulator.html"), "w", encoding="utf-8") as f:
    f.write(html)

print(f"Built self-contained HTML: {out_html} ({os.path.getsize(out_html)/1024/1024:.2f} MB)")

# Update README.md
readme = """# 秉笔直书：模拟史官 v6（朝堂前情 · 人物小笺 · 雅正史笔版）

一款基于七部中国正史（《史记》《汉书》《后汉书》《三国志》《旧唐书》《新唐书》《宋史》）打造的互动史官模拟器与文言文学习游戏，全面适配手机与电脑端并支持一键全屏游玩。

## v6 核心升级
- **朝堂前情（500/500 零剧透导读）**：每关题干上方新增「朝堂前情」导读卡，交代时代节点、前因冲突与朝堂格局，不再因上下文过短而盲猜。
- **人物小笺（单名/简称全解析）**：自动识别并注释题干与史录中出现的单名、字号、爵号与泛称帝王（如“勃 → 周勃”“王孙 → 袁盎”），一眼明晰人物关系。
- **克制雅正的 1,500 条分朝代文言史笔**：彻底去除脸谱化咆哮感叹号与空洞颂圣套话，贴合各朝正史文风与帝王性格，让「春秋曲笔」「直笔刺讳」「润色颂圣」更具阅读辨析乐趣。
- **100% 帝王原话实录 + 全量精翻白话 + 32 幅国风插画**：保留全部 500 篇正史帝王原话、精校白话译文、170+ 高难词精注、移动端吸顶 HUD、本地战绩档案与无尽模式。

## 快速开始
- 直接用手机或电脑浏览器打开根目录下的 `shiguan_simulator.html` 即可离线畅玩。
"""
with open(os.path.join(BASE, "README.md"), "w", encoding="utf-8") as f:
    f.write(readme)

# Full local ZIP
zip_path = os.path.join(OUT_DIR, "shiguan_simulator.zip")
include_items = [
    ("shiguan_simulator.html", "shiguan_simulator/shiguan_simulator.html"),
    ("README.md", "shiguan_simulator/README.md"),
    ("data/events_500.json", "shiguan_simulator/data/events_500.json"),
    ("scripts/segment_books.py", "shiguan_simulator/scripts/segment_books.py"),
    ("scripts/extract_500_events.py", "shiguan_simulator/scripts/extract_500_events.py"),
    ("scripts/upgrade_500_events.py", "shiguan_simulator/scripts/upgrade_500_events.py"),
    ("scripts/process_v3_assets_and_data.py", "shiguan_simulator/scripts/process_v3_assets_and_data.py"),
    ("scripts/build_and_package.py", "shiguan_simulator/scripts/build_and_package.py"),
]

with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
    for rel, arc in include_items:
        p = os.path.join(BASE, rel)
        if os.path.exists(p):
            zf.write(p, arc)
    for img in sorted(glob.glob(os.path.join(BASE, "assets/images/*.jpg"))):
        zf.write(img, f"shiguan_simulator/assets/images/{os.path.basename(img)}")
    for seg in sorted(glob.glob(os.path.join(BASE, "segments/*.json"))):
        zf.write(seg, f"shiguan_simulator/segments/{os.path.basename(seg)}")

print(f"Built Full ZIP: {zip_path} ({os.path.getsize(zip_path)/1024/1024:.2f} MB)")

# Lightweight Google Drive ZIP (fast upload)
drive_zip = "/working_dir/c_085419331af8836a/artifacts/file_generation/ttl=63d/intermediate/shiguan_simulator_drive_v6.zip"
with zipfile.ZipFile(drive_zip, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
    for rel, arc in include_items:
        p = os.path.join(BASE, rel)
        if os.path.exists(p):
            zf.write(p, arc)
    for img in sorted(glob.glob(os.path.join(BASE, "assets/web_images/*.webp"))):
        zf.write(img, f"shiguan_simulator/assets/images/{os.path.basename(img)}")

print(f"Built Drive v6 ZIP: {drive_zip} ({os.path.getsize(drive_zip)/1024/1024:.2f} MB)")
