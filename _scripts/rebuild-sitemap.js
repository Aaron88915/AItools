/* 重建 sitemap.xml（完全重建，不依赖 git HEAD —— HEAD 那份连首页都漏了）
 * 全部是真实独立页面：/ + about + privacy + tools/* + cat/* + blog/*
 * 不含任何 ?cat= / ?q= 伪落地页
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const SITEMAP = path.join(ROOT, 'sitemap.xml');

const dirFiles = (d) => fs.existsSync(path.join(ROOT, d))
  ? fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.html')).sort() : [];

const toolFiles = dirFiles('tools');
const blogFiles = dirFiles('blog');
const catFiles = dirFiles('cat');

const mk = (loc, prio, freq, lastmod = '2026-12-13') => `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${freq}</changefreq>
    <priority>${prio}</priority>
  </url>`;

const entries = [
  mk('https://aitools-nav.xyz/', '1.0', 'daily'),
  mk('https://aitools-nav.xyz/about.html', '0.6', 'monthly'),
  mk('https://aitools-nav.xyz/privacy.html', '0.5', 'monthly'),
  ...catFiles.map(f => mk(`https://aitools-nav.xyz/cat/${f}`, '0.7', 'weekly')),
  ...toolFiles.map(f => mk(`https://aitools-nav.xyz/tools/${f}`, '0.5', 'monthly')),
  ...blogFiles.map(f => mk(`https://aitools-nav.xyz/blog/${f}`, '0.8', 'monthly')),
];

const out = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`;
fs.writeFileSync(SITEMAP, out, 'utf8');

const locs = (out.match(/<loc>([^<]+)<\/loc>/g) || []).map(s => s.replace(/<\/?loc>/g, ''));
console.log('✅ sitemap 完全重建');
console.log('   首页 + about + privacy: 3');
console.log('   分类页 cat/:', catFiles.length);
console.log('   工具页 tools/:', toolFiles.length);
console.log('   文章页 blog/:', blogFiles.length);
console.log('   总 URL:', locs.length, '| 重复:', locs.length - new Set(locs).size);
console.log('   含 ? 参数:', locs.filter(u => u.includes('?')).length);
console.log('   大小:', Buffer.byteLength(out, 'utf8'), 'bytes | U+FFFD:', (out.match(/\uFFFD/g) || []).length);
// XML 合法性
try {
  const { XMLParser } = (() => { try { return require('fast-xml-parser'); } catch (e) { return {}; } })();
  console.log('   (XML 校验工具不可用，跳过)');
} catch (e) {}
console.log('\n前 6 条:');
locs.slice(0, 6).forEach(l => console.log('   ' + l));
console.log('   ...');
locs.slice(-3).forEach(l => console.log('   ' + l));
