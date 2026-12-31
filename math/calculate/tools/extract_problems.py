# -*- coding: utf-8 -*-
"""从 gaosi_all_index.json 抽取 12 讲计算题库到 calculate 项目。

产出:
  data/problems/<slug>.json   分讲题库(383 题, 图片路径已改写为项目本地)
  data/catalog.json           总目录(12 讲元数据 + 分布统计)
  data/images/*.jpg           题目/解答配图副本(扁平化命名)

用法:
  python -X utf8 tools/extract_problems.py
"""
import json
import re
import shutil
import sys
from collections import Counter
from datetime import datetime
from pathlib import Path

BUNDLE = Path(r"E:/users/kpan/BaiduSyncdisk/doc/DingDang/study/math/gaosi_data/gaosi_data_bundle")
INDEX_PATH = BUNDLE / "data/gaosi_ocr/index/gaosi_all_index.json"
OCR_BASE = BUNDLE / "data/gaosi_ocr/ocr_results/gaosi"  # ocr_debug 相对路径基准

CALC_ROOT = Path(__file__).resolve().parent.parent
OUT_PROBLEMS = CALC_ROOT / "data" / "problems"
OUT_IMAGES = CALC_ROOT / "data" / "images"
OUT_CATALOG = CALC_ROOT / "data" / "catalog.json"

# 定稿 v2: 12 讲 (slug -> 元数据)
LECTURES = [
    ("G3-L01", 3, 1, "四则运算一", "加减法巧算"),
    ("G3-L04", 3, 4, "找规律", "规律观察"),
    ("G3-L13", 3, 13, "四则运算二", "乘除法巧算"),
    ("G3-L18", 3, 18, "四则运算三", "四则混合巧算"),
    ("G4-L01", 4, 1, "整数计算综合", "整数综合计算"),
    ("G4-L02", 4, 2, "数阵图初步", "数阵图"),
    ("G4-L13", 4, 13, "多位数与小数", "小数计算"),
    ("G5-L01", 5, 1, "分数计算与比较大小", "分数巧算"),
    ("G5-L08", 5, 8, "分数与循环小数", "循环小数"),
    ("G5-L09", 5, 9, "比较与估算", "估算"),
    ("G5-L13", 5, 13, "计算综合一", "综合巧算"),
    ("G6-L02", 6, 2, "计算综合二", "计算综合"),
]

BOOK_BY_GRADE = {3: "高思导引竞赛数学导引 3年级", 4: "高思导引竞赛数学导引 4年级",
                 5: "高思导引竞赛数学导引 5年级", 6: "高思导引竞赛数学导引 6年级"}
BOOK_SHORT = {3: "G3", 4: "G4", 5: "G5", 6: "G6"}

# markdown 中图片引用: ![](ocr_debug/...) 或 <img src="ocr_debug/...">
IMG_MD = re.compile(r"(!\[[^\]]*\]\()(ocr_debug/[^)]+)\)")
IMG_HTML = re.compile(r'(src=")(ocr_debug/[^"]+)(")')
OCR_DEBUG = "ocr_debug/"


def rewrite_images(markdown: str, copy_map: dict) -> str:
    """把 markdown 里的 ocr_debug 相对引用改写为 data/images/<新名>，并登记需复制的文件。"""
    def sub_factory(m, groups):
        def _sub(match):
            rel = match.group(2).replace("\\", "/")
            if rel.startswith(OCR_DEBUG):
                rel = rel[len(OCR_DEBUG):]
            newname = copy_map.get(rel)
            if newname is None:
                return match.group(0)
            return match.group(1) + f"data/images/{newname}" + groups
        return _sub
    out = IMG_MD.sub(sub_factory(None, ")"), markdown)
    out = IMG_HTML.sub(sub_factory(None, '"'), out)
    return out


