/* ============================================================
 * AI Nav · data.js 重建器 (v28) — 幂等、可重跑
 *   1. 从 git HEAD 取原始 data.js（保证每次从同一基准出发）
 *   2. 去重：同名 + 同分类 只保留信息最全的一条
 *   3. 扩写：把 4-32 字短 desc 扩成 40-78 字（基于真实 tags + 分类）
 *   4. 写回 data.js（统一紧凑格式）
 * ============================================================ */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const DATA = path.join(ROOT, 'data.js');

/* ---------- tag → 功能补充句（中文） ---------- */
const TAG_FEAT_ZH = {
  '多模态': '支持文本、图片、音频等多模态输入', '全模态': '支持文本、图片、音频、视频的全模态理解',
  '对话': '支持多轮对话与长上下文记忆', '聊天': '支持多轮对话与长上下文记忆',
  '写作': '擅长长文写作、润色与风格改写', '长文': '支持整篇长文的连贯生成与改写',
  '长文本': '擅长超长文档的理解与总结', '长上下文': '支持超长上下文，可整本处理书籍或代码库',
  '润色': '提供语法、语气与可读性的细节打磨', '改写': '可在保留原意的前提下重写行文风格',
  '总结': '可快速提炼长文要点并生成摘要', '摘要': '可快速提炼长文要点并生成摘要',
  '代码': '支持代码生成、解释与重构', '编程': '支持代码生成、解释与重构',
  '全栈': '可覆盖前端到后端的完整开发链路', '补全': '提供实时代码补全与内联建议',
  '开发': '面向软件开发的日常协作与工程化场景', '开发者': '为开发者提供工程化协作能力',
  'ide': '以 IDE 插件形态融入现有开发环境', 'vscode': '以 VS Code 插件形态融入现有开发环境',
  'cli': '提供命令行界面，适合脚本与流水线集成', '终端': '提供终端界面，适合脚本与流水线集成',
  '结对': '以结对编程的方式协助你完成开发任务', '代码搜索': '支持跨仓库的语义化代码检索',
  '开源': '开源且可自行部署，数据完全自主可控', '本地': '支持本地部署，敏感数据不出本机',
  '免费': '提供可直接上手的免费版本', '国产': '国产团队出品，中文语境与本土服务适配更好',
  '中文': '中文理解与生成表现突出', '英语': '英文处理能力稳定', '英文': '英文处理能力稳定',
  '多语言': '支持多语言输入与输出', '双语': '中英双语互译自然流畅', '多模型': '可同时调用多家大模型做横向对比',
  '联网': '支持联网检索，回答附带可核验的来源', '深度研究': '支持多轮联网深挖并输出结构化调研报告',
  '引用': '回答附带可点击的原始来源链接', '答案': '直接给出结论性答案而非一堆链接',
  '推理': '具备多步推理能力，适合复杂问题拆解', 'agent': '能自主规划步骤并调用外部工具完成任务',
  '代理': '能自主规划步骤并调用外部工具完成任务', '智能体': '可配置角色与目标，构建自己的智能体',
  '自动化': '支持把重复流程自动化处理', '工作流': '支持搭建可复用的多步骤工作流',
  '任务': '支持批量任务的排队与调度', '编排': '支持多智能体之间的分工与编排',
  '知识库': '支持接入知识库，基于自有资料回答', '协作': '支持多人实时协作与评论',
  '团队': '提供团队空间与权限管理', '插件': '拥有丰富的插件与集成生态',
  '社区': '社区活跃，教程与模板丰富', '无代码': '零代码搭建，无需写一行程序',
  '零代码': '零代码搭建，无需写一行程序', '低代码': '以低代码方式配置，兼顾效率与可控',
  '模板': '内置大量可直接套用的模板', 'seo': '针对搜索引擎优化做了专门优化',
  '营销': '适合营销文案与增长场景', '文案': '擅长营销文案与卖点提炼',
  '社媒': '可批量产出适配社交媒体的短内容', '广告': '支持广告素材批量生成与测试',
  '电商': '适合电商商品页与详情页文案', '销售': '适合销售外呼与线索跟进',
  '博客': '可生成长篇博客与专栏内容', '品牌': '支持品牌语气学习，保持调性一致',
  'logo': '可生成标志与品牌视觉素材', '设计': '面向视觉设计与品牌视觉产出',
  'ui': '可生成界面稿与组件规范', '原型': '支持快速产出可交互原型',
  '线框图': '能生成结构清晰的线框图', '配色': '提供成套配色方案与色彩建议',
  '海报': '适合海报与营销视觉制作', '图像': '擅长图像生成与风格化编辑',
  '绘画': '擅长图像生成与风格化编辑', '文生图': '支持纯文字描述生成图像',
  '图转图': '支持以图生图方式再创作', '商品图': '适合电商商品图的批量处理',
  '艺术': '擅长艺术风格的表现力', '视频': '支持视频生成、剪辑与后期处理',
  '短视频': '适合短视频的快速产出', '文转视频': '支持文字直接转成视频',
  '转视频': '支持素材直接转成视频', '剪辑': '提供智能剪辑与自动字幕能力',
  '字幕': '可自动生成并校对字幕', '动画': '擅长动画风格的表现',
  '配音': '提供自然流畅的配音合成', 'tts': '提供文字转语音能力',
  '语音': '支持语音识别与语音合成', 'asr': '支持录音转文字',
  '声音': '可自定义音色与说话风格', '克隆': '支持声音克隆，保留原声特色',
  '语音克隆': '支持高精度声音克隆', '口型': '口型与语音同步自然', '变声': '提供多种变声效果',
  '音乐': '支持音乐生成与风格控制', '作曲': '可按风格与情绪生成完整曲式',
  '配乐': '为视频与游戏生成匹配的音乐', '背景音乐': '提供多风格背景音乐素材',
  '音频': '覆盖音频编辑、降噪与母带处理', '降噪': '能有效去除环境噪声',
  '录音': '支持录音与后期处理', '播客': '面向播客制作与音频内容分发',
  '搜索': '提供带来源的答案式搜索', '浏览器': '以浏览器形态提供 AI 辅助能力',
  'web': '基于网页内容进行分析与总结', '剪藏': '支持网页内容剪藏与再整理',
  '翻译': '支持多语种互译与整篇文档翻译', '会议': '面向会议场景的记录与整理',
  '笔记': '可把会议内容自动整理成结构化笔记', '转录': '支持音视频内容转文字',
  '日程': '可提取并管理会议待办', '文档': '面向文档处理与内容组织',
  '邮件': '支持邮件起草与批量发送', '表格': '可处理表格数据并生成结论',
  'ppt': '可快速产出完整演示文稿', 'slides': '可快速产出完整演示文稿',
  '演示': '适合汇报与产品演示材料', '简历': '针对求职场景优化简历内容',
  '求职': '面向求职全流程提供协助', '面试': '可模拟面试并给出改进建议',
  'ats': '帮助简历通过招聘系统的筛选', '匹配': '分析岗位与简历的匹配度',
  '教育': '面向学习与教学场景', '学习': '适合自主学习与知识巩固',
  '论文': '支持论文检索、综述与写作', '学术': '面向学术论文与科研辅助',
  '文献': '可检索并整理论文文献', '研究': '适合深度研究与调研分析',
  '科研': '面向学术论文与科研辅助', '数据': '支持数据清洗、统计与可视化',
  '分析': '提供数据洞察与结论输出', '可视化': '自动生成图表与可视化看板',
  '看板': '以看板形式呈现数据与分析结果', 'csv': '可导入导出表格数据进行处理',
  'sql': '支持自然语言转 SQL 查询', 'bi': '支持业务报表与指标看板搭建',
  '财务': '面向财务数据处理与分析', '财报': '可快速拆解财报与研报要点',
  '研报': '可快速拆解财报与研报要点', '健康': '面向健康管理与医学辅助',
  '医疗': '提供医学知识检索与辅助诊断参考', '心理': '提供情绪疏导与心理支持',
  '问诊': '支持症状描述梳理与就医建议', '医生': '可作为医生的辅助参考工具',
  '法律': '面向法律文书与合规审阅', '合同': '支持合同条款梳理与风险提示',
  '文书': '可起草与润色法律文书', '合规': '关注内容与数据的合规风险',
  '金融': '面向金融分析与投研场景', '投资': '支持投资研究与风险评估',
  '量化': '支持量化策略的建模与回测', '天气': '提供精准天气预报与生活建议',
  '3d': '支持三维模型生成与导出', '文转3d': '支持文字描述生成 3D 模型',
  '图转3d': '支持用图片重建 3D 模型', '2d3d': '支持 2D 素材转 3D 场景',
  '建模': '可生成可编辑的三维模型', '室内': '面向室内空间设计与布置',
  '世界模型': '可用于三维环境与物理规律建模', '空间智能': '具备三维空间理解与生成能力',
  'npc': '可为游戏角色提供智能对话与行为', '游戏': '面向游戏开发与玩家体验',
  '数字人': '可生成数字人形象与口播视频', '数字分身': '可创建你的数字分身并代为表达',
  '角色': '可设定角色性格与说话风格', '故事': '擅长故事创作与情节设计',
  '小说': '擅长长篇叙事与人物塑造', '输入法': '可作为手机端智能输入法使用',
  '手机': '提供移动端使用方式', '无广告': '界面干净无广告干扰',
  '隐私': '对隐私与数据安全有较强要求', '准确': '输出准确度与稳定性表现好',
  '商用': '提供商用授权，适合对外使用', '高性能': '推理速度与并发表现优秀',
  '批量': '支持批量处理，适合规模化产出', '应用': '提供可直接使用的成品应用',
  '智能': '具备理解意图并自动执行的能力', '助手': '定位为日常使用的通用助手',
  '通用': '能力覆盖面广，适合多种任务', '工具': '提供开箱即用的实用功能',
  '知识': '内置知识库与学习资料', '引擎': '作为底层能力引擎供其他应用调用',
  '计算': '面向计算密集型任务提供算力', '平台': '提供完整的平台化能力与生态',
  '空间': '面向空间计算与三维场景', '录入': '支持内容录入与结构化整理',
  '训练': '可用于模型训练与微调', '模型': '提供模型本身的训练与部署能力',
};

