/* ============================================================
 * AI Nav · 分类独立页生成器 (v29)
 * 为 32 个分类各生成 /cat/<catId>.html —— 真实落地页（不是 ?cat= 伪 URL）
 * 每页 600-900 字：分类介绍 + 工具列表 + 场景 + 注意事项 + 相关分类 + FAQ
 * ============================================================ */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const dataSrc = fs.readFileSync(path.join(ROOT, 'data.js'), 'utf8');
const { CATEGORIES, TOOLS } = new Function('module', 'exports', dataSrc + '\nreturn { CATEGORIES, TOOLS };')({}, {});

/* ---------- 分类英文名（与 i18n.js CAT_EN 一致） ---------- */
const CAT_EN = {
  chat: 'AI Chat', writing: 'Text / Writing', image: 'Image Generation', video: 'Video Generation',
  audio: 'Audio / Music', code: 'Code Development', design: 'Design / UI', agent: 'AI Agents',
  opensource: 'Open-source Models', office: 'Office Productivity', search: 'AI Search',
  browser: 'AI Browsers', translate: 'Translation', edu: 'Education', data: 'Data Analysis',
  marketing: 'Marketing / Business', '3d': '3D / Spatial', world: 'World Models',
  research: 'Research / Science', meeting: 'Meetings / Notes', resume: 'Resume / Recruiting',
  podcast: 'Podcast / Voice', photo: 'Photo Editing', ppt: 'PPT Creation',
  digitalhuman: 'AI Digital Human', input: 'AI Input Method', gaming: 'Gaming / Entertainment',
  health: 'Health / Medical', legal: 'Legal', finance: 'Finance', weather: 'Weather / Life',
  niche: 'Vertical / Niche',
};

