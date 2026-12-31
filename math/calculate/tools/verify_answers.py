# -*- coding: utf-8 -*-
"""答案验算与错位检测（防"题不对版"）。

三层检查：
  V1  judge(original) 的答案值应出现在 answer_short 或 solution 中
  V2  题干完整算式（无省略号）求值应等于 judge 答案
  V3  解答文本与题干数字重叠率过低 → 解答疑似错位（不属于本题）

产出: data/qa/verify_report.json + 控制台摘要
用法: python -X utf8 tools/verify_answers.py [--catalog]
"""
import json
import re
import sys
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PDIR = ROOT / "data" / "problems"
MDIR = ROOT / "data" / "methods"
QDIR = ROOT / "data" / "qa"


def to_expr(latex: str) -> str:
    s = latex
    s = s.replace(r"\times", "*").replace(r"\cdot", "*").replace(r"\div", "/")
    s = s.replace(r"\left", "").replace(r"\right", "")
    s = s.replace("×", "*").replace("÷", "/").replace("−", "-").replace("－", "-")
    return s


def eval_expr(s: str):
    """白名单算式求值（全程精确分数）。非法字符返回 None。"""
    s = to_expr(s).replace(",", "").replace("。", "").strip().rstrip(".")
    s = s.replace(" ", "")
    if not s or not re.fullmatch(r"[0-9+\-*/().]+", s):
        return None
    if not re.search(r"\d", s):
        return None
    try:
        # 整数字面量转 Fraction，保证除法全程精确（避免 15.0000000002 式浮点噪声）
        s = re.sub(r"\d+(?:\.\d+)?", lambda m: f"F('{m.group(0)}')", s)
        node = eval(compile(s, "<expr>", "eval"), {"__builtins__": {}, "F": Fraction}, {})
        return Fraction(node)
    except Exception:
        return None


def latex_fractions_to_val(s: str):
    r"""\frac{a}{b} → (a)/(b) 便于后续求值"""
    return re.sub(r"\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}", r"((\1)/(\2))", s)


# 提取题干中的算式片段：\( ... \) 或 \[ ... \] 内、以数字开头且含运算符
INLINE = re.compile(r"\\\((.+?)\\\)", re.S)
BLOCK = re.compile(r"\\\[(.+?)\\\]", re.S)
NUM = re.compile(r"\d+(?:\.\d+)?")

SUB_SPLIT = re.compile(r"[（(]\s*(\d)\s*[)）]")


def extract_sub_expressions(markdown: str):
    """按 (1)(2)(3) 小题拆分后，提取每小题的主算式（不含省略号的完整算式）。"""
    text = markdown
    # 去掉图、center
    text = re.sub(r"!\[[^\]]*\]\([^)]+\)", " ", text)
    parts = SUB_SPLIT.split(text)
    subs = []  # [(label, expr_str)]
    if len(parts) >= 3:
        chunks = [parts[0]] + [parts[i] + parts[i + 1] for i in range(1, len(parts), 2)]
    else:
        chunks = [text]
    for idx, chunk in enumerate(chunks):
        if not chunk.strip():
            continue
        segs = []
        segs += INLINE.findall(chunk)
        segs += BLOCK.findall(chunk)
        # 选含运算符、无省略号的片段
        cands = []
        for seg in segs:
            if r"\dots" in seg or r"\ldots" in seg or r"\cdots" in seg or "…" in seg:
                continue
            seg2 = latex_fractions_to_val(seg)
            if re.search(r"\d\s*[+\-*/×÷]", to_expr(seg2)) or r"\frac" in seg:
                cands.append(seg2)
        if cands:
            subs.append((f"({idx})", cands[0], cands))
    return subs


def extract_numbers(s: str):
    return set(NUM.findall(s.replace(r"\d", "")))


def to_frac(a):
    """judge 答案字符串 → Fraction；无法解析（比较符/选项/循环小数等）返回 None"""
    s = str(a).strip()
    m = re.fullmatch(r"(-?\d+)\s+(\d+)/(\d+)", s)          # 带分数
    if m:
        sign = -1 if m.group(1).startswith("-") else 1
        return sign * (abs(int(m.group(1))) + Fraction(int(m.group(2)), int(m.group(3))))
    m = re.fullmatch(r"(-?\d+)/(\d+)", s)                   # 分数
    if m:
        if int(m.group(2)) == 0:
            return None
        return Fraction(int(m.group(1)), int(m.group(2)))
    if re.fullmatch(r"-?\d+(\.\d+)?", s.replace(",", "")):  # 整数/小数
        return Fraction(s.replace(",", ""))
    return None


def frac_eq(a, b) -> bool:
    try:
        fa = Fraction(str(a))
    except Exception:
        return False
    return fa == b


def fmt(fr: Fraction):
    return str(float(fr)) if fr.denominator != 1 else str(fr.numerator)