/* ---------- 分类 → 适用场景句（中文） ---------- */
const CAT_SCENE_ZH = {
  chat: '适合日常问答、学习辅助与工作资料整理', writing: '适合内容创作、邮件起草与文案产出',
  image: '适合视觉素材生成、封面制作与概念设计', video: '适合短视频制作、广告素材与产品演示',
  audio: '适合配乐生产、语音合成与音频后期', code: '适合日常开发、代码重构与学习新框架',
  design: '适合界面设计、品牌视觉与原型制作', agent: '适合复杂任务自动化与流程编排',
  opensource: '适合自建 AI 能力与私有化部署', office: '适合文档、表格与演示文稿的日常处理',
  search: '适合调研核实、信息整合与快速找答案', browser: '适合深度阅读、信息聚合与网页自动化',
  translate: '适合跨语言沟通、文献阅读与内容本地化', edu: '适合自主学习、语言练习与考前复习',
  data: '适合业务分析、报表自动化与数据洞察', marketing: '适合社媒运营、邮件营销与广告素材',
  '3d': '适合游戏资产、产品建模与空间可视化', world: '适合仿真研究、机器人训练与场景生成',
  research: '适合文献调研、实验辅助与论文写作', meeting: '适合会议记录、访谈整理与知识沉淀',
  resume: '适合简历打磨、求职准备与岗位匹配', podcast: '适合播客制作、内容音频化与声音克隆',
  photo: '适合电商修图、老照片修复与人像精修', ppt: '适合工作汇报、产品介绍与培训课件',
  digitalhuman: '适合数字人主播、客服与批量视频生产', input: '适合移动端高效输入与快速回复',
  gaming: '适合游戏开发、NPC 设计与玩家运营', health: '适合健康咨询、慢病管理与心理支持',
  legal: '适合合同审查、法律检索与文书起草', finance: '适合投研分析、财报解读与理财规划',
  weather: '适合出行安排、户外决策与生活提醒', niche: '适合垂直行业场景与专业小众需求',
};

