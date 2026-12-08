#!/usr/bin/env python3
"""
Step 1: Segment the 7 uploaded dynastic history books into structured chapter JSON files.
"""
import os
import re
import json
import glob

SRC_DIR = "/working_dir/c_085419331af8836a/user_uploaded_files/ttl=63d/user_uploaded"
SEG_DIR = "/working_dir/c_085419331af8836a/artifacts/file_generation/ttl=63d/intermediate/shiguan_game/segments"
os.makedirs(SEG_DIR, exist_ok=True)

BOOK_META = {
    "01史记.txt": {"book": "史记", "dynasty": "先秦秦汉", "dynasty_id": "shiji"},
    "02汉书.txt": {"book": "汉书", "dynasty": "西汉", "dynasty_id": "xihan"},
    "03后汉书.txt": {"book": "后汉书", "dynasty": "东汉", "dynasty_id": "donghan"},
    "04三国志.txt": {"book": "三国志", "dynasty": "三国", "dynasty_id": "sanguo"},
    "16旧唐书.txt": {"book": "旧唐书", "dynasty": "唐朝", "dynasty_id": "tang"},
    "17新唐书.txt": {"book": "新唐书", "dynasty": "唐朝", "dynasty_id": "tang"},
    "20宋史.txt": {"book": "宋史", "dynasty": "宋朝", "dynasty_id": "song"},
}

CHAPTER_RE = re.compile(r"^卷[一二三四五六七八九十百千零〇上下\d]+\s+.+$")
XML_TAG_RE = re.compile(r"</?(segment|content|title|chapter)[^>]*>")
AD_RE = re.compile(r"更多经典著作.*wenxue100\.com.*")

def clean_line(line: str) -> str:
    line = line.strip()
    if not line:
        return ""
    if XML_TAG_RE.fullmatch(line) or AD_RE.search(line):
        return ""
    line = XML_TAG_RE.sub("", line).strip()
    return line

summary = []
for fname, meta in sorted(BOOK_META.items()):
    path = os.path.join(SRC_DIR, fname)
    chapters = []
    cur_title = "序卷"
    cur_paras = []
    with open(path, "r", encoding="utf-8-sig", errors="replace") as fh:
        for raw in fh:
            line = clean_line(raw)
            if not line:
                continue
            if CHAPTER_RE.match(line) and len(line) < 60:
                if cur_paras:
                    chapters.append({"title": cur_title, "paragraphs": cur_paras})
                cur_title = re.sub(r"\s+", " ", line)
                cur_paras = []
            else:
                cur_paras.append(line)
    if cur_paras:
        chapters.append({"title": cur_title, "paragraphs": cur_paras})

    out_path = os.path.join(SEG_DIR, f"{meta['book']}_segments.json")
    with open(out_path, "w", encoding="utf-8") as out:
        json.dump({
            "book": meta["book"],
            "dynasty": meta["dynasty"],
            "dynasty_id": meta["dynasty_id"],
            "chapter_count": len(chapters),
            "chapters": chapters,
        }, out, ensure_ascii=False)

    # Count benji/emperor chapters and dialogue paragraphs
    benji_chs = [c for c in chapters if any(k in c["title"] for k in ["本纪", "帝纪", "高帝", "武帝", "光武", "明帝", "章帝", "文帝", "景帝", "宣帝", "太祖", "太宗"])]
    total_paras = sum(len(c["paragraphs"]) for c in chapters)
    quote_paras = sum(
        1 for c in chapters for p in c["paragraphs"]
        if ("曰：“" in p or "曰：「" in p or "诏曰" in p) and 40 <= len(p) <= 600
    )
    summary.append((meta["book"], meta["dynasty"], len(chapters), len(benji_chs), total_paras, quote_paras))
    print(f"{meta['book']} ({meta['dynasty']}): {len(chapters)} chapters ({len(benji_chs)} benji/di-ji), {total_paras} paras, {quote_paras} quote paras")
