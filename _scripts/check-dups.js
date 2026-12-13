const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const dataSrc = fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8');
const { TOOLS } = new Function('module', 'exports', dataSrc + '\nreturn { TOOLS };')({}, {});

// 同名工具分布在哪些分类
const byName = {};
for (const t of TOOLS) {
  if (!byName[t.name]) byName[t.name] = [];
  byName[t.name].push(t.category);
}
const dups = Object.entries(byName).filter(([, v]) => v.length > 1);
console.log('同名重复工具数:', dups.length);
console.log('\n同名跨分类（合理，一个工具可属多类）:');
let crossCat = 0, sameCat = 0;
const sameCatList = [];
for (const [name, cats] of dups) {
  if (new Set(cats).size === 1) { sameCat++; sameCatList.push(`${name} (${cats.join(',')})`); }
  else crossCat++;
}
console.log('  跨分类重复:', crossCat, '个 — 正常');
console.log('  同分类重复:', sameCat, '个 — 需要去重');
if (sameCatList.length) { console.log('   ', sameCatList.join(' | ')); }

// 完全相同的记录（name+desc+url 都一样）
const sig = {};
for (const t of TOOLS) {
  const k = `${t.name}|${t.desc}|${t.url}`;
  sig[k] = (sig[k] || 0) + 1;
}
const exact = Object.entries(sig).filter(([, v]) => v > 1);
console.log('\n完全相同的重复记录:', exact.length, '组');
exact.slice(0, 10).forEach(([k, v]) => console.log(`  x${v}  ${k.split('|')[0]}`));

// desc 最短的 20 个
const short = [...TOOLS].sort((a, b) => (a.desc || '').length - (b.desc || '').length).slice(0, 20);
console.log('\ndesc 最短的 20 个:');
short.forEach(t => console.log(`  ${String((t.desc || '').length).padStart(2)}字  ${t.name.padEnd(16)} | ${t.desc}`));
