/* 安全 bump ?v=N（Node UTF-8 读写，不经 PowerShell GBK 解码）
 * 自动检测当前版本号并 +1，覆盖所有引用共享资源的页面。
 * 用法：node _scripts/bump-version.js [--dry]
 *
 * 重要：改动 styles.css / i18n.js / app.js / data.js 后必须跑一次，
 * 否则浏览器 / CDN 会继续用旧缓存（URL 不变 => 缓存不失效）。
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

// 引用共享资源的页面（这些必须升号）
const SHARED = ['index.html', 'about.html', 'privacy.html'];
// 只引用 logo.svg 的页面（logo 没变可不升，但保持一致更省心）
const LOGO_ONLY = fs.existsSync(path.join(ROOT, 'cat'))
  ? fs.readdirSync(path.join(ROOT, 'cat')).filter(f => f.endsWith('.html')).map(f => 'cat/' + f)
  : [];

const dry = process.argv.includes('--dry');

// 1) 找出当前最大版本号
let current = 0;
for (const f of [...SHARED, ...LOGO_ONLY]) {
  const p = path.join(ROOT, f);
  if (!fs.existsSync(p)) continue;
  const c = fs.readFileSync(p, 'utf8');
  for (const m of c.matchAll(/\?v=(\d+)\b/g)) current = Math.max(current, Number(m[1]));
}
const next = current + 1;
console.log(`当前最大版本 v${current} -> 目标 v${next}${dry ? '（dry-run，不写入）' : ''}`);

let touched = 0;
let replaced = 0;
for (const f of [...SHARED, ...LOGO_ONLY]) {
  const p = path.join(ROOT, f);
  if (!fs.existsSync(p)) continue;
  const before = fs.readFileSync(p, 'utf8');
  const after = before.replace(new RegExp(`\\?v=${current}\\b`, 'g'), `?v=${next}`);
  const n = (before.match(new RegExp(`\\?v=${current}\\b`, 'g')) || []).length;
  if (before !== after && !dry) fs.writeFileSync(p, after, 'utf8');
  if (before !== after) { touched++; replaced += n; }
  const cjk = (after.match(/[\u4e00-\u9fff]/g) || []).length;
  const bad = (after.match(/\uFFFD/g) || []).length;
  const leftover = (after.match(new RegExp(`\\?v=${current}\\b`, 'g')) || []).length;
  console.log(`${f}: changed=${before !== after} v${current}->v${next} x${n} CJK=${cjk} U+FFFD=${bad} old-left=${leftover}`);
}
console.log(`\n${touched} 个文件，${replaced} 处替换${dry ? '（dry-run）' : ''}`);
