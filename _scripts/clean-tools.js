/* 清空 tools/ 目录下的 html（生成前用，避免残留废弃工具页） */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const dir = path.join(ROOT, 'tools');
if (!fs.existsSync(dir)) { fs.mkdirSync(dir, { recursive: true }); console.log('created tools/'); process.exit(0); }
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));
for (const f of files) fs.unlinkSync(path.join(dir, f));
console.log('removed', files.length, 'files');