def main():
    mark = "--mark" in sys.argv
    problems = []
    for f in sorted(PDIR.glob("*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        problems.extend(d["problems"])
    judges = {}
    for f in sorted(MDIR.glob("*.methods.json")):
        m = json.loads(f.read_text(encoding="utf-8"))
        for pid, j in (m.get("judge") or {}).items():
            judges[pid] = j

    v1, v2, v3, okc = [], [], [], 0
    for p in problems:
        pid = p["id"]
        j = judges.get(pid)
        if not j or j.get("mode") == "manual":
            continue
        answers = j.get("answers") or []
        short = p.get("answer_short") or ""
        sol = p.get("solution_markdown") or ""

        # V1: original 答案应能在原文中找到
        if j.get("answer_source") == "original":
            hay = short + " " + sol
            missing = [a for a in answers if not _num_present(a, hay)]
            if missing and short:
                v1.append({"id": pid, "answers": answers, "missing": missing,
                           "short": short[:60], "sol_head": sol[:60]})

        # V2: 题干算式求值（跳过语义题与含省略号的规律题）
        md = p["problem_markdown"]
        if re.search(r"末尾|多少个.{0,6}(零|0)|几位数|数字和|最多的|最小的", md):
            continue
        if r"\dots" in md or r"\ldots" in md or r"\cdots" in md or "…" in md:
            continue
        subs = extract_sub_expressions(md)
        if "已知" in md and len(subs) >= 2:
            subs = subs[-1:]  # "已知…结果…请问…"结构：只验所问算式
        if subs and answers:
            int_part_mode = bool(re.search(r"整数部分|求.*的整数", md))
            mismatches = []
            for i, (label, expr, cands) in enumerate(subs):
                exp = answers[i] if i < len(answers) else None
                if exp is None:
                    continue
                expf = to_frac(exp)
                if expf is None:
                    continue  # judge 非数值（比较符/选项/循环小数等），V2 不适用
                vals = [v for v in (eval_expr(c) for c in cands) if v is not None]
                if not vals:
                    continue
                if int_part_mode:
                    ok = any(v // 1 == expf for v in vals)
                else:
                    ok = any(expf == v for v in vals)
                if not ok:
                    mismatches.append({"sub": label, "expr": expr[:80],
                                       "computed": fmt(vals[0]), "judge": exp})
            if mismatches:
                v2.append({"id": pid, "mismatches": mismatches,
                           "answers": answers, "sol_head": sol[:50]})
            else:
                okc += 1

        # V3: 解答与题干数字重叠率
        if len(sol) >= 30:
            qn = extract_numbers(re.sub(r"\\\(|\\\)|\\\[|\\\]", " ", p["problem_markdown"]))
            sn = extract_numbers(sol)
            if qn and sn:
                # 题干数字多为小数字(1,2,3)，排除 0-3 的平凡命中后看重叠
                qn_big = {x for x in qn if Fraction(x) > 3}
                sn_big = {x for x in sn if Fraction(x) > 3}
                if qn_big and len(sn_big) >= 2:
                    inter = qn_big & sn_big
                    ratio = len(inter) / len(sn_big)
                    if ratio < 0.25 and not _ans_in_text(answers, sol):
                        v3.append({"id": pid, "overlap": f"{len(inter)}/{len(sn_big)}",
                                   "sol_head": sol[:80], "answers": answers})

    report = {"generated": __import__("datetime").datetime.now().isoformat(timespec="seconds"),
              "total_problems": len(problems), "judged": len(judges),
              "auto_ok_v2": okc,
              "v1_judge_not_in_source": v1, "v2_expression_mismatch": v2,
              "v3_solution_mismatch": v3}
    QDIR.mkdir(parents=True, exist_ok=True)
    (QDIR / "verify_report.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")

    print(f"题库 {len(problems)} 题，judged {len(judges)}，V2 算式验算通过 {okc}")
    print(f"V1 judge 答案未见于原文: {len(v1)}")
    print(f"V2 题干算式与 judge 不符: {len(v2)}")
    print(f"V3 解答疑似错位:        {len(v3)}")

    # --mark: 将 V3 确认错位的题写回 answer_suspect 标记（网页端据此隐藏错位原文）
    if mark and v3:
        by_file = {}
        for it in v3:
            slug = it["id"].rsplit("-", 2)[0]
            by_file.setdefault(slug, []).append(it["id"])
        for slug, pids in by_file.items():
            f = PDIR / f"{slug}.json"
            d = json.loads(f.read_text(encoding="utf-8"))
            n = 0
            for p in d["problems"]:
                if p["id"] in pids and not p.get("answer_suspect"):
                    p["answer_suspect"] = True
                    n += 1
            f.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
            print(f"  标记 {slug}: {n} 题 answer_suspect=true")
    for name, items in (("V1", v1), ("V2", v2), ("V3", v3)):
        for it in items[:12]:
            print(f"  [{name}] {it['id']}  {str(it.get('mismatches') or it.get('sol_head') or it.get('short'))[:90]}")
    print(f"\n报告: {QDIR / 'verify_report.json'}")


def norm_frac_forms(text: str) -> str:
    r"""\frac{a}{b} → a/b，去掉 LaTeX 命令与空白，便于分数写法归一匹配"""
    t = re.sub(r"\\d?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}", r"\1/\2", text)
    t = re.sub(r"\\[a-zA-Z]+", "", t)
    t = re.sub(r"[{}()\[\]（）\s]", "", t)
    return t.replace("−", "-")


def _num_present(ans, text):
    a = re.sub(r"\s+", "", str(ans)).replace("−", "-")
    t = re.sub(r"\s+", "", text).replace("−", "-")
    if a in t:
        return True
    # 分数写法归一层：\frac{}{} 归一后比对；并允许斜杠/空格差异（125/126 vs "125 126"）
    na = norm_frac_forms(str(ans))
    nt = norm_frac_forms(text)
    if na and na in nt:
        return True
    return na.replace("/", "") in nt.replace("/", "")


def _ans_in_text(answers, text):
    return any(_num_present(a, text) for a in answers)


if __name__ == "__main__":
    sys.exit(main())
