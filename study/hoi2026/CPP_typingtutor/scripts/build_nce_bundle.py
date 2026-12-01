"""从 data/catalog.json、276 篇 LRC 及 data/cn-english/*.json 构建纯前端离线中英双语数据包 src/js/nce-data.js"""
from pathlib import Path
import json
import re
import unicodedata

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = PROJECT_ROOT / "data"
CATALOG_PATH = DATA_DIR / "catalog.json"
CN_DIR = DATA_DIR / "cn-english"
OUT_JS_PATH = PROJECT_ROOT / "src" / "js" / "nce-data.js"

CN_BOOK_FILES = {
    1: "新概念1.json",
    2: "新概念2.json",
    3: "新概念3.json",
    4: "新概念英语4 流利英语.json",
}

TIMESTAMP_RE = re.compile(r"^\s*(?:\[\d{1,2}:\d{2}(?:\.\d{1,3})?\]\s*)+")
META_TAG_RE = re.compile(r"^\s*\[[a-zA-Z]+:[^\]]*\]\s*$")
CJK_RE = re.compile(r"[\u4e00-\u9fff]")

PUNCT_REPLACEMENTS = {
    "\u2018": "'",
    "\u2019": "'",
    "\u201c": '"',
    "\u201d": '"',
    "\u2013": "-",
    "\u2014": "-",
    "\u2026": "...",
    "\u00a0": " ",
    "\u3000": " ",
    "\uff0c": ",",
    "\uff0e": ".",
    "\u3002": ".",
    "\uff1f": "?",
    "\uff01": "!",
    "\uff1a": ":",
    "\uff1b": ";",
    "\uff08": "(",
    "\uff09": ")",
    "\u00b7": "-",
    "\u2022": "-",
    "\u00ab": '"',
    "\u00bb": '"',
}

ALLOWED_ASCII = set(chr(c) for c in range(32, 127))


def normalize_english_line(raw: str) -> str:
    text = raw.strip()
    if not text:
        return ""
    lower = text.lower()
    if "http://" in lower or "https://" in lower or "tysoft" in lower or CJK_RE.search(text):
        return ""

    for src, dst in PUNCT_REPLACEMENTS.items():
        text = text.replace(src, dst)

    text = unicodedata.normalize("NFKD", text)
    text = "".join(ch for ch in text if ch in ALLOWED_ASCII)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def _alpha_key(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())


def strip_lrc_intro_lines(lines: list[str], title: str, book_number: int) -> list[str]:
    """批量过滤 LRC 开头的课号(Lesson N)、重复标题、听力指令和导读问题行，使英文正文与中文参考译文首句对齐"""
    if len(lines) <= 2:
        return lines

    idx = 0
    title_key = _alpha_key(title)
    saw_intro = False

    # 1. 过滤开头 Lesson N 行
    if idx < len(lines) and re.match(r"^lesson\s+\d+\b", lines[idx], re.I):
        idx += 1
        saw_intro = True

    # 2. 过滤重复的英文标题行（仅在有 Lesson 导语或后面紧跟听力指令/问句时移除，避免误伤第1册正文第一句恰好与标题同名如 Excuse me!）
    if idx < len(lines) and title_key and _alpha_key(lines[idx]) == title_key:
        next_line = lines[idx + 1] if idx + 1 < len(lines) else ""
        if saw_intro or "listen" in next_line.lower() or next_line.endswith("?"):
            idx += 1
            saw_intro = True

    # 3. 过滤听力指令行（Listen to the tape then answer this question. / First listen...）
    while idx < len(lines) and re.search(
        r"listen to the (?:tape|recording)|first listen and then answer|answer (?:this|the) question",
        lines[idx],
        re.I,
    ):
        idx += 1
        saw_intro = True

    # 4. 过滤紧随其后的 1 句课前导读问句（如 Whose handbag is it? / Why did the writer complain...?）
    if idx < len(lines) and lines[idx].rstrip().endswith("?"):
        if saw_intro or book_number in (2, 3, 4):
            idx += 1

    # 兜底：避免过滤后为空
    remaining = lines[idx:]
    return remaining if remaining else lines