/* ---------- 分类核心功能 / 场景 / 优势 / 不足（与 generate-tools.js 的 CAT_CONTENT 保持一致） ---------- */
const CAT_CONTENT = {
  chat: { features: ['多轮对话保持上下文', '支持文本/图片/文件多模态输入', '回答带引用来源可追溯', '可定制 System Prompt 调整回答风格'], scenarios: ['日常问答与知识查询', '工作学习中的资料整理', '代码 Bug 调试与解释', '邮件、文档起草'], pros: ['通用问题回答质量稳定', '支持中文且理解本土化场景', '多数有免费档可日常使用'], cons: ['长上下文处理能力差异大', '部分工具联网能力有限', '专业领域回答需自己验证'] },
  writing: { features: ['长文连贯写作与改写', '多种风格切换（学术/营销/口语）', 'SEO 关键词自动布局', '多语言翻译与本地化'], scenarios: ['公众号/博客文章写作', '商业邮件与提案', '学术论文初稿与润色', '跨境电商 listing 优化'], pros: ['节省初稿写作时间', '批量产出能力是人工 5-10 倍'], cons: ['生成内容需要人工二次校审', '纯模板化输出容易被读者识别为"AI 味"'] },
  image: { features: ['文生图、图生图、图生图变体', '多种艺术风格（写实/插画/水墨/3D）', '高分辨率输出与细节优化', '局部重绘与扩图能力'], scenarios: ['社交媒体配图与海报', '产品概念图与电商主图', '游戏/动画角色与场景', '品牌素材与营销视觉'], pros: ['创意实现门槛大幅降低', '多种模型可选适应不同风格'], cons: ['版权归属与商用授权需看清', '人像细节仍可能"翻车"'] },
  video: { features: ['文生视频、图生视频', '视频时长从 5 秒到 60 秒', '镜头运动与场景控制', '音画同步生成'], scenarios: ['短视频内容创作', '广告 demo 与产品演示', '动画短片与故事板', '电商商品展示视频'], pros: ['视频制作成本降到极低', '无需专业设备与团队'], cons: ['长视频连贯性仍是挑战', '细节控制需要多次生成筛选'] },
  audio: { features: ['AI 作曲与编曲', '人声克隆与合成', '语音转文字（STT）', '多语种 TTS 高保真'], scenarios: ['短视频配音', '有声书与播客制作', '音乐 demo 与灵感', '会议录音转写'], pros: ['专业级音乐制作门槛降低', '人声克隆大幅降低配音成本'], cons: ['商用授权与版权边界需注意', '中文歌唱合成质量仍参差'] },
  code: { features: ['代码自动补全与生成', 'Bug 诊断与修复建议', '跨文件上下文理解', '测试用例自动生成'], scenarios: ['日常开发的效率提升', '新语言/框架的快速学习', '遗留代码理解与重构', '单元测试与文档生成'], pros: ['主流 IDE 集成度高', '对个人/小团队免费方案丰富'], cons: ['复杂业务逻辑仍需人工设计', '生成的代码需要严格 review'] },
  design: { features: ['UI/UX 自动生成', 'Figma 插件与设计 token', '品牌视觉一致性管理', 'AI 配图与素材生成'], scenarios: ['产品原型设计', '运营活动页快速产出', '设计系统维护', '品牌资产批量管理'], pros: ['设计资产复用率大幅提升', '非设计师也能产出可用稿'], cons: ['设计审美仍需要专业判断', '品牌一致性需要人工把关'] },
  agent: { features: ['自主任务规划与执行', '多工具调用与 API 集成', '长期记忆与上下文管理', '多 Agent 协作与角色分工'], scenarios: ['复杂研究任务的自动化', '数据处理 pipeline', '个人/团队数字员工', '端到端业务流程'], pros: ['能完成过去需要多步手动的工作', '可定制业务专属 Agent'], cons: ['执行稳定性需要监控', '成本（API 调用）可能很高'] },
  opensource: { features: ['开源大模型权重下载', '本地部署与微调', '推理性能优化', '社区支持与文档'], scenarios: ['企业自建 AI 能力', '数据隐私敏感场景', '学术研究', '定制化 AI 产品'], pros: ['数据完全自主可控', '无 API 调用成本'], cons: ['部署与运维需要技术能力', '硬件成本（GPU）不低'] },
  office: { features: ['文档自动生成与润色', '表格数据处理与分析', 'PPT 大纲与排版', '会议总结与待办提取'], scenarios: ['周报/月报快速产出', '市场调研报告整理', '产品需求文档撰写', '团队会议效率提升'], pros: ['与办公套件深度集成', '企业协作场景友好'], cons: ['高级功能需企业版订阅', '个性化定制能力有限'] },
  search: { features: ['AI 答案引擎带引用', '实时联网搜索', '多源信息整合', '追问与对话深入'], scenarios: ['调研报告快速整合', '技术问题查询', '市场信息追踪', '学术资料检索'], pros: ['比传统搜索更省时间', '答案可直接引用'], cons: ['答案准确性仍需人工核对', '部分专业领域覆盖不全'] },
  browser: { features: ['AI 浏览器助手', '网页内容自动总结', '跨标签页信息整合', '自动化操作执行'], scenarios: ['深度阅读与研究', '在线表单自动填写', '信息聚合与监控', '日常浏览效率提升'], pros: ['重构传统浏览器体验', '适合重度信息消费用户'], cons: ['订阅费用较高', '部分功能依赖特定浏览器生态'] },
  translate: { features: ['多语种高质量翻译', '文档整篇翻译保留格式', '术语库与品牌一致性', '字幕与音视频翻译'], scenarios: ['跨境业务文档翻译', '学术论文翻译', '网站与产品本地化', '视频字幕与配音'], pros: ['专业级翻译质量可替代人工初稿', '批量翻译成本极低'], cons: ['文学类翻译仍需人工润色', '小语种质量差异大'] },
  edu: { features: ['个性化学习路径', 'AI 答疑与作业辅导', '知识点智能拆解', '外语对话练习'], scenarios: ['K12 课后辅导', '语言学习', '职业技能提升', '考试备考'], pros: ['随时可用的"私教"体验', '因材施教成为可能'], cons: ['不能完全替代真人教师', '需要家长监督避免作弊'] },
  data: { features: ['自然语言查询数据', '自动生成可视化图表', '数据清洗与转换', '报告与洞察自动输出'], scenarios: ['业务报表自动化', '市场数据分析', '用户行为研究', '数据驱动决策'], pros: ['降低非技术人员用数门槛', '大幅缩短报表产出时间'], cons: ['对数据质量依赖高', '复杂分析仍需数据团队'] },
  marketing: { features: ['营销文案批量生成', '多渠道内容适配', 'A/B 测试素材产出', '用户画像与人群分析'], scenarios: ['社媒内容运营', '邮件营销自动化', '广告投放素材', '品牌内容生产'], pros: ['内容产出效率 5-10 倍提升', '数据驱动创意迭代'], cons: ['创意上限仍依赖人', '过度依赖易陷入"AI 味"'] },
  '3d': { features: ['文生 3D 模型', '图生 3D 与重建', '材质与纹理生成', '动画与骨骼绑定'], scenarios: ['游戏资产快速原型', '产品 3D 展示', '建筑可视化', 'AR/VR 内容生产'], pros: ['3D 资产制作门槛大幅降低', '小团队也能产出 3D 内容'], cons: ['精细模型仍需专业软件后处理', '模型拓扑与面数质量参差'] },
  world: { features: ['世界模型仿真与生成', '3D 场景理解', '物理规则预测', '视频预测与生成'], scenarios: ['自动驾驶仿真', '机器人训练环境', '游戏关卡设计', '影视特效预览'], pros: ['前沿研究方向', '长期对多个行业有颠覆潜力'], cons: ['技术尚不成熟，落地场景有限', '计算资源需求大'] },
  research: { features: ['学术论文检索与总结', '实验设计辅助', '文献综述自动生成', '数据可视化'], scenarios: ['学术研究文献调研', '课题申报书撰写', '实验结果分析', '论文写作与润色'], pros: ['大幅缩短文献调研时间', '跨学科知识整合能力强'], cons: ['答案需严格核对原文', '专业术语翻译偶有偏差'] },
  meeting: { features: ['实时语音转文字', '自动总结与待办', '发言人区分', '多语言翻译'], scenarios: ['团队会议记录', '客户访谈整理', '讲座/课程笔记', '播客文字稿'], pros: ['会议后整理时间从 1 小时压到 5 分钟', '多人会议发言人区分准确'], cons: ['口音与背景噪音影响识别', '专有名词偶有错误'] },
  resume: { features: ['AI 简历生成与润色', 'JD 匹配度评分', '面试问题预测', '求职信写作'], scenarios: ['应届毕业生求职', '职场转型简历优化', '外企英文简历', '求职信定制'], pros: ['快速产出多版本简历', 'JD 关键词自动对齐'], cons: ['内容真实性需要自己把关', '模板化输出易千篇一律'] },
  podcast: { features: ['AI 播客生成（双人对话形式）', '文本转语音自然度', '背景音乐与音效', '多语种播客'], scenarios: ['个人品牌播客', '知识内容音频化', '营销内容分发', '教育内容制作'], pros: ['无需录音设备即可产出播客', '内容产出效率高'], cons: ['深度访谈仍需真人', 'AI 主持识别度高'] },
  photo: { features: ['一键智能修图', '背景去除与替换', '人像精修与美颜', '老照片修复与上色'], scenarios: ['电商产品图处理', '社交媒体图片优化', '个人照片美化', '老照片档案修复'], pros: ['大幅减少手动修图时间', '批量处理能力突出'], cons: ['复杂场景仍需专业软件', '风格化处理需付费'] },
  ppt: { features: ['大纲自动生成 PPT', '智能配图与排版', '模板与品牌一致性', '导出 PDF/PPTX'], scenarios: ['工作汇报 PPT', '产品介绍材料', '培训课件', '毕业答辩'], pros: ['从大纲到成品 5 分钟', '模板质量高且可商用'], cons: ['创意设计仍弱于专业设计师', '复杂数据图表能力有限'] },
  digitalhuman: { features: ['数字人形象生成', '口型与表情同步', '多语种播报', '实时交互能力'], scenarios: ['短视频数字人主播', '客服数字员工', '培训讲师数字分身', '营销内容视频化'], pros: ['降低视频内容制作成本', '24/7 在线服务成为可能'], cons: ['深度表情仍不够自然', '数字人伦理与版权需关注'] },
  input: { features: ['AI 智能联想与纠错', '上下文相关推荐', '多语种输入', '专业术语优化'], scenarios: ['移动端高效输入', '商务邮件快速回复', '多语种混输', '专业写作场景'], pros: ['输入效率比传统输入法高 30%+', '专业场景优化好'], cons: ['隐私问题需关注', '长文本处理不如桌面端'] },
  gaming: { features: ['AI NPC 与剧情生成', '游戏资产自动产出', '玩家行为分析', '实时翻译与本地化'], scenarios: ['独立游戏开发', 'MMO 运营内容生成', '玩家社区运营', '游戏客服'], pros: ['降低中小游戏团队开发成本', '为玩家提供个性化体验'], cons: ['核心玩法仍需专业设计', '过度 AI 可能影响游戏品质'] },
  health: { features: ['症状自查与初步建议', '健康知识科普', '用药提醒与记录', '心理健康支持'], scenarios: ['日常健康咨询', '慢病管理辅助', '心理健康疏导', '健康知识学习'], pros: ['降低医疗资源门槛', '24/7 可用的健康咨询'], cons: ['不能替代专业医生诊断', '医疗建议需严格审核'] },
  legal: { features: ['合同条款审查', '法律文献检索', '案件初步分析', '法律文书起草'], scenarios: ['中小企业合同审查', '法律研究辅助', '法律文书初稿', '法律咨询预筛'], pros: ['降低基础法律服务成本', '法律知识民主化'], cons: ['不能替代执业律师', '司法管辖区差异需注意'] },
  finance: { features: ['AI 投顾与资产配置', '财报自动分析', '市场资讯整合', '风险评估'], scenarios: ['个人理财规划', '股票研究分析', '企业财务分析', '保险方案对比'], pros: ['降低专业理财服务门槛', '信息整合效率高'], cons: ['投资建议不构成投资建议', '需自行承担投资风险'] },
  weather: { features: ['精准天气预报', '生活指数建议', '极端天气预警', '出行规划'], scenarios: ['日常出行参考', '户外活动规划', '农业生产决策', '应急响应'], pros: ['AI 加持预测更精准', '生活化建议更贴心'], cons: ['极端天气仍需关注官方预警', '区域性准确度有差异'] },
  niche: { features: ['垂直领域专业能力', '细分场景深度优化', '专业数据集成', '行业工作流适配'], scenarios: ['特定行业 AI 应用', '小众专业需求', '定制化业务场景', '新场景探索'], pros: ['专业领域准确度更高', '更贴合实际工作流'], cons: ['用户量小，迭代慢', '通用性较弱'] },
};