/* ---------- tag → 功能补充句（英文） ---------- */
const TAG_FEAT_EN = {
  '多模态': 'supports multimodal input across text, images, and audio', '全模态': 'handles text, images, audio, and video in one pipeline',
  '对话': 'keeps multi-turn conversations with long context memory', '聊天': 'keeps multi-turn conversations with long context memory',
  '写作': 'excels at long-form drafting, polishing, and rewriting', '长文': 'handles whole-article generation and rewriting coherently',
  '长文本': 'reads and summarizes very long documents', '长上下文': 'accepts very long context for whole books or codebases',
  '润色': 'fine-tunes grammar, tone, and readability', '改写': 'rewrites style while preserving the original meaning',
  '总结': 'extracts key points and produces clean summaries', '摘要': 'extracts key points and produces clean summaries',
  '代码': 'generates, explains, and refactors code', '编程': 'generates, explains, and refactors code',
  '全栈': 'covers the full front-end to back-end stack', '补全': 'provides inline code completion as you type',
  '开发': 'built for day-to-day software engineering workflows', '开发者': 'built for developer collaboration and tooling',
  'ide': 'plugs into your existing IDE', 'vscode': 'plugs straight into VS Code',
  'cli': 'offers a command-line interface for scripts and pipelines', '终端': 'offers a terminal interface for scripts and pipelines',
  '结对': 'works alongside you as a pair programmer', '代码搜索': 'searches code semantically across repositories',
  '开源': 'is open source and can be self-hosted', '本地': 'runs locally so sensitive data never leaves your machine',
  '免费': 'has a usable free tier', '国产': 'is built by a Chinese team with strong local-language support',
  '中文': 'handles Chinese input and output especially well', '英语': 'handles English reliably', '英文': 'handles English reliably',
  '多语言': 'supports multiple input and output languages', '双语': 'translates naturally between Chinese and English',
  '多模型': 'lets you compare answers across several models', '联网': 'searches the web and cites verifiable sources',
  '深度研究': 'runs multi-round web research and returns structured reports', '引用': 'answers with clickable source links',
  '答案': 'returns conclusions instead of a wall of links', '推理': 'reasoning across multiple steps for complex problems',
  'agent': 'plans steps autonomously and calls external tools', '代理': 'plans steps autonomously and calls external tools',
  '智能体': 'lets you define roles and goals for your own agent', '自动化': 'automates repetitive workflows',
  '工作流': 'builds reusable multi-step workflows', '任务': 'queues and schedules batch tasks',
  '编排': 'coordinates multiple agents and roles', '知识库': 'answers from your own knowledge base',
  '协作': 'supports real-time collaboration and comments', '团队': 'provides team spaces and permission control',
  '插件': 'has a rich plugin and integration ecosystem', '社区': 'has an active community with plenty of tutorials',
  '无代码': 'builds without writing a single line of code', '零代码': 'builds without writing a single line of code',
  '低代码': 'configures visually while staying controllable', '模板': 'ships with many ready-to-use templates',
  'seo': 'is optimized specifically for search engines', '营销': 'targets marketing copy and growth work',
  '文案': 'writes marketing copy and sharpens selling points', '社媒': 'produces short content tailored for social platforms',
  '广告': 'generates and tests ad creative in bulk', '电商': 'fits e-commerce product pages and listings',
  '销售': 'supports sales outreach and lead follow-up', '博客': 'writes long-form blog posts and columns',
  '品牌': 'learns your brand voice and keeps tone consistent', 'logo': 'generates logos and brand visual assets',
  '设计': 'targets visual design and brand graphics', 'ui': 'generates interface mockups and component specs',
  '原型': 'produces clickable prototypes fast', '线框图': 'produces well-structured wireframes',
  '配色': 'suggests complete color palettes', '海报': 'suits poster and marketing visual production',
  '图像': 'excels at image generation and stylization', '绘画': 'excels at image generation and stylization',
  '文生图': 'generates images from a text prompt', '图转图': 'recreates images you upload',
  '商品图': 'handles batch product photography', '艺术': 'renders artistic styles with real character',
  '视频': 'handles video generation, editing, and post-production', '短视频': 'produces short-form video quickly',
  '文转视频': 'turns a text prompt into a video', '转视频': 'turns existing footage into a video',
  '剪辑': 'provides smart editing and auto-captions', '字幕': 'generates and corrects subtitles automatically',
  '动画': 'renders animation styles convincingly', '配音': 'synthesizes natural-sounding voiceover',
  'tts': 'turns text into spoken audio', '语音': 'handles both speech recognition and synthesis',
  'asr': 'transcribes recordings into text', '声音': 'lets you pick tone and speaking style',
  '克隆': 'clones voices while keeping the original character', '语音克隆': 'clones voices with high fidelity',
  '口型': 'syncs lip movement with the audio', '变声': 'offers multiple voice-changing effects',
  '音乐': 'generates music with style control', '作曲': 'composes full tracks by mood and style',
  '配乐': 'scores video and game footage to match', '背景音乐': 'provides background music in many styles',
  '音频': 'covers audio editing, cleanup, and mastering', '降噪': 'cleans up background noise effectively',
  '录音': 'handles recording and post-production', '播客': 'targets podcast production and audio distribution',
  '搜索': 'answers with sources attached', '答案式': 'gives a direct conclusion',
  '浏览器': 'brings AI assistance into the browser', 'web': 'analyzes and summarizes web page content',
  '剪藏': 'clips and reorganizes web content', '翻译': 'translates across languages and full documents',
  '会议': 'focuses on meeting capture and organization', '笔记': 'turns meetings into structured notes',
  '转录': 'transcribes audio and video into text', '日程': 'extracts and manages meeting follow-ups',
  '文档': 'focused on document processing and organization', '邮件': 'drafts and sends email campaigns',
  '表格': 'handles spreadsheet data and draws conclusions', 'ppt': 'produces complete slide decks fast',
  'slides': 'produces complete slide decks fast', '演示': 'suits reports and product walkthroughs',
  '简历': 'optimizes resumes for job applications', '求职': 'supports every step of a job hunt',
  '面试': 'simulates interviews and suggests improvements', 'ats': 'helps resumes pass applicant tracking systems',
  '匹配': 'scores how well a resume matches a role', '教育': 'built for learning and teaching',
  '学习': 'suits self-directed learning and revision', '论文': 'supports paper search, review, and writing',
  '学术': 'supports academic writing and research work', '文献': 'searches and organizes academic literature',
  '研究': 'suits deep research and analysis', '科研': 'supports academic papers and lab research',
  '数据': 'cleans, analyzes, and visualizes data', '分析': 'surfaces insights and conclusions',
  '可视化': 'turns data into charts and dashboards', '看板': 'presents data and analysis on a board',
  'csv': 'imports and exports spreadsheet data', 'sql': 'turns natural language into SQL queries',
  'bi': 'builds business reports and metric dashboards', '财务': 'handles financial data and reporting',
  '财报': 'breaks down earnings reports and research notes', '研报': 'breaks down earnings reports and research notes',
  '健康': 'supports health management and medical assistance', '医疗': 'offers medical knowledge lookup and decision support',
  '心理': 'provides emotional support and mental wellbeing tools', '问诊': 'organizes symptoms and suggests next steps',
  '医生': 'serves as a reference aid for clinicians', '法律': 'targets legal documents and compliance review',
  '合同': 'reviews contract clauses and flags risks', '文书': 'drafts and polishes legal documents',
  '合规': 'keeps content and data compliance in view', '金融': 'targets financial analysis and investment research',
  '投资': 'supports investment research and risk assessment', '量化': 'supports quantitative modeling and backtesting',
  '天气': 'gives accurate forecasts and daily advice', '3d': 'generates and exports 3D models',
  '文转3d': 'generates 3D models from text prompts', '图转3d': 'rebuilds 3D models from photos',
  '2d3d': 'converts 2D assets into 3D scenes', '建模': 'produces editable 3D models',
  '室内': 'targets indoor space design and furnishing', '世界模型': 'models 3D environments and physical rules',
  '空间智能': 'understands and generates three-dimensional space', 'npc': 'gives game characters smart dialogue and behavior',
  '游戏': 'targets game development and player experience', '数字人': 'creates digital-human avatars and talking-head video',
  '数字分身': 'creates a digital twin that speaks for you', '角色': 'sets persona and speaking style',
  '故事': 'excels at storytelling and plot design', '小说': 'excels at long-form narrative and character work',
  '输入法': 'works as a smart keyboard on mobile', '手机': 'available on mobile',
  '无广告': 'has a clean, ad-free interface', '隐私': 'puts a strong emphasis on privacy and data safety',
  '准确': 'delivers accurate and consistent output', '商用': 'offers commercial licensing for client work',
  '高性能': 'delivers fast inference and good concurrency', '批量': 'handles batch processing at scale',
  '应用': 'ships as a ready-to-use product', '智能': 'understands intent and acts on its own',
  '助手': 'positioned as a general-purpose daily assistant', '通用': 'covers a broad range of everyday tasks',
  '工具': 'provides focused utilities that just work', '知识': 'includes a built-in knowledge base and learning material',
  '引擎': 'works as an engine other apps can call', '计算': 'provides compute for demanding workloads',
  '平台': 'is a full platform with its own ecosystem', '空间': 'targets spatial computing and 3D scenes',
  '录入': 'captures and structures content for you', '训练': 'can be used for model training and fine-tuning',
  '模型': 'provides the model itself for training and deployment',
};

