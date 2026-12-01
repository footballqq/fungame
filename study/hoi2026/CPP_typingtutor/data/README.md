# 新概念英语（New Concept English）资源索引说明

本目录包含新概念英语第 1～4 册的 MP3 音频及配套 LRC 同步歌词（字幕）文件，并通过 `catalog.json` 提供结构化的课程目录索引，方便各类音频学习程序直接加载使用。

---

## 一、资源概览

| 册数 | 书名 | 子目录名 | 课数 | 总时长 |
| :--- | :--- | :--- | ---: | ---: |
| 第 1 册 | 新概念英语第1册（First Things First） | `新概念英语第1册MP3(英音+LRC）` | 72 课（第 001-144 课双课合并） | 5982.88 秒（约 1 小时 40 分） |
| 第 2 册 | 新概念英语第2册（Practice and Progress） | `新概念英语第2册MP3(英音+歌词LRC）` | 96 课（第 01-96 课） | 9887.42 秒（约 2 小时 45 分） |
| 第 3 册 | 新概念英语第3册（Developing Skills） | `新概念英语第3册MP3(英音+歌词LRC）` | 60 课（第 01-60 课） | 11001.72 秒（约 3 小时 03 分） |
| 第 4 册 | 新概念英语第4册（Fluency in English） | `新概念英语第4册MP3(英音+歌词LRC）` | 48 课（第 01-48 课） | 9247.93 秒（约 2 小时 34 分） |
| **合计** | **共 4 册** | — | **276 课** | **36119.95 秒（约 10 小时 02 分）** |

- 音频总大小：约 **551.49 MB**（`578276150` 字节），共 276 个 `.MP3` 文件。
- 字幕总数量：共 276 个 `.lrc` 文件，与音频文件一一对应，无缺失。

---

## 二、`catalog.json` 结构说明

`catalog.json` 采用 **UTF-8（无 BOM）** 编码，所有路径字段均采用 **正斜杠 `/`** 分隔，且为**相对于 `catalog.json` 所在目录的相对路径**。

### 1. 顶层结构

```json
{
  "schemaVersion": "1.0.0",
  "name": "新概念英语 (New Concept English)",
  "description": "新概念英语第1-4册音频（MP3）与同步歌词/字幕（LRC）资源索引，所有相对路径均以本 JSON 文件所在目录为基准。",
  "generatedAt": "2026-11-30T15:58:34+08:00",
  "basePath": ".",
  "summary": {
    "bookCount": 4,
    "lessonCount": 276,
    "totalAudioSizeBytes": 578276150,
    "totalDurationSeconds": 36119.95
  },
  "books": [ ... ]
}
```

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `schemaVersion` | `string` | 数据结构版本号（当前为 `"1.0.0"`） |
| `name` | `string` | 资源包名称 |
| `description` | `string` | 资源包整体描述 |
| `generatedAt` | `string` | 索引生成时间（ISO 8601 格式） |
| `basePath` | `string` | 相对路径基准目录（固定为 `"."`，即 `catalog.json` 所在目录） |
| `summary` | `object` | 全局汇总统计（总册数、总课数、总音频字节数、总时长秒数） |
| `books` | `array` | 按第 1～4 册顺序排列的教材数组 |

---

### 2. 册对象（`books[]`）

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | `string` | 唯一标识，如 `"nce1"`、`"nce2"`、`"nce3"`、`"nce4"` |
| `bookNumber` | `number` | 册号（`1` ～ `4`） |
| `title` | `string` | 中文书名，如 `"新概念英语第1册"` |
| `englishTitle` | `string` | 英文书名，如 `"New Concept English Book 1"` |
| `subtitle` | `string` | 副标题，如 `"First Things First（英语初阶）"` |
| `directory` | `string` | 该册对应的子目录相对路径 |
| `lessonCount` | `number` | 该册包含的课程数量 |
| `totalAudioSizeBytes` | `number` | 该册所有音频文件总字节数 |
| `totalDurationSeconds` | `number` | 该册音频总时长（秒） |
| `lessons` | `array` | 按课号升序排列的课程数组 |

