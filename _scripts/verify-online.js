/* 线上验证 v2：先拼 Buffer 再解码，避免 chunk 边界切断多字节字符 */
const https = require('https');

function get(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'Cache-Control': 'no-cache', 'User-Agent': 'Mozilla/5.0' } }, res => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => {
        const buf = Buffer.concat(chunks);
        resolve({ status: res.statusCode, body: buf.toString('utf8'), bytes: buf.length });
      });
    }).on('error', reject);
  });
}

const checks = [
  { url: 'https://aitools-nav.xyz/blog/best-ai-writing-tools-2026.html', name: 'article1-writing' },
  { url: 'https://aitools-nav.xyz/blog/free-ai-tools-list.html', name: 'article2-free' },
  { url: 'https://aitools-nav.xyz/blog/chatgpt-vs-claude-vs-gemini.html', name: 'article3-vs' },
  { url: 'https://aitools-nav.xyz/', name: 'home' },
  { url: 'https://aitools-nav.xyz/tools/chatgpt.html', name: 'tool-chatgpt' },
  { url: 'https://aitools-nav.xyz/about.html', name: 'about' },
  { url: 'https://aitools-nav.xyz/privacy.html', name: 'privacy' },
];

(async () => {
  for (const c of checks) {
    try {
      const r = await get(c.url);
      const b = r.body;
      const cjk = (b.match(/[\u4e00-\u9fff]/g) || []).length;
      const bad = (b.match(/\uFFFD/g) || []).length;
      const mojibake = (b.match(/[鍐鐨鏂宸娴浜璇鎺鍙绔绗閫鍒鏄濈]{2,}/g) || []).length;
      const ads = b.includes('adsbygoogle.js?client=ca-pub-6473783239192829');
      const ga = b.includes('G-SKES4GTDCS');
      const toolsLink = b.includes('./tools/');
      console.log(c.name.padEnd(18) + ' HTTP=' + r.status + ' bytes=' + String(r.bytes).padStart(6) +
        ' CJK=' + String(cjk).padStart(5) + ' BAD=' + bad + ' mojibake=' + mojibake +
        ' ads=' + (ads ? 'Y' : 'n') + ' ga=' + (ga ? 'Y' : 'n') + ' toolsLink=' + (toolsLink ? 'Y' : 'n'));
      const m = b.match(/[\u4e00-\u9fff]{12,}/);
      if (m) console.log('   sample: ' + m[0].slice(0, 44));
    } catch (e) {
      console.log(c.name.padEnd(18) + ' ERR: ' + e.message);
    }
  }
})();
