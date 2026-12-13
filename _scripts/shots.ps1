$ErrorActionPreference = 'Continue'
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$out = 'D:\minamax\projects\ai-nav'

& $edge --headless=new --disable-gpu --no-sandbox --window-size=1440,1500 --hide-scrollbars --virtual-time-budget=9000 --screenshot="$out\_shot-tool.png" "https://aitools-nav.xyz/tools/chatgpt.html" 2>&1 | Out-Null
"tool shot done"

& $edge --headless=new --disable-gpu --no-sandbox --window-size=1440,1400 --hide-scrollbars --virtual-time-budget=9000 --screenshot="$out\_shot-article.png" "https://aitools-nav.xyz/blog/best-ai-writing-tools-2026.html" 2>&1 | Out-Null
"article shot done"
