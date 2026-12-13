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
(async () => {
  const r = await get('https://aitools-nav.xyz/app.js?v=27');
  const c = r.body;
  console.log('HTTP', r.status, 'bytes', Buffer.byteLength(c, 'utf8'));
  console.log('has "./tools/"     :', c.includes('./tools/'));
  console.log('has data-tool-url :', c.includes('data-tool-url'));
  console.log('has old detailSlug:', c.includes('detailSlug'));
  console.log('has toolSlug fn   :', c.includes('function toolSlug'));
  const line = c.split('\n').find(l => l.includes('a.href = "./tools/'));
  console.log('href line         :', line ? line.trim() : 'NOT FOUND');
  const handler = c.split('\n').filter(l => l.includes('card-info') || l.includes('window.open')).slice(0, 4);
  handler.forEach(l => console.log('  ', l.trim()));
})();