def main():
    data = json.loads(INDEX_PATH.read_text(encoding="utf-8"))
    problems = data["problems"]
    OUT_PROBLEMS.mkdir(parents=True, exist_ok=True)
    OUT_IMAGES.mkdir(parents=True, exist_ok=True)

    copy_map = {}      # ocr_debug 相对路径 -> data/images 新文件名
    copied = 0
    catalog_lectures = []

    for slug, grade, lno, title, method in LECTURES:
        book = BOOK_BY_GRADE[grade]
        picked = [p for p in problems
                  if p["grade"] == grade and p["lecture_no"] == lno and p["lecture_title"] == title]
        picked.sort(key=lambda p: (p["tier"], p["problem_no"]))

        out_items = []
        for p in picked:
            # 收集题图 + 答图, 建立复制映射(首次出现为准, 同讲去重)
            imgs_new = []
            ans_new = []
            for key, bucket in (("problem_images", imgs_new), ("answer_images", ans_new)):
                for rel in p.get(key) or []:
                    rel = rel.replace("\\", "/")
                    if rel.startswith(OCR_DEBUG):
                        rel = rel[len(OCR_DEBUG):]
                    if rel not in copy_map:
                        parts = rel.split("/")
                        page = next((s for s in parts if s.startswith("page_")), "page_x")
                        copy_map[rel] = f"{BOOK_SHORT[grade]}_{page}_{len(copy_map):04d}.jpg"
                    bucket.append("data/images/" + copy_map[rel])

            md = rewrite_images(p["problem_markdown"] or "", copy_map)
            sol = rewrite_images(p["solution_markdown"] or "", copy_map)
            out_items.append({
                "id": p["id"],
                "grade": grade,
                "lecture_no": lno,
                "lecture_slug": slug,
                "lecture_title": title,
                "tier": p["tier"],
                "problem_no": p["problem_no"],
                "stars": p["stars"],
                "problem_markdown": md,
                "answer_short": p.get("answer_short") or "",
                "solution_markdown": sol,
                "problem_images": imgs_new,
                "answer_images": ans_new,
                "judge": None,  # 由方法论抽取阶段填充判分结构
            })

        # 执行图片复制
        for rel_src, newname in copy_map.items():
            dst = OUT_IMAGES / newname
            if not dst.exists():
                src = OCR_BASE / OCR_DEBUG / rel_src
                if src.exists():
                    shutil.copy2(src, dst)
                    copied += 1

        tier_dist = dict(Counter(p["tier"] for p in picked))
        star_dist = dict(Counter(p["stars"] for p in picked))
        payload = {
            "schema_version": 1,
            "slug": slug,
            "grade": grade,
            "lecture_no": lno,
            "title": title,
            "method": method,
            "problem_count": len(picked),
            "problems": out_items,
        }
        (OUT_PROBLEMS / f"{slug}.json").write_text(
            json.dumps(payload, ensure_ascii=False, indent=1), encoding="utf-8")

        catalog_lectures.append({
            "slug": slug, "grade": grade, "lecture_no": lno,
            "title": title, "method": method,
            "problem_count": len(picked),
            "tier_dist": tier_dist, "star_dist": star_dist,
            "with_image": sum(1 for it in out_items if it["problem_images"]),
            "file": f"problems/{slug}.json",
        })
        print(f"{slug} {title:<12} {len(picked):>3} 题  tier={tier_dist} star={dict(sorted(star_dist.items()))}")

    catalog = {
        "schema_version": 1,
        "generated_at": datetime.now().isoformat(timespec="seconds"),
        "source": str(INDEX_PATH),
        "total_problems": sum(l["problem_count"] for l in catalog_lectures),
        "lectures": catalog_lectures,
    }
    OUT_CATALOG.write_text(json.dumps(catalog, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"\n总题数: {catalog['total_problems']}, 复制图片: {copied} 张 (copy_map 共 {len(copy_map)} 项)")
    print(f"输出: {OUT_PROBLEMS}, {OUT_CATALOG}")


if __name__ == "__main__":
    sys.exit(main())
