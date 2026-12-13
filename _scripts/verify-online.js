/* v30 线上验证：首页 / 分类页 / 工具页 / 全部文章 / sitemap / robots */
const https = require('https');
function get(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'Cache-Control': 'no-cache', 'User-Agent': 'Mozilla/5.0' } }, res => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString('utf8') }));
    }).on('error', reject);
  });
}
const checks = [
  ['https://aitools-nav.xyz/', 'home'],
  ['https://aitools-nav.xyz/cat/writing.html', 'cat-writing'],
  ['https://aitools-nav.xyz/cat/code.html', 'cat-code'],
  ['https://aitools-nav.xyz/cat/image.html', 'cat-image'],
  ['https://aitools-nav.xyz/cat/video.html', 'cat-video'],
  ['https://aitools-nav.xyz/cat/3d.html', 'cat-3d'],
  ['https://aitools-nav.xyz/cat/niche.html', 'cat-niche'],
  ['https://aitools-nav.xyz/tools/chatgpt.html', 'tool-chatgpt'],
  ['https://aitools-nav.xyz/tools/cursor.html', 'tool-cursor'],
  ['https://aitools-nav.xyz/tools/midjourney.html', 'tool-midjourney'],
  ['https://aitools-nav.xyz/blog/ai-coding-assistant-comparison-2026.html', 'blog-code'],
  ['https://aitools-nav.xyz/blog/ai-video-generator-comparison-2026.html', 'blog-video'],
  ['https://aitools-nav.xyz/blog/ai-image-generator-comparison-2026.html', 'blog-image'],
  ['https://aitools-nav.xyz/blog/best-ai-writing-tools-2026.html', 'blog-writing'],
  ['https://aitools-nav.xyz/blog/free-ai-tools-list.html', 'blog-free'],
  ['https://aitools-nav.xyz/blog/chatgpt-vs-claude-vs-gemini.html', 'blog-llm'],
  ['https://aitools-nav.xyz/about.html', 'about'],
  ['https://aitools-nav.xyz/privacy.html', 'privacy'],
  ['https://aitools-nav.xyz/sitemap.xml', 'sitemap'],
  ['https://aitools-nav.xyz/robots.txt', 'robots'],
];
(async () => {
  let fail = 0;
  for (const [url, name] of checks) {
    try {
      const r = await get(url);
      const b = r.body;
      const cjk = (b.match(/[\u4e00-\u9fff]/g) || []).length;
      const bad = (b.match(/\uFFFD/g) || []).length;
      const moji = (b.match(/[鍐鐨鏂宸娴浜璇鎺鍙绔绗閫鍒鏄濈]{2,}/g) || []).length;
      const ads = b.includes('adsbygoogle.js?client=ca-pub-6473783239192829');
      const ga = b.includes('G-SKES4GTDCS');
      const ld = (b.match(/application\/ld\+json/g) || []).length;
      let extra = '';
      if (name === 'sitemap') {
        const locs = [...b.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
        extra = ` | ${locs.length} URL | 带参数 ${locs.filter(u => u.includes('?')).length} | 含首页 ${locs.includes('https://aitools-nav.xyz/')}`;
      } else if (name === 'robots') {
        extra = ' | ' + b.split('\n').filter(l => l.includes('Sitemap')).join('');
      } else if (name === 'home') {
        extra = ' | 文章链接 ' + (b.match(/blog\/[^"]+\.html/g) || []).length;
      } else if (name.startsWith('blog-')) {
        extra = ` | ld=${ld} | 章节 ${(b.match(/<h2/g) || []).length}`;
      } else if (name.startsWith('cat-')) {
        extra = ' | 文章区块 ' + b.includes('相关深度文章');
      }
      const ok = r.status === 200 && bad === 0 && moji === 0;
      if (!ok) fail++;
      console.log(`${ok ? 'OK ' : 'BAD'} ${name.padEnd(14)} HTTP=${r.status} CJK=${String(cjk).padStart(6)} BAD=${bad} moji=${moji} ads=${ads ? 'Y' : 'n'} ga=${ga ? 'Y' : 'n'}${extra}`);
    } catch (e) {
      fail++;
      console.log(`${name.padEnd(14)} ERR: ${e.message}`);
    }
  }
  console.log(`\n${checks.length} checks, ${fail} failing`);
})();