/* ---------- 分类 → 适用场景句（英文） ---------- */
const CAT_SCENE_EN = {
  chat: 'suited for everyday Q&A, study help, and organizing work references',
  writing: 'suited for content drafting, email writing, and copy production',
  image: 'suited for visual assets, cover art, and concept design',
  video: 'suited for short-form video, ad creative, and product demos',
  audio: 'suited for scoring, voice work, and audio post-production',
  code: 'suited for day-to-day coding, refactoring, and learning frameworks',
  design: 'suited for interface design, brand visuals, and prototyping',
  agent: 'suited for automating complex tasks and orchestrating workflows',
  opensource: 'suited to self-hosting and building private AI capability',
  office: 'suited to everyday docs, spreadsheets, and slide decks',
  search: 'suited for research, verification, and quick answers',
  browser: 'suited for deep reading, aggregation, and web automation',
  translate: 'suited for cross-language work, reading, and localization',
  edu: 'suited for self-study, language practice, and exam prep',
  data: 'suited for business analysis, reporting, and data insight',
  marketing: 'suited for social, email campaigns, and ad creative',
  '3d': 'suited for game assets, product modeling, and spatial viz',
  world: 'suited for simulation research, robot training, and scene generation',
  research: 'suited for literature review, lab support, and paper writing',
  meeting: 'suited for meeting capture, interview notes, and knowledge work',
  resume: 'suited for resume polish, job prep, and role matching',
  podcast: 'suited for podcast production, audio content, and voice cloning',
  photo: 'suited for e-commerce retouching, photo repair, and portraits',
  ppt: 'suited for reports, product intros, and training decks',
  digitalhuman: 'suited for digital presenters, support, and scaled video',
  input: 'suited to fast typing and quick replies on mobile',
  gaming: 'suited for game development, NPC design, and player ops',
  health: 'suited for health questions, chronic care, and mental support',
  legal: 'suited for contract review, legal research, and drafting',
  finance: 'suited for investment research, earnings, and financial planning',
  weather: 'suited for travel planning, outdoor decisions, and daily advice',
  niche: 'suited to vertical industry and specialized professional needs',
};

