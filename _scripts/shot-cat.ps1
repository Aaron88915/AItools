$ErrorActionPreference = 'Continue'
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$out = 'D:\minamax\projects\ai-nav'

& $edge --headless=new --disable-gpu --no-sandbox --window-size=1440,1600 --hide-scrollbars --virtual-time-budget=9000 --screenshot="$out\_shot-cat.png" "https://aitools-nav.xyz/cat/writing.html" 2>&1 | Out-Null
"cat shot done"
