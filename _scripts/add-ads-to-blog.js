/* 给 3 篇 blog 文章加 AdSense + GA + 底部广告位（Node 读写，UTF-8 安全） */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const ADS_HEAD = `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-SKES4GTDCS"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-SKES4GTDCS');
</script>
<!-- Google AdSense Auto Ads -->
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6473783239192829"
        crossorigin="anonymous"></script>
`;

const ADS_BODY = `<!-- Google AdSense Auto Ads 激活 -->
<script>
  (adsbygoogle = window.adsbygoogle || []).push({
    google_ad_client: "ca-pub-6473783239192829",
    enable_page_level_ads: true
  });
</script>
`;

const ADS_SLOT = `
<!-- 底部广告位 -->
<div class="ad-slot">
  <ins class="adsbygoogle"
       style="display:block"
       data-ad-client="ca-pub-6473783239192829"
       data-ad-slot="0000000000"
       data-ad-format="horizontal"
       data-full-width-responsive="true"></ins>
  <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
</div>
`;

const AD_CSS = `
/* 底部广告位 */
.ad-slot { margin: 40px auto 0; max-width: 780px; padding: 0 20px; min-height: 100px; }
@media (max-width: 640px) { .ad-slot { min-height: 80px; } }
`;

const files = [
  'blog/best-ai-writing-tools-2026.html',
  'blog/free-ai-tools-list.html',
  'blog/chatgpt-vs-claude-vs-gemini.html',
  'blog/ai-coding-assistant-comparison-2026.html',
  'blog/ai-video-generator-comparison-2026.html',
  'blog/ai-image-generator-comparison-2026.html',
];

for (const f of files) {
  const p = path.join(ROOT, f);
  let c = fs.readFileSync(p, 'utf8');
  const before = c;

  if (!c.includes('adsbygoogle.js?client=ca-pub-6473783239192829')) {
    c = c.replace('<style>', ADS_HEAD + '<style>');
  }
  if (!c.includes('.ad-slot {')) {
    c = c.replace('</style>', AD_CSS + '</style>');
  }
  if (!c.includes('enable_page_level_ads')) {
    c = c.replace('<body>', '<body>\n' + ADS_BODY);
  }
  if (!c.includes('class="ad-slot"')) {
    c = c.replace('<footer>', ADS_SLOT + '<footer>');
  }

  fs.writeFileSync(p, c, 'utf8');
  const cjk = (c.match(/[\u4e00-\u9fff]/g) || []).length;
  const bad = (c.match(/\uFFFD/g) || []).length;
  console.log(`${f}: changed=${before !== c} CJK=${cjk} U+FFFD=${bad} ads=${c.includes('adsbygoogle.js?client=ca-pub-6473783239192829')} slot=${c.includes('class="ad-slot"')} autoads=${c.includes('enable_page_level_ads')}`);
}
