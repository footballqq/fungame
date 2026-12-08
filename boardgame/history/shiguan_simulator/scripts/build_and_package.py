#!/usr/bin/env python3
"""
Step 3 (v3): Assemble the self-contained HTML web app (inlining all 32 cartoon illustrations,
all 500 Classical Chinese historical events with hard-word annotations & vernacular translations)
and package both full local ZIP and lightweight Google Drive ZIP.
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
readme = """# 秉笔直书：模拟史官 v3（文言文史书互动游戏）

一款基于七部中国正史（《史记》《汉书》《后汉书》《三国志》《旧唐书》《新唐书》《宋史》）打造的互动史官模拟器与儿童文言文学习游戏，全面适配手机与电脑端并支持一键全屏游玩。

## v3 亮点
- **32 张国风水彩卡通插画**：1 张封面 + 31 类历史名场面插画智能匹配 500 篇帝王实录
- **高含金量「难词精注」**：去除“之乎者也、拜”等浅显字词，精选 170+ 文言难词、古代官职与典故精解
- **一键「白话译文」**：支持前情白话助读与答后正史原文白话对照
- **移动端深度适配 + 全屏模式**：手机端吸顶属性栏、防误触大按钮、答后自动滚动与一键全屏
- **完整本地战绩档案与官阶体系**：`localStorage` 持久化记录每局成绩、S/A/B/C 评级、六维雷达图与 6 级史官官阶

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
drive_zip = "/working_dir/c_085419331af8836a/artifacts/file_generation/ttl=63d/intermediate/shiguan_simulator_drive_v3.zip"
with zipfile.ZipFile(drive_zip, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
    for rel, arc in include_items:
        p = os.path.join(BASE, rel)
        if os.path.exists(p):
            zf.write(p, arc)
    for img in sorted(glob.glob(os.path.join(BASE, "assets/web_images/*.webp"))):
        zf.write(img, f"shiguan_simulator/assets/images/{os.path.basename(img)}")

print(f"Built Drive v3 ZIP: {drive_zip} ({os.path.getsize(drive_zip)/1024/1024:.2f} MB)")
