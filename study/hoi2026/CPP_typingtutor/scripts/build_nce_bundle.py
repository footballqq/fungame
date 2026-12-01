"""从 data/catalog.json 与 276 篇 LRC 歌词构建纯前端离线数据包 src/js/nce-data.js"""
from pathlib import Path
import json
import re
import unicodedata

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = PROJECT_ROOT / "data"
CATALOG_PATH = DATA_DIR / "catalog.json"
OUT_JS_PATH = PROJECT_ROOT / "src" / "js" / "nce-data.js"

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

# 美式 ANSI QWERTY 可直接敲击的 ASCII 可打印字符集
ALLOWED_ASCII = set(chr(c) for c in range(32, 127))


def normalize_english_line(raw: str) -> str:
    text = raw.strip()
    if not text:
        return ""
    # 过滤常见广告水印行或含中文的行
    lower = text.lower()
    if "http://" in lower or "https://" in lower or "tysoft" in lower or CJK_RE.search(text):
        return ""

    for src, dst in PUNCT_REPLACEMENTS.items():
        text = text.replace(src, dst)

    # 去除重音符号（如 café -> cafe, naïve -> naive）
    text = unicodedata.normalize("NFKD", text)
    text = "".join(ch for ch in text if ch in ALLOWED_ASCII)
    text = re.sub(r"\s+", " ", text).strip()
    return text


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


def main() -> None:
    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    books_out = []
    total_lessons = 0

    for book in catalog["books"]:
        lessons_out = []
        for item in book["lessons"]:
            lrc_rel = item["lyric"]["relativePath"]
            lrc_path = DATA_DIR / lrc_rel
            enc = item["lyric"].get("encoding", "utf-8-sig")
            lines = parse_lrc_lines(lrc_path, enc)
            if not lines:
                lines = [normalize_english_line(item["title"]) or "Lesson"]

            lessons_out.append(
                {
                    "id": item["id"],
                    "bookId": book["id"],
                    "bookNumber": book["bookNumber"],
                    "index": item["index"],
                    "lessonNumber": item["lessonNumber"],
                    "title": normalize_english_line(item["title"]) or item["fileTitle"],
                    "description": item["description"],
                    "lines": lines,
                }
            )
            total_lessons += 1

        books_out.append(
            {
                "id": book["id"],
                "bookNumber": book["bookNumber"],
                "title": book["title"],
                "englishTitle": book["englishTitle"],
                "subtitle": book["subtitle"],
                "lessonCount": len(lessons_out),
                "lessons": lessons_out,
            }
        )

    payload_json = json.dumps(books_out, ensure_ascii=False, separators=(",", ":"))
    js_content = f"""/**
 * C++ Typing Tutor - 新概念英语（NCE 第 1～4 册共 {total_lessons} 课）离线数据包
 * 由 scripts/build_nce_bundle.py 自动从 data/catalog.json 与 276 篇 LRC 生成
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
        l.description.toLowerCase().includes(q)
      );
    }});
  }}

  /**
   * 将新概念英语课文转换为与 TypingSession 兼容的标准练习对象
   * @param {{object}} nceLesson
   * @param {{boolean}} [shortMode] - 长课文热身模式（仅取前 6 句）
   */
  function toTypingLesson(nceLesson, shortMode) {{
    const lines = shortMode && nceLesson.lines.length > 6
      ? nceLesson.lines.slice(0, 6)
      : nceLesson.lines;
    const text = lines.join('\\n');
    const book = BOOK_MAP[nceLesson.bookId];
    return {{
      id: nceLesson.id,
      track: 'nce',
      mode: nceLesson.bookId,
      bookId: nceLesson.bookId,
      stage: `${{book ? book.title : '新概念英语'}} · 第 ${{nceLesson.lessonNumber}} 课`,
      title: `Lesson ${{nceLesson.lessonNumber}}: ${{nceLesson.title}}`,
      subtitle: shortMode && nceLesson.lines.length > 6
        ? `热身精简版（前 6 句 / 共 ${{nceLesson.lines.length}} 句）· 行尾按 Enter 换行`
        : `完整课文（共 ${{nceLesson.lines.length}} 句）· 行尾按 Enter 换行`,
      summary: `${{nceLesson.description}} —— 保持英文 ABC 输入法与十指盲打姿势，边敲边熟读英文原句！`,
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
    print(f"Generated {OUT_JS_PATH} ({len(books_out)} books, {total_lessons} lessons, {OUT_JS_PATH.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
