// 数据加载层：catalog / problems / methods 的 fetch 与缓存
const _cache = {};

export async function loadCatalog() {
  if (_cache.catalog) return _cache.catalog;
  const res = await fetch('data/catalog.json');
  if (!res.ok) throw new Error('catalog.json 加载失败');
  _cache.catalog = await res.json();
  return _cache.catalog;
}

export async function loadLecture(slug) {
  if (_cache['p:' + slug]) return _cache['p:' + slug];
  const res = await fetch(`data/problems/${slug}.json`);
  if (!res.ok) throw new Error(`${slug}.json 加载失败`);
  _cache['p:' + slug] = await res.json();
  return _cache['p:' + slug];
}

export async function loadMethods(slug) {
  if (_cache['m:' + slug]) return _cache['m:' + slug];
  const res = await fetch(`data/methods/${slug}.methods.json`);
  if (!res.ok) return null; // 方法论数据可能尚未生成
  _cache['m:' + slug] = await res.json();
  return _cache['m:' + slug];
}

// 并发预取全部题库（383 题体量小，一次性缓存体验更顺滑）
export async function warmAll() {
  const catalog = await loadCatalog();
  await Promise.all(catalog.lectures.map(l => loadLectureFull(l.slug)));
  return catalog;
}

/** 加载题库 + 方法论，并把 judge / method_map 合并进每题（练习页统一入口） */
export async function loadLectureFull(slug) {
  const [lec, methods] = await Promise.all([loadLecture(slug), loadMethods(slug)]);
  if (methods) {
    for (const p of lec.problems) {
      if (methods.judge && methods.judge[p.id]) p.judge = methods.judge[p.id];
      p.methods = (methods.problem_method_map && methods.problem_method_map[p.id]) || [];
    }
  }
  return { lec, methods };
}

export async function allProblems() {
  const catalog = await loadCatalog();
  const lists = await Promise.all(catalog.lectures.map(l => loadLectureFull(l.slug)));
  return lists.flatMap(x => x.lec.problems);
}