def split_cn_sentences(cn_text: str) -> list[str]:
    """将中文参考译文按句切分，便于前端与英文逐行高亮同步滚动"""
    if not cn_text:
        return []
    out: list[str] = []
    for para in cn_text.splitlines():
        p = para.strip()
        if not p:
            continue
        # 按中文句末标点切分，保留紧跟的右引号
        parts = re.findall(r'[^。！？?!]+[。！？?!]+[”’"\'」』]?|[^。！？?!]+$', p)
        for seg in parts:
            s = seg.strip()
            if s:
                out.append(s)
    return out


def parse_lrc_lines(lrc_path: Path, encoding_hint: str) -> list[str]:
    raw_bytes = lrc_path.read_bytes()
    text = None
    for enc in [encoding_hint, "utf-8-sig", "gb18030", "utf-8", "latin-1"]:
        if not enc:
            continue
        try:
            text = raw_bytes.decode(enc)
            break
        except UnicodeDecodeError:
            continue
    if text is None:
        return []

    lines: list[str] = []
    for raw_line in text.splitlines():
        if META_TAG_RE.match(raw_line):
            continue
        cleaned = TIMESTAMP_RE.sub("", raw_line)
        norm = normalize_english_line(cleaned)
        if norm:
            lines.append(norm)
    return lines


def extract_cn_tail(line: str) -> str:
    """从 'Excuse me! 对不起! 1' 中提取中文标题部分 '对不起!'"""
    m = CJK_RE.search(line)
    if not m:
        return ""
    tail = line[m.start():].strip()
    # 去掉末尾目录页码
    tail = re.sub(r"\s+\d+\s*$", "", tail).strip()
    return tail


def clean_translation_block(block: str) -> str:
    lines = []
    for raw in block.splitlines():
        s = raw.strip()
        if not s:
            continue
        # 过滤纯数字页码或英文练习标题
        if re.fullmatch(r"\d+", s):
            continue
        if re.match(r"^(?:#+\s*)?(?:Summary|Composition|Letter|Key structures|Special difficulties|Multiple choice|Exercises|Written exercises|Unit\s+\d+|Pre-unit|Appendix)", s, re.I):
            break
        if s.startswith("## "):
            break
        # 保留含中文的译文行
        if CJK_RE.search(s):
            lines.append(s)
    return "\n".join(lines).strip()


def parse_cn_book(book_number: int) -> dict[int, dict[str, str]]:
    """解析单本 OCR JSON，返回 {lesson_num: {'cnTitle': ..., 'cnTranslation': ...}}"""
    fn = CN_BOOK_FILES.get(book_number)
    if not fn:
        return {}
    json_path = CN_DIR / fn
    if not json_path.is_file():
        return {}

    data = json.loads(json_path.read_text(encoding="utf-8"))
    pages = data.get("pages", [])
    result: dict[int, dict[str, str]] = {}

    # 1. 从目录页（前 8 页）提取所有课号的中文标题（兜底最全）
    toc_text = "\n".join(p.get("raw_text", "") for p in pages[:8])
    for m in re.finditer(r"Lesson\s+(\d+)\s+([^\n]+?)(?=(?:Lesson\s+\d+)|\n|$)", toc_text):
        num = int(m.group(1))
        cn = extract_cn_tail(m.group(2))
        if cn and num not in result:
            result[num] = {"cnTitle": cn, "cnTranslation": ""}

    # 2. 按整本正文切分每一课，提取更精准的中文标题与「参考译文」
    body_text = "\n".join(p.get("raw_text", "") for p in pages[4:])
    # 匹配正文课文起始标题：## Lesson N ...（兼容少许 OCR 漏掉 ## 的独立行）
    lesson_starts = list(re.finditer(r"(?m)^(?:#+\s*)?Lesson\s+(\d+)\b([^\n]*)$", body_text))

    for i, m in enumerate(lesson_starts):
        num = int(m.group(1))
        header_rest = m.group(2).strip()
        start_pos = m.end()
        end_pos = lesson_starts[i + 1].start() if i + 1 < len(lesson_starts) else len(body_text)
        chunk = body_text[start_pos:end_pos]

        # 跳过太短的目录残片或练习引用行
        if len(chunk) < 80:
            continue

        entry = result.setdefault(num, {"cnTitle": "", "cnTranslation": ""})
        if not entry["cnTitle"]:
            cn = extract_cn_tail(header_rest)
            if cn:
                entry["cnTitle"] = cn

        # 查找「参考译文」段落
        trans_match = re.search(r"(?m)^(?:#+\s*)?参考译文\s*$", chunk)
        if trans_match:
            after = chunk[trans_match.end():]
            cleaned_trans = clean_translation_block(after)
            if cleaned_trans and len(cleaned_trans) > len(entry["cnTranslation"]):
                entry["cnTranslation"] = cleaned_trans

    return result


