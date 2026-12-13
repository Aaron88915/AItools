# AI Nav · 全球 AI 工具导航

> 一个纯静态的 AI 工具导航站，分类齐全、模糊搜索、i18n 中英双语。GitHub Pages 一键部署。

🔗 **在线访问**：https://aitools-nav.xyz/

## 特性

- **532 个 AI 工具**（按 name+url+category 去重后），覆盖 **32 个分类**（聊天、写作、图像、视频、音频、代码、设计、Agent、开源模型、办公、搜索、浏览器、翻译、教育、数据分析、营销、3D/空间、世界模型、科研、会议、简历、播客、修图、PPT、数字人、输入法、游戏、健康、法律、金融、天气、垂直小众）
- **Fuse.js 模糊搜索**：支持中文/拼音/缩写/同义词容错，4 字段加权（name 0.55 / tags 0.30 / desc 0.10 / category 0.05）
- **分类筛选**：右侧 sidebar（桌面端）/ 顶部横排 sticky（移动端），同一 DOM 自适应
- **URL 分享搜索结果**：`?q=xxx`
- **/ 快捷键聚焦搜索** · **ESC 清空**
- **i18n 中英双语**：右上角「中 / EN」切换；首次访问按浏览器语言自动加载；532 个工具的 desc 全部双语；支持 `?lang=zh|en` URL 参数强制指定
- **暗色科技感主题**（青-靛-紫渐变），玻璃拟态，0 第三方运行时依赖（仅 jsDelivr CDN 加载 Fuse.js）
- **响应式**：桌面 1480px 容器 / 平板 900px 切换 / 手机 480px 单列
- **零构建** · 零后端 · 0 JS 框架 · 加载即用
- **Google Analytics** (G-SKES4GTDCS) + **Google AdSense** Auto Ads（ca-pub 占位，审核通过后 sed 替换）

## 文件结构

```
ai-nav/
├── index.html        # 入口（含 lang 切换、搜索、分类、工具卡片）
├── about.html        # 关于页（双语）
├── privacy.html      # 隐私政策（双语）
├── styles.css        # 主题 + 布局 + 移动端适配
├── i18n.js           # 中英字典 + 32 分类翻译 + 自动检测
├── app.js            # 渲染 + 搜索 + 分类筛选 + langchange 监听
├── data.js           # 532 工具 + 32 分类（每条含 desc + descEn）
├── cat/              # 32 个分类独立页（/cat/<id>.html）
├── tools/            # 532 个工具独立详情页（/tools/<slug>.html）
├── blog/             # 6 篇深度评测文章（含 Article / FAQ 结构化数据）
├── logo.svg          # 神经网络 logo
├── sitemap.xml       # 573 URL（首页 + about + privacy + 32 分类 + 532 工具 + 6 篇文章）
├── robots.txt        # 允许全站收录
├── CNAME             # aitools-nav.xyz
├── README.md
└── .gitignore
```

## 本地预览

```bash
# 任意静态 server（python / npx serve / PowerShell HttpListener 都行）
py -m http.server 8765
# 浏览器打开 http://localhost:8765
```

## 部署到 GitHub Pages

1. Push 到 `main` 分支
2. 仓库 Settings → Pages → Source: `Deploy from a branch` → `main` / `/ (root)`
3. Custom domain: `aitools-nav.xyz`（DNS：A 记录 4 个 + CNAME www；详见 commit `900797e`）
4. Enforce HTTPS 启用（Let's Encrypt 自动签发）
5. 等待 1-2 分钟，访问 `https://aitools-nav.xyz/`

## 维护

### 加新工具
编辑 `data.js`，在 `TOOLS` 数组里复制一个对象，改字段：
```js
{ name: "工具名", desc: "中文描述", descEn: "English description", url: "https://...", category: "分类id", tags: ["关键词"] }
```
分类 id 见上方 `CATEGORIES` 数组。

### 改文案/翻译
- UI 文案（按钮/标题/footer/空状态）→ 改 `i18n.js` 里的 `DICTS.zh` / `DICTS.en`
- 32 个分类中英对照 → 改 `i18n.js` 里的 `CAT_EN`
- about / privacy 全文翻译 → 改 `i18n.js` 对应 key + `about.html` / `privacy.html` 加 `data-i18n` 属性

