/* 重建 sitemap.xml（幂等）
 * 解析成 URL 条目数组 -> 过滤掉 tools/ 与 blog/ -> 追加当前实际存在的 -> 序列化
 * 不用正则整块匹配，避免非贪婪匹配漏条目
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const SITEMAP = path.join(ROOT, 'sitemap.xml');

let base;
try {
  base = execSync('git show HEAD:sitemap.xml', { cwd: ROOT, encoding: 'utf8', maxBuffer: 20e6 });
  console.log('git HEAD sitemap:', (base.match(/<loc>/g) || []).length, 'URL');
} catch (e) {
  base = fs.readFileSync(SITEMAP, 'utf8');
  console.log('⚠️ 用当前 sitemap');
}

// 拆成 [头, ...条目, 尾]
const headEnd = base.indexOf('<url>');
const tailStart = base.lastIndexOf('</urlset>');
if (headEnd < 0 || tailStart < 0) { console.log('❌ sitemap 结构异常'); process.exit(1); }
const head = base.slice(0, headEnd);
const tail = base.slice(tailStart);

const chunk = base.slice(headEnd, tailStart);
const entries = chunk.match(/  <url>[\s\S]*?  <\/url>/g) || [];
console.log('解析到条目:', entries.length);

const kept = entries.filter(e => {
  const m = e.match(/<loc>([^<]+)<\/loc>/);
  if (!m) return false;
  const u = m[1];
  return !u.includes('/tools/') && !u.includes('/blog/');
});
console.log('保留原有条目:', kept.length, '(移除 tools/blog:', entries.length - kept.length, ')');

const toolsDir = path.join(ROOT, 'tools');
const toolFiles = fs.readdirSync(toolsDir).filter(f => f.endsWith('.html')).sort();
const blogDir = path.join(ROOT, 'blog');
const blogFiles = fs.readdirSync(blogDir).filter(f => f.endsWith('.html')).sort();

const toolEntries = toolFiles.map(f => `  <url>
    <loc>https://aitools-nav.xyz/tools/${f}</loc>
    <lastmod>2026-12-13</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>`);
const blogEntries = blogFiles.map(f => `  <url>
    <loc>https://aitools-nav.xyz/blog/${f}</loc>
    <lastmod>2026-12-13</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`);

const out = head + [...kept, ...toolEntries, ...blogEntries].join('\n') + '\n' + tail;
fs.writeFileSync(SITEMAP, out, 'utf8');

const total = (out.match(/<loc>/g) || []).length;
const dupes = (out.match(/<loc>([^<]+)<\/loc>/g) || []).map(s => s.replace(/<\/?loc>/g, ''));
const dupCount = dupes.length - new Set(dupes).size;
console.log('\n✅ sitemap 重建完成');
console.log('   工具页 URL:', toolFiles.length);
console.log('   文章页 URL:', blogFiles.length);
console.log('   总 URL:', total);
console.log('   重复 URL:', dupCount);
console.log('   大小:', Buffer.byteLength(out, 'utf8'), 'bytes');
console.log('   U+FFFD:', (out.match(/\uFFFD/g) || []).length);
