/* 站点内容统计 + 工具数据新鲜度检查 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const dataSrc = fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8');
const { CATEGORIES, TOOLS } = new Function('module', 'exports', dataSrc + '\nreturn { CATEGORIES, TOOLS };')({}, {});

const toolFiles = fs.readdirSync(path.join(ROOT, 'tools')).filter(f => f.endsWith('.html'));
const blogFiles = fs.readdirSync(path.join(ROOT, 'blog')).filter(f => f.endsWith('.html'));

let pageChars = 0;
for (const d of ['tools', 'blog']) {
  for (const f of fs.readdirSync(path.join(ROOT, d)).filter(x => x.endsWith('.html'))) {
    const c = fs.readFileSync(path.join(ROOT, d, f), 'utf8');
    pageChars += (c.match(/[\u4e00-\u9fff]/g) || []).length;
  }
}
const mainPages = ['index.html', 'about.html', 'privacy.html'];
let mainChars = 0;
for (const f of mainPages) {
  const c = fs.readFileSync(path.join(ROOT, f), 'utf8');
  mainChars += (c.match(/[\u4e00-\u9fff]/g) || []).length;
}

const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const smUrls = (sitemap.match(/<loc>/g) || []).length;

console.log('===== 站点内容总览 =====');
console.log('工具数据        :', TOOLS.length, '条 (', CATEGORIES.length, '个分类 )');
console.log('工具详情页      :', toolFiles.length, '页');
console.log('深度文章        :', blogFiles.length, '篇');
console.log('sitemap URL     :', smUrls);
console.log('页面中文字数    :', (pageChars + mainChars).toLocaleString(), '字');
console.log('  其中工具页    :', pageChars.toLocaleString(), '字 (平均', Math.round(pageChars / toolFiles.length), '字/页)');
console.log('  其中文章页    :', (pageChars - (pageChars)).toLocaleString() === '0' ? '—' : '');
console.log('  其中主页面    :', mainChars.toLocaleString(), '字');

// 唯一工具数（按 name 去重）
const names = new Set(TOOLS.map(t => t.name));
console.log('唯一工具名      :', names.size, '(数据', TOOLS.length, '，重复', TOOLS.length - names.size, ')');

// desc 长度统计
const lens = TOOLS.map(t => (t.desc || '').length);
lens.sort((a, b) => a - b);
console.log('\n===== 工具 desc 长度分布 =====');
console.log('最短', lens[0], '| P25', lens[Math.floor(lens.length * 0.25)], '| 中位', lens[Math.floor(lens.length / 2)], '| P75', lens[Math.floor(lens.length * 0.75)], '| 最长', lens[lens.length - 1]);
const short = TOOLS.filter(t => (t.desc || '').length < 20);
console.log('desc < 20 字的工具:', short.length, '个');
if (short.length) console.log('  例:', short.slice(0, 8).map(t => t.name + '(' + t.desc.length + ')').join(', '));

// 没有 descEn 的
const noEn = TOOLS.filter(t => !t.descEn);
console.log('缺 descEn 的工具:', noEn.length);

// 域名/工具名里可能过时的关键词
const old = TOOLS.filter(t => /GPT-3|GPT-4|Jasper AI|Stable Diffusion 1|旧版/i.test(t.name + (t.desc || '')));
console.log('\n可能过时名称的工具:', old.length, old.map(t => t.name).join(', '));
