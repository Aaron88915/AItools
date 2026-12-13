/* 深度审计：i18n 键跨页冲突 + 文章内部一致性 + 常见 HTML 反模式
 * 重点：同一个 data-i18n key 在不同文件里对应不同静态文案 => 切换语言时会串台
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const HTML = ['index.html', 'about.html', 'privacy.html'];
let problems = 0;
const P = m => { console.log('  [BUG] ' + m); problems++; };

/* ---------- 1. i18n 键 → (文件, 静态文案) 映射 ---------- */
console.log('=== 1. data-i18n 键跨文件冲突 ===');
const usage = new Map(); // key -> [{file, text}]
for (const f of HTML) {
  const c = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const re = /data-i18n="([A-Za-z0-9_]+)"[^>]*>([^<]*)</g;
  let m;
  while ((m = re.exec(c))) {
    const key = m[1], text = m[2].trim();
    if (!usage.has(key)) usage.set(key, []);
    usage.get(key).push({ file: f, text });
  }
}
for (const [key, list] of usage) {
  const texts = new Set(list.map(x => x.text));
  if (texts.size > 1) {
    P(`键 "${key}" 在不同页面静态文案不一致，切换语言后必然串台:`);
    list.forEach(x => console.log(`        ${x.file}: ${JSON.stringify(x.text)}`));
  }
}

/* ---------- 2. 键在 i18n.js 里的定义数 ---------- */
console.log('=== 2. i18n.js 键定义 ===');
const i18n = fs.readFileSync(path.join(ROOT, 'i18n.js'), 'utf8');
for (const [key] of usage) {
  const n = (i18n.match(new RegExp('\\b' + key + ':', 'g')) || []).length;
  if (n !== 2) P(`键 "${key}" 在 i18n.js 中定义了 ${n} 次（应为 2：zh + en）`);
}
for (const key of [...usage.keys()]) {
  if (!new RegExp('\\b' + key + ':').test(i18n)) P(`键 "${key}" 被页面使用但 i18n.js 未定义`);
}

/* ---------- 3. 文章内部一致性 ---------- */
console.log('=== 3. 文章内部一致性 ===');
const BLOG = path.join(ROOT, 'blog');
for (const f of fs.readdirSync(BLOG).filter(x => x.endsWith('.html'))) {
  const c = fs.readFileSync(path.join(BLOG, f), 'utf8');

  // 3a. 目录锚点 → 目标 id
  const ids = new Set([...c.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
  const anchors = [...c.matchAll(/href="#([^"]+)"/g)].map(m => m[1]);
  for (const a of anchors) if (!ids.has(a)) P(`${f}: 目录锚点 #${a} 没有对应 id`);

  // 3b. 重复 id
  const idList = [...c.matchAll(/id="([^"]+)"/g)].map(m => m[1]);
  const dup = idList.filter((x, i) => idList.indexOf(x) !== i);
  if (dup.length) P(`${f}: 重复 id = ${[...new Set(dup)].join(',')}`);

  // 3c. JSON-LD FAQ 问题 vs 可见 FAQ 标题
  const ldBlocks = [...c.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const m of ldBlocks) {
    let obj;
    try { obj = JSON.parse(m[1]); } catch (e) { P(`${f}: JSON-LD 解析失败 ${e.message}`); continue; }
    if (obj['@type'] === 'FAQPage') {
      const qs = (obj.mainEntity || []).map(q => (q.name || '').trim());
      const visible = [...c.matchAll(/<div class="faq">[\s\S]*?<\/div>/g)];
      const faqBlock = visible.length ? visible[0][0] : '';
      const hs = [...faqBlock.matchAll(/<h3>([^<]*)<\/h3>/g)].map(m => m[1].trim());
      qs.forEach(q => { if (hs.length && !hs.includes(q)) P(`${f}: JSON-LD FAQ 问题在页面 FAQ 区块里找不到 -> ${JSON.stringify(q)}`); });
      hs.forEach(h => { if (!qs.includes(h)) P(`${f}: 页面 FAQ 标题未进 JSON-LD -> ${JSON.stringify(h)}`); });
    }
  }

  // 3d. 常见反模式
  const noHref = [...c.matchAll(/<a(?![^>]*\bhref=)[^>]*>([^<]*)<\/a>/g)].map(m => m[1].trim());
  if (noHref.length) P(`${f}: <a> 没有 href = ${JSON.stringify(noHref.slice(0, 5))}`);
  if (/href="None/.test(c)) P(`${f}: 存在 href="None"`);
  if (/href="undefined/.test(c)) P(`${f}: 存在 href="undefined"`);
  if (/<title[^>]*>\s*<\/title>/.test(c)) P(`${f}: title 为空`);
  const md = c.match(/<meta name="description" content="([^"]*)"/);
  if (!md) P(`${f}: 缺少 meta description`);
  else if (md[1].length < 40) P(`${f}: meta description 过短 (${md[1].length} 字)`);
  if (!c.includes('rel="canonical"')) P(`${f}: 缺少 canonical`);
}

/* ---------- 4. 全站 meta description 重复 ---------- */
console.log('=== 4. meta description 重复 ===');
const descMap = new Map();
function scan(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules' || e.name === '_backup_2026-07-25') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) scan(p);
    else if (e.name.endsWith('.html')) {
      const c = fs.readFileSync(p, 'utf8');
      const md = c.match(/<meta name="description" content="([^"]*)"/);
      if (!md) continue;
      const k = md[1].trim();
      if (!descMap.has(k)) descMap.set(k, []);
      descMap.get(k).push(path.relative(ROOT, p).split(path.sep).join('/'));
    }
  }
}
scan(ROOT);
for (const [d, files] of descMap) {
  if (files.length > 1) P(`description 重复 ${files.length} 次: ${files.slice(0, 4).join(', ')} -> ${JSON.stringify(d.slice(0, 60))}`);
}

/* ---------- 5. canonical 与实际路径一致性 ---------- */
console.log('=== 5. canonical 一致性 ===');
for (const f of [...HTML, ...fs.readdirSync(BLOG).filter(x => x.endsWith('.html')).map(x => 'blog/' + x),
                 ...fs.readdirSync(path.join(ROOT, 'cat')).filter(x => x.endsWith('.html')).map(x => 'cat/' + x)]) {
  const c = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const can = c.match(/<link rel="canonical" href="([^"]+)"/);
  if (!can) continue;
  const want = 'https://aitools-nav.xyz/' + f.replace(/\\/g, '/');
  if (can[1] !== want) P(`${f}: canonical = ${can[1]}，应为 ${want}`);
}

console.log('\n' + (problems ? `发现 ${problems} 个问题` : '未发现问题'));