/* ---------- 分类 → 相关深度文章 ---------- */
const CAT_ARTICLES = {
  code: [{ href: '../blog/ai-coding-assistant-comparison-2026.html', title: '2026 年 10 款 AI 编程助手深度对比：Cursor、Claude Code、Copilot、Windsurf、Codex 怎么选', desc: '从代码补全到全流程代理，10 款工具在代码库理解、跨文件重构、终端代理与成本上的真实差异' }],
  video: [{ href: '../blog/ai-video-generator-comparison-2026.html', title: '2026 年 AI 视频生成工具横评：Sora、Runway、可灵、Veo、Seedance 怎么选', desc: '10 款主流视频生成工具在画面质量、可用率、音画同步与成本上的实测对比' }],
  image: [{ href: '../blog/ai-image-generator-comparison-2026.html', title: '2026 年 AI 绘图工具横评：Midjourney、GPT Image、Stable Diffusion、即梦、Seedream 怎么选', desc: '审美、指令遵循、文字渲染、中文提示词、私有部署五个维度的横向评测' }],
  writing: [{ href: '../blog/best-ai-writing-tools-2026.html', title: '2026 年最值得关注的 10 个 AI 写作工具深度对比', desc: '长文连贯性、风格控制、中文适配、事实查证与定价的真实差异' }],
  chat: [{ href: '../blog/chatgpt-vs-claude-vs-gemini.html', title: 'ChatGPT vs Claude vs Gemini 真实使用体验对比（2026）', desc: '中文写作、代码能力、上下文、价格等 8 个维度的实测对比' }],
};
const DEFAULT_ARTICLES = [{ href: '../blog/free-ai-tools-list.html', title: '2026 年免费 AI 工具推荐清单（实测好用）', desc: '真正可用的免费档位、实际限制与不推荐的理由' }];