/* ---------- 工具函数 ---------- */
function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0; return Math.abs(h); }
function stripEnd(s) { return String(s || '').replace(/[。.，,；;、\s]+$/, ''); }
function pickFeatures(tags, map, seed, n) {
  const uniq = [...new Set((tags || []).filter(t => map[t]).map(t => map[t]))];
  if (!uniq.length) return [];
  const start = hash(seed) % uniq.length;
  const out = [];
  for (let i = 0; i < Math.min(n, uniq.length); i++) out.push(uniq[(start + i) % uniq.length]);
  return out;
}

/* ---------- 扩写：中文 ---------- */
function expandZh(tool) {
  const desc = stripEnd(tool.desc);
  const feats = pickFeatures(tool.tags, TAG_FEAT_ZH, tool.name, 2);
  const scene = CAT_SCENE_ZH[tool.category] || CAT_SCENE_ZH.niche;
  const v = hash(tool.name + 'v') % 6;
  const fp = feats.join('，');
  let out;
  if (v === 0) out = feats.length ? `${desc}，${fp}，${scene}。` : `${desc}，${scene}。`;
  else if (v === 1) out = feats.length ? `${desc}。${fp}，${scene}。` : `${desc}。${scene}。`;
  else if (v === 2) out = feats.length ? `${desc}；${fp}，${scene}。` : `${desc}；${scene}。`;
  else if (v === 3) out = feats.length ? `${desc}——${fp}，${scene}。` : `${desc}——${scene}。`;
  else if (v === 4) out = feats.length ? `${fp}，${scene}。${desc}。` : `${scene}。${desc}。`;
  else out = feats.length ? `${desc}，${scene}，${fp}。` : `${desc}，${scene}。`;
  if (out.length > 78 && feats.length > 1) out = v === 4 ? `${feats[0]}，${scene}。${desc}。` : `${desc}，${feats[0]}，${scene}。`;
  if (out.length > 78) out = v === 4 ? `${scene}。${desc}。` : `${desc}，${scene}。`;
  return out;
}

