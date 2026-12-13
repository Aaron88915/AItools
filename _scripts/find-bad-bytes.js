/* 定位文件里的无效 UTF-8 字节（U+FFFD）位置和上下文 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const files = [
  'index.html', 'about.html', 'privacy.html',
  'app.js', 'i18n.js', 'styles.css',
  'blog/best-ai-writing-tools-2026.html',
  'blog/free-ai-tools-list.html',
  'blog/chatgpt-vs-claude-vs-gemini.html',
];

for (const f of files) {
  const p = path.join(ROOT, f);
  const buf = fs.readFileSync(p);
  const text = buf.toString('utf8');
  const idx = [];
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) === 0xFFFD) idx.push(i);
  }
  if (idx.length === 0) { console.log(f + ': clean'); continue; }

  console.log('\n=== ' + f + ': ' + idx.length + ' bad chars ===');
  const seen = new Set();
  for (const i of idx) {
    const start = Math.max(0, i - 25);
    const end = Math.min(text.length, i + 25);
    const ctx = text.slice(start, end);
    const key = ctx.replace(/\uFFFD/g, '#');
    if (seen.has(key)) continue;
    seen.add(key);
    const byteOffset = Buffer.byteLength(text.slice(0, i), 'utf8');
    const bytes = buf.slice(Math.max(0, byteOffset - 6), byteOffset + 6);
    console.log('  ctx: ...' + ctx.replace(/\uFFFD/g, '[BAD]') + '...');
    console.log('  bytes@' + byteOffset + ': ' + bytes.toString('hex'));
  }
}
