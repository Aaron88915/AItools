/* i18n 一致性校验（UTF-8 安全）：key 定义数 + 静态回退文案 + 页面引用 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const R = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

const i18n = R('i18n.js');
const about = R('about.html');
const index = R('index.html');

const keys = [...new Set([...i18n.matchAll(/aboutArticles(?:A|Meta)\d+|homeArticles(?:A|Meta)\d+|aboutUpdatesLi\d+/g)].map(x => x[0]))];
let bad = 0;

console.log('--- key 定义与引用 ---');
keys.forEach(k => {
  const def = (i18n.match(new RegExp(k + ':', 'g')) || []).length;
  const ua = (about.match(new RegExp('data-i18n="' + k + '"', 'g')) || []).length;
  const ui = (index.match(new RegExp('data-i18n="' + k + '"', 'g')) || []).length;
  const ok = def === 2 && (ua + ui) > 0;
  if (!ok) { bad++; console.log('  !! ' + k + ' def=' + def + ' about=' + ua + ' index=' + ui); }
});
console.log(keys.length + ' keys, ' + bad + ' problematic');

// 每个 key 有 zh / en 两份定义：第 1 份应为中文（与静态 HTML 一致），第 2 份为英文
function defs(key) {
  return [...i18n.matchAll(new RegExp(key + ': "([^"]*)"', 'g'))].map(m => m[1]);
}
function cmpZh(key, htmlText, label) {
  const d = defs(key);
  if (d.length !== 2) { bad++; console.log('  !! ' + label + ' 定义数=' + d.length); return; }
  if (d[0] !== htmlText) {
    bad++;
    console.log('  MISMATCH ' + label + '\n    html: ' + JSON.stringify(htmlText) + '\n    i18n: ' + JSON.stringify(d[0]));
  }
  if (!/[一-鿿]/.test(d[0])) { bad++; console.log('  !! ' + label + ' 第 1 份定义不含中文（zh/en 顺序反了）'); }
  if (!d[1] || d[1] === d[0]) { bad++; console.log('  !! ' + label + ' 第 2 份定义缺失或与第 1 份相同'); }
}

console.log('--- 更新记录静态文案 vs i18n ---');
[...about.matchAll(/<li data-i18n="(aboutUpdatesLi\d)">([^<]*)<\/li>/g)].forEach(m => {
  cmpZh(m[1], m[2], m[1]);
});

console.log('--- 首页文章 meta 静态文案 vs i18n ---');
[...index.matchAll(/data-i18n="(homeArticlesMeta\d)">([^<]*)<\/span>/g)].forEach(m => {
  cmpZh(m[1], m[2], m[1]);
});

console.log('--- 首页文章标题静态文案 vs i18n ---');
[...index.matchAll(/data-i18n="(homeArticlesA\d)">([^<]*)<\/span>/g)].forEach(m => {
  cmpZh(m[1], m[2], m[1]);
});

console.log('--- about 页文章标题静态文案 vs i18n ---');
[...about.matchAll(/data-i18n="(aboutArticlesA\d)">([^<]*)<\/a>/g)].forEach(m => {
  cmpZh(m[1], m[2], m[1]);
});

console.log('--- index.html 文章条目 ---');
const items = [...index.matchAll(/href="\.\/blog\/([^"]+)" class="article-link"/g)].map(x => x[1]);
items.forEach((f, i) => console.log('  ' + (i + 1) + '. ' + f + (fs.existsSync(path.join(ROOT, 'blog', f)) ? ' [OK]' : ' [MISSING]')));
console.log('items=' + items.length);

console.log(bad ? '\nPROBLEMS: ' + bad : '\nConsistency OK');