def main() -> None:
    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    books_out = []
    total_lessons = 0
    total_cn_title = 0
    total_cn_trans = 0

    for book in catalog["books"]:
        bnum = book["bookNumber"]
        cn_map = parse_cn_book(bnum)
        lessons_out = []
        book_trans_cnt = 0

        for item in book["lessons"]:
            lrc_rel = item["lyric"]["relativePath"]
            lrc_path = DATA_DIR / lrc_rel
            enc = item["lyric"].get("encoding", "utf-8-sig")
            lines = parse_lrc_lines(lrc_path, enc)
            clean_title = normalize_english_line(item["title"]) or item["fileTitle"]
            lines = strip_lrc_intro_lines(lines, clean_title, bnum)
            if not lines:
                lines = [clean_title or "Lesson"]

            # 匹配中文标题与参考译文（第 1 册为双课号 [1, 2]，优先取主课文课号）
            cn_title = ""
            cn_trans = ""
            for ln in item.get("lessonNumbers", []):
                info = cn_map.get(ln)
                if info:
                    if not cn_title and info.get("cnTitle"):
                        cn_title = info["cnTitle"]
                    if not cn_trans and info.get("cnTranslation"):
                        cn_trans = info["cnTranslation"]

            if cn_title:
                total_cn_title += 1
            if cn_trans:
                total_cn_trans += 1
                book_trans_cnt += 1

            cn_lines = split_cn_sentences(cn_trans)
            lessons_out.append(
                {
                    "id": item["id"],
                    "bookId": book["id"],
                    "bookNumber": bnum,
                    "index": item["index"],
                    "lessonNumber": item["lessonNumber"],
                    "title": clean_title,
                    "cnTitle": cn_title,
                    "cnLines": cn_lines,
                    "description": item["description"],
                    "lines": lines,
                }
            )
            total_lessons += 1

        print(f"Book {bnum}: {len(lessons_out)} lessons, cnTranslation={book_trans_cnt}/{len(lessons_out)}")
        books_out.append(
            {
                "id": book["id"],
                "bookNumber": bnum,
                "title": book["title"],
                "englishTitle": book["englishTitle"],
                "subtitle": book["subtitle"],
                "lessonCount": len(lessons_out),
                "lessons": lessons_out,
            }
        )

    payload_json = json.dumps(books_out, ensure_ascii=False, separators=(",", ":"))
    js_content = f"""/**
 * C++ Typing Tutor - 新概念英语（NCE 第 1～4 册共 {total_lessons} 课 · 中英双语版）离线数据包
 * 由 scripts/build_nce_bundle.py 自动从 data/catalog.json、276 篇 LRC 与 data/cn-english/*.json 生成
 */
(function (root, factory) {{
  const api = factory();
  if (typeof module === 'object' && module.exports) {{
    module.exports = api;
  }}
  root.CppTyping = root.CppTyping || {{}};
  root.CppTyping.NceData = api;
}})(typeof window !== 'undefined' ? window : globalThis, function () {{
  'use strict';

  const BOOKS = {payload_json};

  const BOOK_MAP = Object.create(null);
  const LESSON_MAP = Object.create(null);
  const ALL_LESSONS = [];

  BOOKS.forEach((book) => {{
    BOOK_MAP[book.id] = book;
    book.lessons.forEach((lesson) => {{
      LESSON_MAP[lesson.id] = lesson;
      ALL_LESSONS.push(lesson);
    }});
  }});

  function getBookById(bookId) {{
    return BOOK_MAP[bookId] || null;
  }}

  function getLessonsByBook(bookId) {{
    const b = BOOK_MAP[bookId];
    return b ? b.lessons : [];
  }}

  function getLessonById(lessonId) {{
    return LESSON_MAP[lessonId] || null;
  }}

  function getNextLesson(lessonId) {{
    const cur = LESSON_MAP[lessonId];
    if (!cur) return null;
    const list = getLessonsByBook(cur.bookId);
    const idx = list.findIndex((l) => l.id === cur.id);
    if (idx >= 0 && idx < list.length - 1) {{
      return list[idx + 1];
    }}
    return null;
  }}

  function searchLessons(query, bookId) {{
    const q = String(query || '').trim().toLowerCase();
    const pool = bookId ? getLessonsByBook(bookId) : ALL_LESSONS;
    if (!q) return pool;
    return pool.filter((l) => {{
      return (
        l.lessonNumber.toLowerCase().includes(q) ||
        l.title.toLowerCase().includes(q) ||
        (l.cnTitle || '').toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q)
      );
    }});
  }}

  /**
   * 将新概念英语课文转换为与 TypingSession 兼容的标准练习对象（含中英对照译文）
   * @param {{object}} nceLesson
   * @param {{boolean}} [shortMode] - 长课文热身模式（仅取前 6 句）
   */
  function toTypingLesson(nceLesson, shortMode) {{
    const lines = shortMode && nceLesson.lines.length > 6
      ? nceLesson.lines.slice(0, 6)
      : nceLesson.lines;
    const text = lines.join('\\n');
    const book = BOOK_MAP[nceLesson.bookId];
    const titleWithCn = nceLesson.cnTitle
      ? `Lesson ${{nceLesson.lessonNumber}}: ${{nceLesson.title}}（${{nceLesson.cnTitle}}）`
      : `Lesson ${{nceLesson.lessonNumber}}: ${{nceLesson.title}}`;
    const cnLines = Array.isArray(nceLesson.cnLines) ? nceLesson.cnLines : [];
    const totalEn = Math.max(1, nceLesson.lines.length);
    const activeCnLines = shortMode && nceLesson.lines.length > 6 && cnLines.length > 0
      ? cnLines.slice(0, Math.max(1, Math.min(cnLines.length, Math.round((6 / totalEn) * cnLines.length))))
      : cnLines;
    return {{
      id: nceLesson.id,
      track: 'nce',
      mode: nceLesson.bookId,
      bookId: nceLesson.bookId,
      stage: `${{book ? book.title : '新概念英语'}} · 第 ${{nceLesson.lessonNumber}} 课`,
      title: titleWithCn,
      cnTitle: nceLesson.cnTitle || '',
      cnTranslation: activeCnLines.join('\\n'),
      cnLines: activeCnLines,
      enLines: lines,
      subtitle: shortMode && nceLesson.lines.length > 6
        ? `热身精简版（前 6 句 / 共 ${{nceLesson.lines.length}} 句）· 行尾按 Enter 换行`
        : `完整课文（共 ${{nceLesson.lines.length}} 句）· 行尾按 Enter 换行`,
      summary: `${{nceLesson.description}}${{nceLesson.cnTitle ? '（' + nceLesson.cnTitle + '）' : ''}} —— 边敲英文原句边对照上方中文参考译文！`,
      text,
      isNceLesson: true,
      totalLineCount: nceLesson.lines.length,
      isShortMode: Boolean(shortMode && nceLesson.lines.length > 6),
      rawNceLesson: nceLesson
    }};
  }}

  return {{
    BOOKS,
    ALL_LESSONS,
    getBookById,
    getLessonsByBook,
    getLessonById,
    getNextLesson,
    searchLessons,
    toTypingLesson
  }};
}});
"""
    OUT_JS_PATH.write_text(js_content, encoding="utf-8")
    print(
        f"Generated {OUT_JS_PATH} ({len(books_out)} books, {total_lessons} lessons, "
        f"cnTitle={total_cn_title}/{total_lessons}, cnTranslation={total_cn_trans}/{total_lessons}, "
        f"{OUT_JS_PATH.stat().st_size} bytes)"
    )


if __name__ == "__main__":
    main()
