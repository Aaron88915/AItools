/* blog 自检：JSON-LD 合法性 + 内部链接存在性 + 乱码 + 字数 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const BLOG = path.join(ROOT, 'blog');

const files = fs.readdirSync(BLOG).filter(f => f.endsWith('.html'));
let fail = 0;

for (const f of files) {
  const p = path.join(BLOG, f);
  const c = fs.readFileSync(p, 'utf8');
  const rel = path.relative(ROOT, p).split(path.sep).join('/');

  // 1) JSON-LD
  const ld = [...c.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  let ldErr = 0;
  for (const m of ld) {
    try { JSON.parse(m[1]); } catch (e) { ldErr++; console.log(`  [JSON-LD ERR] ${f}: ${e.message}`); }
  }

  // 2) 内部链接
  const links = [...c.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]);
  const missing = [];
  for (const l of links) {
    if (/^(https?:|mailto:|data:|#|\/\/)/.test(l)) continue;
    const target = path.resolve(path.dirname(p), l.split('#')[0].split('?')[0]);
    if (!fs.existsSync(target)) missing.push(l);
  }

  // 3) 乱码 / 字数
  const cjk = (c.match(/[\u4e00-\u9fff]/g) || []).length;
  const bad = (c.match(/\uFFFD/g) || []).length;
  const gbk = (c.match(/[鍐鐨鏂宸娴浜璇鎺鍙绔绗閫鍒鏄濈]{2,}/g) || []).length;
  const ads = c.includes('adsbygoogle.js?client=ca-pub-6473783239192829') && c.includes('class="ad-slot"') && c.includes('enable_page_level_ads');
  const ga = c.includes('G-SKES4GTDCS');

  const ok = ldErr === 0 && missing.length === 0 && bad === 0 && gbk === 0;
  if (!ok) fail++;
  console.log(
    `${ok ? 'PASS' : 'FAIL'} ${f}\n` +
    `      CJK=${cjk} U+FFFD=${bad} GBKmoji=${gbk} ld=${ld.length}(err ${ldErr}) ads=${ads} ga=${ga}` +
    (missing.length ? `\n      MISSING LINKS: ${[...new Set(missing)].join(', ')}` : '')
  );
}
console.log(`\n${files.length} files, ${fail} failing`);
