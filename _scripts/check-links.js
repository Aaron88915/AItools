/* 全站内部链接检查：所有 html 的相对链接是否指向真实文件 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git' || e.name === '_backup_2026-07-25') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const files = walk(ROOT, []);
let bad = 0;
let checked = 0;
for (const f of files) {
  const c = fs.readFileSync(f, 'utf8');
  const rel = path.relative(ROOT, f).split(path.sep).join('/');
  for (const m of c.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const l = m[1];
    if (/^(https?:|mailto:|data:|#|\/\/)/.test(l)) continue;
    checked++;
    const t = path.resolve(path.dirname(f), l.split('#')[0].split('?')[0]);
    if (!fs.existsSync(t)) { bad++; if (bad <= 40) console.log('MISS ' + rel + ' -> ' + l); }
  }
}
console.log(`\n${files.length} html files, ${checked} internal links checked, ${bad} broken`);
