/* 全站最终检查：tools/ 532 页 + 主文件 + blog，扫乱码 + 统计 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const MOJI = /[鍐鐨鏂宸娴浜璇鎺鍙绔绗閫鍒鏄濈]{2,}/g;

function scan(dir, files) {
  let bad = 0, cjk = 0, ads = 0, ga = 0, minCjk = Infinity, maxCjk = 0;
  const badList = [];
  for (const f of files) {
    const c = fs.readFileSync(path.join(dir, f), 'utf8');
    const b = (c.match(/\uFFFD/g) || []).length;
    const m = (c.match(MOJI) || []).length;
    const n = (c.match(/[\u4e00-\u9fff]/g) || []).length;
    cjk += n;
    if (n < minCjk) minCjk = n;
    if (n > maxCjk) maxCjk = n;
    if (c.includes('adsbygoogle.js?client=ca-pub-6473783239192829')) ads++;
    if (c.includes('G-SKES4GTDCS')) ga++;
    if (b || m) { bad++; if (badList.length < 5) badList.push(`${f}: FFFD=${b} moji=${m}`); }
  }
  return { count: files.length, bad, cjk, ads, ga, minCjk, maxCjk, badList };
}

const tools = scan(path.join(ROOT, 'tools'), fs.readdirSync(path.join(ROOT, 'tools')).filter(f => f.endsWith('.html')));
console.log('=== tools/ ===');
console.log(`  页数 ${tools.count} | 乱码页 ${tools.bad} | 中文字数 ${tools.cjk} (min ${tools.minCjk} / max ${tools.maxCjk}) | AdSense ${tools.ads} | GA ${tools.ga}`);
if (tools.badList.length) tools.badList.forEach(x => console.log('  ! ' + x));

const blog = scan(path.join(ROOT, 'blog'), fs.readdirSync(path.join(ROOT, 'blog')).filter(f => f.endsWith('.html')));
console.log('=== blog/ ===');
console.log(`  页数 ${blog.count} | 乱码页 ${blog.bad} | 中文字数 ${blog.cjk} | AdSense ${blog.ads} | GA ${blog.ga}`);

// 主文件
let mcjk = 0, mads = 0, mga = 0, mbad = 0;
for (const f of ['index.html', 'about.html', 'privacy.html']) {
  const c = fs.readFileSync(path.join(ROOT, f), 'utf8');
  mcjk += (c.match(/[\u4e00-\u9fff]/g) || []).length;
  mbad += (c.match(/\uFFFD/g) || []).length + (c.match(MOJI) || []).length;
  if (c.includes('adsbygoogle.js?client=ca-pub-6473783239192829')) mads++;
  if (c.includes('G-SKES4GTDCS')) mga++;
}
console.log('=== 主页面 ===');
console.log(`  3 页 | 乱码 ${mbad} | 中文字数 ${mcjk} | AdSense ${mads}/3 | GA ${mga}/3`);

// 总计
const total = tools.cjk + blog.cjk + mcjk;
console.log(`\n站��中文总量: ${total.toLocaleString()} 字`);

// 抽查工具页是否含新长 desc
const sample = fs.readdirSync(path.join(ROOT, 'tools')).filter(f => f.endsWith('.html')).slice(0, 2);
for (const f of sample) {
  const c = fs.readFileSync(path.join(ROOT, 'tools', f), 'utf8');
  const m = c.match(/<div class="intro">\s*<p>([^<]+)</);
  console.log(`\n[${f}] intro: ${m ? m[1].slice(0, 90) : 'N/A'}`);
}
