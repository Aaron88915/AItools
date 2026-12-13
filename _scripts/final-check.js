/* 全站最终检查：tools/ + cat/ + blog/ + 主文件，扫乱码 + 统计 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const MOJI = /[鍐鐨鏂宸娴浜璇鎺鍙绔绗閫鍒鏄濈]{2,}/g;

function scan(dir) {
  if (!fs.existsSync(dir)) return null;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));
  let bad = 0, cjk = 0, ads = 0, ga = 0, minC = Infinity, maxC = 0;
  const badList = [];
  for (const f of files) {
    const c = fs.readFileSync(path.join(dir, f), 'utf8');
    const b = (c.match(/\uFFFD/g) || []).length;
    const m = (c.match(MOJI) || []).length;
    const n = (c.match(/[\u4e00-\u9fff]/g) || []).length;
    cjk += n;
    if (n < minC) minC = n;
    if (n > maxC) maxC = n;
    if (c.includes('adsbygoogle.js?client=ca-pub-6473783239192829')) ads++;
    if (c.includes('G-SKES4GTDCS')) ga++;
    if (b || m) { bad++; if (badList.length < 5) badList.push(`${f}: FFFD=${b} moji=${m}`); }
  }
  return { count: files.length, bad, cjk, ads, ga, minC, maxC, badList };
}

let total = 0, totalPages = 0, allBad = 0;
for (const d of ['tools', 'cat', 'blog']) {
  const r = scan(path.join(ROOT, d));
  if (!r) continue;
  total += r.cjk; totalPages += r.count; allBad += r.bad;
  console.log(`=== ${d}/ ===`);
  console.log(`  页数 ${r.count} | 乱码页 ${r.bad} | 中文字数 ${r.cjk} (min ${r.minC} / max ${r.maxC}) | AdSense ${r.ads} | GA ${r.ga}`);
  if (r.badList.length) r.badList.forEach(x => console.log('  ! ' + x));
}

let mcjk = 0, mads = 0, mga = 0, mbad = 0;
for (const f of ['index.html', 'about.html', 'privacy.html']) {
  const c = fs.readFileSync(path.join(ROOT, f), 'utf8');
  mcjk += (c.match(/[\u4e00-\u9fff]/g) || []).length;
  mbad += (c.match(/\uFFFD/g) || []).length + (c.match(MOJI) || []).length;
  if (c.includes('adsbygoogle.js?client=ca-pub-6473783239192829')) mads++;
  if (c.includes('G-SKES4GTDCS')) mga++;
}
total += mcjk; totalPages += 3; allBad += mbad;
console.log('=== 主页面 ===');
console.log(`  3 页 | 乱码 ${mbad} | 中文字数 ${mcjk} | AdSense ${mads}/3 | GA ${mga}/3`);

// sitemap
const sm = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
console.log('=== sitemap ===');
console.log(`  ${locs.length} URL | 重复 ${locs.length - new Set(locs).size} | 带参数 ${locs.filter(u => u.includes('?')).length} | 含首页 ${locs.includes('https://aitools-nav.xyz/')}`);

// robots
const rb = fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8');
console.log('=== robots.txt ===');
console.log('  ' + rb.split('\n').filter(l => l.trim()).join(' | '));

console.log(`\n站点中文总量: ${total.toLocaleString()} 字 / ${totalPages} 页 | 乱码页合计 ${allBad}`);