### 改完 push
- 给 `index.html` / `styles.css` / `app.js` / `data.js` / `i18n.js` / `about.html` / `privacy.html` / `cat/*.html` 里的 `?v=N` 升个号（当前 v31）。`node _scripts/bump-version.js` 会自动检测当前版本号并 +1（加 `--dry` 只预览不写入）
- **缓存陷阱**：改了 `styles.css` / `i18n.js` / `app.js` / `data.js` 后**必须**升 `?v=N`，否则浏览器和 CDN 会继续用旧缓存（URL 不变 ⇒ 缓存不失效），线上会看到"改了没生效"的假象
- 批量升号用 `node _scripts/bump-version.js`；改完跑 `node _scripts/final-check.js` + `node _scripts/check-links.js` 自检
- commit + push，等 1-2 分钟 GitHub Pages 部署

## SEO

- `sitemap.xml`：全量重建，包含首页 + about + privacy + 32 分类页 + 532 工具详情页 + 6 篇文章，共 573 个真实 URL（不含 `?cat=` / `?q=` 参数伪落地页）
- `robots.txt`：允许全站收录，指向 sitemap
- `about.html` / `privacy.html`：双语静态页，含团队 / 评测方法论 / 内容审核流程 / 更新记录，提升 SEO + AdSense 审核必需要求
- 6 篇文章均带 `Article` + `FAQPage` JSON-LD 结构化数据，正文内链到分类页与工具详情页
- 提交到 Google Search Console / 百度站长平台 后，收录速度会快很多

## 致谢

数据收录自互联网公开信息。工具归各自作者所有。本站仅作导航整理，不对第三方服务承担责任。

## 更新记录

### v30 · 2026-08-26 · 深度内容扩充
- **新增 3 篇深度横评文章**（共 1.4 万字）：
  - `blog/ai-coding-assistant-comparison-2026.html` —— 10 款 AI 编程助手对比（Cursor / Claude Code / Copilot / Windsurf / Codex CLI / Gemini CLI / TRAE / Codeium / Aider / v0.dev）
  - `blog/ai-video-generator-comparison-2026.html` —— 10 款 AI 视频生成工具横评（Sora 2 / Runway / 可灵 / Veo 3.1 / Seedance 2.0 / Luma / Vidu / PixVerse / Wan 2.6 / Hailuo）
  - `blog/ai-image-generator-comparison-2026.html` —— 10 款 AI 绘图工具横评（Midjourney / GPT Image 1.5 / Nano Banana Pro / Stable Diffusion / 即梦 / Seedream / Ideogram / Recraft / Firefly）
- **6 篇文章全部补 `Article` + `FAQPage` JSON-LD**（原有 3 篇也补上），便于富媒体结果与内容质量评估
- **首页文章区扩到 6 篇**，并补 `aboutArticlesMeta*` 中英文案（英文模式显示 "5.3K chars · Coding" 等）
- **分类页新增「相关深度文章」区块**：code / video / image / writing / chat 各自关联对应横评，其余分类关联免费工具清单
- **修掉旧文章的 `?cat=xxx` 伪落地页内链**，改指向真实分类页 `../cat/<id>.html`
- **about.html 更新记录扩到 7 条**并与 i18n.js 静态回退文案对齐
- **版本号 v29 → v30**（index / about / privacy / 32 个分类页）
- **sitemap 全量重建**：570 → **573 URL**，仍为 0 重复 / 0 带参数


### v24 · 2026-08-14 · AdSense 优化
- **主页静态 SEO intro**（`index.html`）：在 `<main>` 顶部加 532 工具 / 32 分类介绍 + 8 个**编辑精选**工具链接（ChatGPT / Claude / Midjourney / Sora / Suno / Cursor / GitHub Copilot / Perplexity），JS 渲染前/后均可见
- **删除"广告位（AdSense 待激活）"占位文字**：避免 AdSense crawler 读出"广告未激活"负面信号；占位 div 保留为空，AdSense 激活后由 Auto Ads 自动填入
- **app.js**：`renderSections()` 保留非 `.cat-section` 静态元素，JS 重渲染不覆盖 intro
- **styles.css**：加 `.static-intro` / `.editor-picks` 样式（含移动端 600px 单列适配）
- **i18n.js**：加 12 个新 i18n keys（`introH2` / `introP` / `introPicksTitle` / `pickChatGPT` 等），中英双语
- **预期效果**：AdSense crawler 看到静态内容（"非自动生成"信号），降低"内容重复/低价值"判定概率，加速审核