---

### 3. 课程对象（`books[].lessons[]`）

```json
{
  "id": "nce1-001-002",
  "bookNumber": 1,
  "index": 1,
  "lessonNumber": "001-002",
  "lessonNumbers": [1, 2],
  "title": "Excuse Me!",
  "fileTitle": "Excuse Me",
  "description": "新概念英语第1册 第001-002课：Excuse Me!",
  "audio": {
    "fileName": "001-002－Excuse Me.MP3",
    "relativePath": "新概念英语第1册MP3(英音+LRC）/001-002－Excuse Me.MP3",
    "format": "mp3",
    "sizeBytes": 661438,
    "durationSeconds": 41.07
  },
  "lyric": {
    "fileName": "001-002－Excuse Me.lrc",
    "relativePath": "新概念英语第1册MP3(英音+LRC）/001-002－Excuse Me.lrc",
    "format": "lrc",
    "encoding": "utf-8-sig",
    "sizeBytes": 474,
    "lineCount": 12
  }
}
```

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `id` | `string` | 课程全局唯一 ID（格式 `nce{册号}-{课号}`，适合做数据库主键或学习进度存储键） |
| `bookNumber` | `number` | 所属册号（`1` ～ `4`） |
| `index` | `number` | 册内从 `1` 开始的连续序号 |
| `lessonNumber` | `string` | 原始课号字符串（第 1 册如 `"001-002"`，第 2～4 册如 `"01"`） |
| `lessonNumbers` | `number[]` | 对应的数字课号列表（第 1 册如 `[1, 2]`，第 2～4 册如 `[1]`），便于按课号检索 |
| `title` | `string` | 课程标题（优先取自 LRC 文件内的 `[ti:...]` 标签，保留完整英文标点） |
| `fileTitle` | `string` | 从原始文件名中提取的标题（不含非法文件名标点） |
| `description` | `string` | 可直接用于 UI 展示的中文课程描述 |
| `audio` | `object` | 音频文件信息（见下表） |
| `lyric` | `object` | 歌词/字幕文件信息（见下表） |

#### `audio` 字段说明

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `fileName` | `string` | 音频文件名 |
| `relativePath` | `string` | 相对于 `catalog.json` 所在目录的音频路径 |
| `format` | `string` | 音频格式（`"mp3"`） |
| `sizeBytes` | `number` | 文件大小（字节） |
| `durationSeconds` | `number` | 音频时长（秒，保留两位小数） |

#### `lyric` 字段说明

| 字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `fileName` | `string` | 歌词文件名 |
| `relativePath` | `string` | 相对于 `catalog.json` 所在目录的歌词路径 |
| `format` | `string` | 歌词格式（`"lrc"`） |
| `encoding` | `string` | 检测到的文件文本编码（`"utf-8-sig"` 或 `"gb18030"`） |
| `sizeBytes` | `number` | 文件大小（字节） |
| `lineCount` | `number` | 带时间戳的有效字幕行数 |

---

## 三、使用示例

### 1. Python 示例

```python
import json
from pathlib import Path

# 1. 指定 catalog.json 所在目录
base_dir = Path(r"E:\users\kpan\BaiduSyncdisk\program\aigc\AudioStudy\resource\NewConceptEnglish")
catalog = json.loads((base_dir / "catalog.json").read_text(encoding="utf-8"))

print(f"共 {catalog['summary']['bookCount']} 册，{catalog['summary']['lessonCount']} 课")

# 2. 获取第 2 册第 1 课的音频与歌词
book2 = catalog["books"][1]
lesson1 = book2["lessons"][0]

audio_path = base_dir / lesson1["audio"]["relativePath"]
lyric_path = base_dir / lesson1["lyric"]["relativePath"]

print("课程描述:", lesson1["description"])
print("音频路径:", audio_path, "存在:", audio_path.exists())
print("音频时长:", lesson1["audio"]["durationSeconds"], "秒")

# 3. 按 lyric.encoding 字段正确解码歌词内容
lyric_text = lyric_path.read_text(encoding=lesson1["lyric"]["encoding"])
print("歌词前 5 行:")
for line in lyric_text.splitlines()[:5]:
    print(" ", line)
```