/* ---------- 扩写：英文（不放变体开头，避免缺主语） ---------- */
function expandEn(tool) {
  const desc = stripEnd(tool.descEn);
  const feats = pickFeatures(tool.tags, TAG_FEAT_EN, tool.name + 'en', 2);
  const scene = CAT_SCENE_EN[tool.category] || CAT_SCENE_EN.niche;
  const v = hash(tool.name + 've') % 5;
  const fp = feats.join(', ');
  let out;
  if (v === 0) out = feats.length ? `${desc}, ${fp}, ${scene}.` : `${desc}, ${scene}.`;
  else if (v === 1) out = feats.length ? `${desc}. ${fp}, ${scene}.` : `${desc}. ${scene}.`;
  else if (v === 2) out = feats.length ? `${desc}; ${fp}, ${scene}.` : `${desc}; ${scene}.`;
  else if (v === 3) out = feats.length ? `${desc} — ${fp}, ${scene}.` : `${desc} — ${scene}.`;
  else out = feats.length ? `${desc}, ${scene}, ${fp}.` : `${desc}, ${scene}.`;
  if (out.length > 190 && feats.length > 1) out = `${desc}, ${feats[0]}, ${scene}.`;
  if (out.length > 190) out = `${desc}, ${scene}.`;
  return out;
}

