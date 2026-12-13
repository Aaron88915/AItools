/* 安全 bump ?v=N（Node UTF-8 读写，不经 PowerShell GBK 解码） */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const files = ['index.html', 'about.html', 'privacy.html'];
const from = 26, to = 27;

for (const f of files) {
  const p = path.join(ROOT, f);
  const before = fs.readFileSync(p, 'utf8');
  const after = before.replace(new RegExp(`\\?v=${from}\\b`, 'g'), `?v=${to}`);
  fs.writeFileSync(p, after, 'utf8');
  const cjk = (after.match(/[\u4e00-\u9fff]/g) || []).length;
  const bad = (after.match(/\uFFFD/g) || []).length;
  const remainingOld = (after.match(new RegExp(`\\?v=${from}\\b`, 'g')) || []).length;
  console.log(`${f}: changed=${before !== after} CJK=${cjk} U+FFFD=${bad} old-v${from}-left=${remainingOld}`);
}