### 2. JavaScript / Node.js 示例

```js
import fs from "node:fs";
import path from "node:path";

const baseDir = "E:/users/kpan/BaiduSyncdisk/program/aigc/AudioStudy/resource/NewConceptEnglish";
const catalog = JSON.parse(fs.readFileSync(path.join(baseDir, "catalog.json"), "utf-8"));

// 按课程 ID 查找指定课程
function findLessonById(id) {
  for (const book of catalog.books) {
    const found = book.lessons.find((lesson) => lesson.id === id);
    if (found) return found;
  }
  return null;
}

const lesson = findLessonById("nce1-001-002");
if (lesson) {
  const audioFullPath = path.join(baseDir, lesson.audio.relativePath);
  const lyricFullPath = path.join(baseDir, lesson.lyric.relativePath);
  console.log(lesson.description);
  console.log("Audio:", audioFullPath);
  console.log("Lyric:", lyricFullPath, "Encoding:", lesson.lyric.encoding);
}
```

### 3. Web 前端静态服务示例

如果将 `NewConceptEnglish` 目录通过静态文件服务器暴露在 `/resource/NewConceptEnglish/` 下：

```js
const baseUrl = "/resource/NewConceptEnglish";
const catalog = await fetch(`${baseUrl}/catalog.json`).then((r) => r.json());
const lesson = catalog.books[0].lessons[0];

// 建议对路径各段做 encodeURIComponent，避免中文、空格或全角符号导致请求失败
const toUrl = (relPath) =>
  `${baseUrl}/${relPath.split("/").map(encodeURIComponent).join("/")}`;

const audioUrl = toUrl(lesson.audio.relativePath);
const lyricUrl = toUrl(lesson.lyric.relativePath);

// 读取 LRC 并按编码解码（浏览器原生 TextDecoder 支持 utf-8 和 gb18030）
const buf = await fetch(lyricUrl).then((r) => r.arrayBuffer());
const decoder = new TextDecoder(
  lesson.lyric.encoding === "gb18030" ? "gb18030" : "utf-8"
);
const lrcContent = decoder.decode(buf);
```

---

## 四、使用注意事项

1. **LRC 文件编码差异**：
   - 276 个 LRC 文件中，有 **275 个**为 `utf-8-sig`（带 BOM 的 UTF-8），**1 个**（第 2 册第 1 课 `01－A Private Conversation.lrc`）为 `gb18030`。
   - 程序读取 LRC 时，建议直接参考 `lesson.lyric.encoding` 字段，或依次尝试 `utf-8-sig` / `gb18030` 解码，避免出现乱码或解码异常。
2. **第 1 册双课合并**：
   - 第 1 册按官方教材习惯将单数课（课文）与双数课（练习）合并为 1 个音频，因此共 72 条记录（`001-002` ～ `143-144`）。
   - 如需按单课号查询（例如查第 2 课），可遍历判断 `lesson.lessonNumbers.includes(2)`。
3. **路径中的特殊字符**：
   - 子目录名及文件名中包含中文、半角/全角括号（如 `(` 和 `）`）及全角连字符（`－`）。
   - 本地文件访问请直接使用 `relativePath` 拼接；在 HTTP / Web 环境中访问时，请对路径分段进行 URL 编码（`encodeURIComponent`）。
4. **目录迁移**：
   - 由于 `catalog.json` 全部采用相对路径，只要保持 `catalog.json` 与 4 个子目录的相对位置不变，整个 `NewConceptEnglish` 文件夹可以任意移动、拷贝或同步到其他设备而无需修改索引文件。