/* ---------- 1. 取 git HEAD 里的原始 data.js ---------- */
let original;
try {
  original = execSync('git show HEAD:data.js', { cwd: ROOT, encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 });
  console.log('已从 git HEAD 取原始 data.js');
} catch (e) {
  original = fs.readFileSync(DATA, 'utf8');
  console.log('⚠️ 无法读 git HEAD，改用当前文件');
}

/* ---------- 2. 解析工具 ---------- */
const lines = original.split(/\r?\n/);
const toolLineRe = /^\s*\{\s*name:\s*"([^"]+)"[\s\S]*?category:\s*"([^"]+)"[\s\S]*$/;
const tools = [];
for (let i = 0; i < lines.length; i++) {
  const m = toolLineRe.exec(lines[i]);
  if (!m) continue;
  const line = lines[i];
  tools.push({
    name: m[1], category: m[2],
    desc: (line.match(/desc:\s*"([^"]*)"/) || [, ''])[1],
    descEn: (line.match(/descEn:\s*"([^"]*)"/) || [, ''])[1],
    url: (line.match(/url:\s*"([^"]*)"/) || [, ''])[1],
    tags: ((line.match(/tags:\s*\[([^\]]*)\]/) || [, ''])[1].split(',').map(s => s.trim().replace(/^"|"$/g, '')).filter(Boolean)),
    srcLine: i,
  });
}
console.log('原始工具:', tools.length);

/* ---------- 3. 去重：同名 + 同分类 ---------- */
const groups = new Map();
for (const t of tools) {
  const k = t.name + '||' + t.category;
  if (!groups.has(k)) groups.set(k, []);
  groups.get(k).push(t);
}
function quality(e) {
  const urlPenalty = (e.url.match(/[?&#]/g) || []).length * 10;
  const trailing = /\/$/.test(e.url) ? 3 : 0;
  return e.desc.length * 3 + e.descEn.length + Math.min(e.url.length, 40) - urlPenalty - trailing;
}
const keepSet = new Set();
let removed = 0;
for (const [, list] of groups) {
  const sorted = [...list].sort((a, b) => quality(b) - quality(a));
  keepSet.add(sorted[0].srcLine);
  removed += sorted.length - 1;
}
const deduped = tools.filter(t => keepSet.has(t.srcLine));
console.log('去重后:', deduped.length, '(删除', removed, ')');

/* ---------- 4. 写回：保留分类注释行，工具行统一格式 ---------- */
const bySrc = new Map(deduped.map(t => [t.srcLine, t]));
const out = [];
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (!toolLineRe.test(line)) { out.push(line); continue; }
  const t = bySrc.get(i);
  if (!t) continue;
  const d = expandZh(t);
  const e = expandEn(t);
  out.push(`  { name: "${t.name}", desc: "${d}", descEn: "${e}", url: "${t.url}", category: "${t.category}", tags: [${t.tags.map(x => `"${x}"`).join(',')}] },`);
}
fs.writeFileSync(DATA, out.join('\r\n'), 'utf8');

/* ---------- 5. 复检 ---------- */
const src2 = fs.readFileSync(DATA, 'utf8');
const { TOOLS } = new Function('module', 'exports', src2 + '\nreturn { TOOLS };')({}, {});
const lens = TOOLS.map(t => t.desc.length).sort((a, b) => a - b);
const lensEn = TOOLS.map(t => t.descEn.length).sort((a, b) => a - b);
console.log('\n中文 desc: min', lens[0], '| median', lens[Math.floor(lens.length / 2)], '| max', lens[lens.length - 1]);
console.log('英文 desc: min', lensEn[0], '| median', lensEn[Math.floor(lensEn.length / 2)], '| max', lensEn[lens.length - 1]);
console.log('中文描述总字数:', TOOLS.reduce((s, t) => s + t.desc.length, 0));
console.log('唯一中文描述:', new Set(TOOLS.map(t => t.desc)).size, '/', TOOLS.length);
console.log('唯一英文描述:', new Set(TOOLS.map(t => t.descEn)).size, '/', TOOLS.length);
console.log('U+FFFD:', (src2.match(/\uFFFD/g) || []).length);
console.log('工具行数:', TOOLS.length);
const shortZh = TOOLS.filter(t => t.desc.length < 32);
console.log('中文 <32 字的:', shortZh.length, shortZh.slice(0, 5).map(t => `${t.name}(${t.desc.length})`).join(', '));
console.log('\n--- 样例 ---');
[0, 60, 200, 380, 531].forEach(i => { const t = TOOLS[i]; if (t) console.log(`\n[${t.name} / ${t.category}]\n  ${t.desc}\n  EN: ${t.descEn}`); });