/* ---------- 工具函数 ---------- */
function slugify(name) {
  if (/^[\x00-\x7F]+$/.test(name)) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').substring(0, 80) || 'tool';
  }
  const hex = encodeURIComponent(name).replace(/%/g, '');
  return hex.substring(0, 40) || 'tool';
}
function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }

const CAT_DIR = path.join(ROOT, 'cat');
if (!fs.existsSync(CAT_DIR)) fs.mkdirSync(CAT_DIR, { recursive: true });

/* ---------- 主循环 ---------- */
let total = 0;
for (const cat of CATEGORIES) {
  const id = cat.id;
  const en = CAT_EN[id] || id;
  const cc = CAT_CONTENT[id] || CAT_CONTENT.niche;
  const tools = TOOLS.filter(t => t.category === id);
  const related = CATEGORIES.filter(c => c.id !== id).slice(0, 10);

  // 工具列表 HTML
  const toolItems = tools.map(t => {
    const slug = slugify(t.name);
    return `      <li class="ctool">
        <a href="../tools/${slug}.html" class="ctool-link">
          <span class="ctool-name">${esc(t.name)}</span>
          <span class="ctool-desc">${esc(t.desc)}</span>
        </a>
      </li>`;
  }).join('\n');

  const featureItems = cc.features.map(f => `<li>${esc(f)}</li>`).join('\n');
  const scenarioItems = cc.scenarios.map(s => `<li>${esc(s)}</li>`).join('\n');
  const prosItems = cc.pros.map(p => `<li>${esc(p)}</li>`).join('');
  const consItems = cc.cons.map(c => `<li>${esc(c)}</li>`).join('');
  const relatedItems = related.map(c => `<li><a href="./${c.id}.html" class="cyan">${esc(c.name)}</a></li>`).join('');
  const catArticles = CAT_ARTICLES[id] || DEFAULT_ARTICLES;
  const articleItems = catArticles.map(a => `<li><a href="${a.href}" class="cyan">${esc(a.title)}</a><br/><span class="muted">${esc(a.desc)}</span></li>`).join('\n');

  // FAQ 自动生成（基于分类 + 工具数 + 场景）
  const faqs = [
    { q: `有哪些好用的${cat.name}工具？`, a: `我们收录了 ${tools.length} 个${cat.name}类 AI 工具，覆盖${cc.scenarios.slice(0, 3).join('、')}等主要场景。每个工具都配了独立详情页，包含核心功能、适用场景、优缺点分析和 4 维评分，可以直接对比后再决定。` },
    { q: `${cat.name}工具怎么选？`, a: `建议先看具体场景匹配度：${cc.scenarios[0]}优先选${cc.features[0]}的工具；${cc.scenarios[1]}则更看重${cc.features[1] || cc.features[0]}。再结合价格档位与是否需要私有化部署（开源类工具适合数据敏感场景），基本能快速缩小到 2-3 个候选。` },
    { q: `免费好用的${cat.name}工具有推荐吗？`, a: `有。本目录收录的工具里相当一部分提供可用免费档，中文语境适配较好的国产工具大多无需付费即可完成基础任务。建议先用免费档跑通真实任务，再判断是否值得付费升级。` },
    { q: `用${cat.name}工具需要注意什么？`, a: `最常见的三点：${cc.cons.join('；')}。此外 AI 输出都需要人工复核，涉及版权与商用授权的场景务必看清各工具的服务条款。` },
  ];
  const faqItems = faqs.map(f => `
      <div class="faq-item">
        <h3>${esc(f.q)}</h3>
        <p>${esc(f.a)}</p>
      </div>`).join('');

  const introP1 = `${cat.name}是 AI Nav 32 个分类之一，目前收录了 ${tools.length} 个该方向的工具。${cc.features.join('、')}是这一类工具最常见的能力构成。`;
  const introP2 = `我们把这些工具按实际使用场景做了梳理：${cc.scenarios.join('、')}，都是这个方向里最典型的需求。下面的每个工具都配有独立详情页，写清了它的核心功能、适用场景、优缺点，以及和其他同类工具的横向对比。`;

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(cat.name)}工具推荐（${tools.length} 个） - ${esc(en)} · AI Nav</title>
<meta name="description" content="${esc(`${tools.length} 个${cat.name} AI 工具推荐与对比。${cc.features.join('、')}。`)}" />
<meta name="keywords" content="${esc([cat.name, en, 'AI工具', 'AI工具推荐', ...cc.scenarios.slice(0, 3)].join(','))}" />
<meta name="author" content="AI Nav 编辑团队" />
<meta property="og:title" content="${esc(cat.name)}工具推荐（${tools.length} 个）" />
<meta property="og:description" content="${esc(cc.features.join('、'))}" />
<meta property="og:type" content="article" />
<meta property="og:url" content="https://aitools-nav.xyz/cat/${id}.html" />
<meta name="robots" content="index, follow" />
<link rel="canonical" href="https://aitools-nav.xyz/cat/${id}.html" />
<link rel="icon" type="image/svg+xml" href="../logo.svg?v=30">
<!-- Google tag (gtag.js) -->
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
<style>
:root { --bg:#0b0d12; --fg:#e8eaf0; --muted:#8a8fa3; --card:#141821; --border:#252a36; --accent:#5b8cff; --cyan:#5b8cff; --good:#4ade80; }
* { box-sizing: border-box; }
body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; background: var(--bg); color: var(--fg); line-height: 1.7; }
.container { max-width: 860px; margin: 0 auto; padding: 24px 20px 60px; }
.breadcrumb { font-size: 13px; color: var(--muted); margin-bottom: 14px; }
.breadcrumb a { color: var(--cyan); text-decoration: none; }
.breadcrumb a:hover { text-decoration: underline; }
.cat-hero { background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 26px 30px; margin-bottom: 26px; }
.cat-emoji { font-size: 34px; line-height: 1; }
.cat-hero h1 { margin: 8px 0 6px; font-size: 30px; line-height: 1.25; }
.cat-en { color: var(--cyan); font-size: 15px; font-weight: 500; }
.cat-count { display: inline-block; margin-top: 12px; padding: 4px 12px; border-radius: 14px; background: rgba(91,140,255,.14); color: var(--cyan); font-size: 13px; font-weight: 600; }
h2 { font-size: 22px; margin: 34px 0 10px; padding-top: 10px; border-top: 1px solid var(--border); }
h3 { font-size: 16px; margin: 0 0 6px; }
p { margin: 10px 0; }
a { color: var(--cyan); text-decoration: none; }
a:hover { text-decoration: underline; }
ul { padding-left: 22px; }
li { margin: 5px 0; }
.ctool-list { list-style: none; margin: 16px 0 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 10px; }
.ctool { margin: 0; padding: 0; }
.ctool-link { display: flex; flex-direction: column; gap: 5px; padding: 13px 16px; background: var(--card); border: 1px solid var(--border); border-radius: 8px; text-decoration: none; transition: border-color .15s, background .15s; }
.ctool-link:hover { border-color: var(--cyan); background: #171c26; }
.ctool-name { color: var(--cyan); font-weight: 600; font-size: 14px; }
.ctool-desc { color: var(--muted); font-size: 13px; line-height: 1.55; }
.pros-cons { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.pc { background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 16px 20px; }
.pc h3 { margin-bottom: 8px; }
.pc.good h3 { color: var(--good); }
.pc.warn h3 { color: #f87171; }
.pc ul { padding-left: 20px; margin: 0; }
.rel-list { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 8px; }
.rel-list li { margin: 0; padding: 0; }
.rel-list a { display: block; padding: 8px 12px; background: var(--card); border: 1px solid var(--border); border-radius: 6px; text-decoration: none; color: var(--fg); font-size: 13px; }
.rel-list a:hover { border-color: var(--cyan); color: var(--cyan); }
.faq-item { background: var(--card); border: 1px solid var(--border); border-radius: 8px; padding: 16px 20px; margin-bottom: 10px; }
.faq-item h3 { font-size: 15px; color: var(--fg); margin-bottom: 6px; }
.faq-item p { margin: 0; color: var(--muted); font-size: 14px; }
.cta { background: var(--card); border: 1px solid var(--border); border-left: 4px solid var(--cyan); padding: 18px 22px; border-radius: 0 6px 6px 0; margin: 28px 0; }
footer { margin-top: 56px; padding-top: 22px; border-top: 1px solid var(--border); color: var(--muted); font-size: 13px; }
footer a { color: var(--cyan); }
.ad-slot { margin: 36px auto 0; max-width: 860px; padding: 0 20px; min-height: 100px; }
@media (max-width: 640px) {
  .pros-cons { grid-template-columns: 1fr; }
  .cat-hero h1 { font-size: 23px; }
  .ctool-list { grid-template-columns: 1fr; }
  .rel-list { grid-template-columns: 1fr 1fr; }
}
</style>
</head>
<body>
<script>
  (adsbygoogle = window.adsbygoogle || []).push({
    google_ad_client: "ca-pub-6473783239192829",
    enable_page_level_ads: true
  });
</script>
<div class="container">
<div class="breadcrumb">
  <a href="../">AI Nav 首页</a> · <span>${esc(cat.name)}</span>
</div>

<div class="cat-hero">
  <div class="cat-emoji">${esc(cat.icon || '')}</div>
  <h1>${esc(cat.name)}工具推荐</h1>
  <div class="cat-en">${esc(en)} · AI Tools</div>
  <span class="cat-count">共 ${tools.length} 个工具</span>
</div>

<p>${esc(introP1)}</p>
<p>${esc(introP2)}</p>

<h2>核心能力构成</h2>
<ul>
${featureItems}
</ul>

<h2>适用场景</h2>
<ul>
${scenarioItems}
</ul>

<h2>全部 ${tools.length} 个${esc(cat.name)}工具</h2>
<p>点击任一工具可进入它的独立详情页，包含核心功能、适用场景、优缺点分析、4 维评分以及同类替代品对比。</p>
<ul class="ctool-list">
${toolItems}
</ul>

<h2>选型提示</h2>
<div class="pros-cons">
  <div class="pc good">
    <h3>✓ 主要优势</h3>
    <ul>${prosItems}</ul>
  </div>
  <div class="pc warn">
    <h3>△ 需要注意</h3>
    <ul>${consItems}</ul>
  </div>
</div>

<h2>常见问题</h2>
${faqItems}

<h2>相关深度文章</h2>
<ul class="rel-list">
${articleItems}
</ul>

<h2>相关分类</h2>
<ul class="rel-list">
${relatedItems}
</ul>

<div class="cta">
  <strong>还在挑？</strong><br/>
  回到 <a href="../">AI Nav 首页</a> 可用模糊搜索跨 32 个分类、500+ 个工具检索（中英文 / 拼音 / 缩写 / 关键词容错），也可以查看 <a href="../blog/best-ai-writing-tools-2026.html">深度评测文章</a> 获取选型思路。
</div>

<footer>
<p>本页由 AI Nav 编辑团队维护，收录 ${tools.length} 个${esc(cat.name)} AI 工具。工具信息来自官方公开资料与团队实测，如发现信息过时或想推荐遗漏的工具，欢迎 <a href="../about.html#contact">联系我们</a>。</p>
<p>© 2026 AI Nav · <a href="../">首页</a> · <a href="../about.html">关于我们</a> · <a href="../privacy.html">隐私政策</a></p>
</footer>
</div>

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
</body>
</html>
`;

  fs.writeFileSync(path.join(CAT_DIR, `${id}.html`), html, 'utf8');
  total++;
  console.log(`  ${id}.html  (${tools.length} 工具)`);
}
console.log(`\n✅ 生成 ${total} 个分类页 → cat/`);
