const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const dataSrc = fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8');
const { TOOLS, CATEGORIES } = new Function('module', 'exports', dataSrc + '\nreturn { TOOLS, CATEGORIES };')({}, {});

console.log('工具数:', TOOLS.length, '| 分类:', CATEGORIES.length);

// tags 全集
const tagCount = {};
for (const t of TOOLS) for (const g of (t.tags || [])) tagCount[g] = (tagCount[g] || 0) + 1;
const sorted = Object.entries(tagCount).sort((a, b) => b[1] - a[1]);
console.log('\n不同 tag 数:', sorted.length);
console.log('\n--- 出现 >=2 次的 tag ---');
sorted.filter(([, c]) => c >= 2).forEach(([g, c]) => console.log(`  ${String(c).padStart(3)}  ${g}`));
console.log('\n--- 只出现 1 次的 tag（' + sorted.filter(([, c]) => c === 1).length + ' 个） ---');
console.log('  ' + sorted.filter(([, c]) => c === 1).map(([g]) => g).join(', '));

// desc 长度
const lens = TOOLS.map(t => (t.desc || '').length).sort((a, b) => a - b);
console.log('\ndesc 长度 min/median/max:', lens[0], lens[Math.floor(lens.length/2)], lens[lens.length-1]);

// descEn 长度
const lensEn = TOOLS.map(t => (t.descEn || '').length).sort((a, b) => a - b);
console.log('descEn 长度 min/median/max:', lensEn[0], lensEn[Math.floor(lensEn.length/2)], lensEn[lensEn.length-1]);

// 跨分类同名还剩哪些
const byName = {};
for (const t of TOOLS) (byName[t.name] = byName[t.name] || []).push(t.category);
const cross = Object.entries(byName).filter(([, v]) => v.length > 1);
console.log('\n跨分类同名（保留）:', cross.length, '个:', cross.map(([n, c]) => `${n}[${c.join('/')}]`).join(', '));
