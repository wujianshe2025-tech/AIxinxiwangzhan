
import React, { useState, useEffect, useMemo } from 'react';
import ReactDOM from 'react-dom/client';
import { GoogleGenAI } from "@google/genai";

// --- Icons Helper ---
const Icon = ({ name, className = "" }: { name: string, className?: string }) => (
  <i className={`fa-solid fa-${name} ${className}`}></i>
);

// --- Types ---
type Page = 'home' | 'flash' | 'news' | 'forum' | 'lab';
type Lang = 'en' | 'zh';
type ThemeColor = 'cyan' | 'purple' | 'emerald' | 'orange';

interface NewsItem {
  id: number;
  title: string;
  summary: string;
  category: string;
  time: string;
  image?: string;
  readTime?: string;
}

interface ForumPost {
  id: number;
  author: string;
  title: string;
  content: string;
  likes: number;
  replies: number;
  tag: string;
  isTool?: boolean;
  timestamp: string;
}

// --- Translations & Data ---
const TRANSLATIONS = {
  en: {
    nav_home: 'Dashboard',
    nav_flash: 'Flash Feed',
    nav_news: 'Events',
    nav_forum: 'Community',
    nav_lab: 'The Lab',
    hero_pill: 'SYSTEM ONLINE: Gemini 2.5 & 3.0 Preview',
    hero_title_1: 'Intelligence',
    hero_title_2: 'Unleashed',
    hero_desc: 'The central node for AI breakthroughs. Track the latest models, discuss with the community, and test the future of intelligence in our real-time Lab.',
    btn_lab: 'Enter The Lab',
    btn_submit: 'Submit Tool',
    flash_title: 'Flash Feed',
    flash_live: 'LIVE',
    news_title: 'Global Coverage',
    news_read_story: 'Read Full Story',
    forum_title: 'Community Hub',
    forum_subtitle: 'Share your AI tools, prompts, and discoveries.',
    forum_btn_submit: 'Submit Post / Tool',
    forum_modal_title: 'Share with Community',
    forum_modal_submit: 'Publish Post',
    forum_top_tags: 'Trending Tags',
    forum_top_users: 'Top Contributors',
    lab_title: 'The Lab',
    lab_subtitle: 'Live Model Playground',
    lab_config: 'System Config',
    lab_prompt: 'Prompt Input',
    lab_run: 'Execute Run',
    lab_placeholder: "// Enter your prompt here...\n// Example: 'Write a python script to scrape stock data'",
    lab_status_idle: 'idle',
    lab_status_processing: 'processing',
    footer_text: '© 2025 AI Nexus. Powered by Google Gemini.',
    // Categories/Tags
    cat_model: 'Model Update',
    cat_policy: 'Policy',
    cat_hardware: 'Hardware',
    cat_opensource: 'Open Source',
    cat_research: 'Research',
    cat_deepdive: 'Deep Dive',
    cat_industry: 'Industry',
    cat_dev: 'Dev',
    cat_data: 'Data',
    tag_discussion: 'Discussion',
    tag_showcase: 'Showcase',
    tag_idea: 'Idea',
    tag_help: 'Dev Help',
  },
  zh: {
    nav_home: '控制台',
    nav_flash: '实时快讯',
    nav_news: '新闻事件',
    nav_forum: '极客社区',
    nav_lab: '实验室',
    hero_pill: '系统在线: Gemini 2.5 & 3.0 预览版',
    hero_title_1: '无限智能',
    hero_title_2: '触手可及',
    hero_desc: 'AI 突破的核心节点。追踪最新模型，与社区讨论，并在我们的实时实验室中测试智能的未来。',
    btn_lab: '进入实验室',
    btn_submit: '分享工具',
    flash_title: '实时快讯',
    flash_live: '直播中',
    news_title: '全球视野',
    news_read_story: '阅读全文',
    forum_title: '社区中心',
    forum_subtitle: '分享你的 AI 工具、提示词和发现。',
    forum_btn_submit: '发布帖子 / 工具',
    forum_modal_title: '分享到社区',
    forum_modal_submit: '发布帖子',
    forum_top_tags: '热门标签',
    forum_top_users: '活跃贡献者',
    lab_title: '实验室',
    lab_subtitle: '模型实时演练场',
    lab_config: '系统配置',
    lab_prompt: '提示词输入',
    lab_run: '执行运行',
    lab_placeholder: "// 在此输入您的提示词...\n// 例如：'写一个 Python 脚本来抓取股票数据'",
    lab_status_idle: '空闲',
    lab_status_processing: '处理中',
    footer_text: '© 2025 AI Nexus. 由 Google Gemini 驱动。',
    // Categories/Tags
    cat_model: '模型更新',
    cat_policy: '政策法规',
    cat_hardware: '硬件资讯',
    cat_opensource: '开源生态',
    cat_research: '前沿研究',
    cat_deepdive: '深度报道',
    cat_industry: '行业动态',
    cat_dev: '开发',
    cat_data: '数据',
    tag_discussion: '讨论',
    tag_showcase: '工具展示',
    tag_idea: '创意脑暴',
    tag_help: '开发求助',
  }
};

const MOCK_DATA = {
  en: {
    flash: [
      { id: 1, title: "Gemini 2.5 Released", summary: "Google announces the latest iteration of its multimodal model with enhanced reasoning capabilities.", category: "Model Update", time: "10 min ago" },
      { id: 2, title: "AI Regulation Summit", summary: "Global leaders gather in Geneva to discuss the future of AI safety protocols.", category: "Policy", time: "1 hour ago" },
      { id: 3, title: "New GPU Architecture", summary: "NVIDIA teases next-gen chips specifically optimized for transformer inference.", category: "Hardware", time: "2 hours ago" },
      { id: 4, title: "Open Source Win", summary: "Mistral releases a new 7B model that outperforms GPT-3.5 in coding benchmarks.", category: "Open Source", time: "3 hours ago" },
      { id: 5, title: "Quantum AI Breakthrough", summary: "Researchers demonstrate quantum advantage in training neural networks.", category: "Research", time: "5 hours ago" },
    ],
    news: [
      { id: 101, title: "The Rise of Agentic AI", summary: "Why 2025 is becoming the year of autonomous agents. We explore the transition from chatbots to actionable assistants.", category: "Deep Dive", time: "Today", readTime: "8 min read", image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=800&auto=format&fit=crop" },
      { id: 102, title: "Generative Video Revolution", summary: "From Veo to Sora, how video generation models are reshaping the film industry and content creation workflows.", category: "Industry", time: "Yesterday", readTime: "12 min read", image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop" },
      { id: 103, title: "Coding with Context", summary: "How 1M+ token context windows are changing the way software engineers interact with legacy codebases.", category: "Dev", time: "2 days ago", readTime: "6 min read", image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop" },
      { id: 104, title: "Synthetic Data Pipelines", summary: "As web data becomes scarce, companies are turning to high-quality synthetic data for pre-training.", category: "Data", time: "3 days ago", readTime: "10 min read", image: "https://images.unsplash.com/photo-1558494949-ef526b0042a0?q=80&w=800&auto=format&fit=crop" }
    ],
    forum: [
      { id: 1, author: "NeoCoder", title: "Built a CLI tool using Gemini Flash", content: "It summarizes my git diffs automatically. Check out the repo link...", likes: 42, replies: 5, tag: "Showcase", isTool: true, timestamp: "2h ago" },
      { id: 2, author: "SarahAI", title: "Prompt Engineering is dead?", content: "With newer reasoning models, do we really need complex chains of thought prompts anymore?", likes: 128, replies: 34, tag: "Discussion", timestamp: "5h ago" },
      { id: 3, author: "DevDave", title: "Best stack for RAG in 2025?", content: "Looking for recommendations on vector dbs that scale well.", likes: 15, replies: 8, tag: "Dev Help", timestamp: "1d ago" },
    ]
  },
  zh: {
    flash: [
      { id: 1, title: "Gemini 2.5 正式发布", summary: "Google 宣布其最新多模态模型的迭代版本，具有增强的推理能力。", category: "模型更新", time: "10分钟前" },
      { id: 2, title: "AI 监管峰会", summary: "全球领导人齐聚日内瓦，讨论人工智能安全协议的未来。", category: "政策法规", time: "1小时前" },
      { id: 3, title: "新一代 GPU 架构", summary: "NVIDIA 展示了专为 Transformer 推理优化的下一代芯片。", category: "硬件资讯", time: "2小时前" },
      { id: 4, title: "开源界的胜利", summary: "Mistral 发布了一个新的 7B 模型，在编码基准测试中优于 GPT-3.5。", category: "开源生态", time: "3小时前" },
      { id: 5, title: "量子 AI 重大突破", summary: "研究人员展示了在训练神经网络方面的量子优势。", category: "前沿研究", time: "5小时前" },
    ],
    news: [
      { id: 101, title: "Agentic AI 的崛起", summary: "为什么 2025 年将成为自主代理之年。我们探讨了从聊天机器人到可操作助手的转变。", category: "深度报道", time: "今天", readTime: "8分钟阅读", image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=800&auto=format&fit=crop" },
      { id: 102, title: "生成式视频革命", summary: "从 Veo 到 Sora，视频生成模型如何重塑电影行业和内容创作工作流。", category: "行业动态", time: "昨天", readTime: "12分钟阅读", image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop" },
      { id: 103, title: "基于上下文的编程", summary: "百万级 token 上下文窗口如何改变软件工程师与遗留代码库的交互方式。", category: "开发", time: "2天前", readTime: "6分钟阅读", image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=800&auto=format&fit=crop" },
      { id: 104, title: "合成数据管道", summary: "随着网络数据变得稀缺，公司正转向高质量的合成数据进行预训练。", category: "数据", time: "3天前", readTime: "10分钟阅读", image: "https://images.unsplash.com/photo-1558494949-ef526b0042a0?q=80&w=800&auto=format&fit=crop" }
    ],
    forum: [
      { id: 1, author: "NeoCoder", title: "用 Gemini Flash 做了一个 CLI 工具", content: "它可以自动总结我的 git diffs。看看这个仓库链接...", likes: 42, replies: 5, tag: "工具展示", isTool: true, timestamp: "2小时前" },
      { id: 2, author: "SarahAI", title: "提示工程已死？", content: "有了新的推理模型，我们真的还需要复杂的思维链提示吗？", likes: 128, replies: 34, tag: "讨论", timestamp: "5小时前" },
      { id: 3, author: "DevDave", title: "2025年 RAG 最佳技术栈？", content: "寻求扩展性好的向量数据库推荐。", likes: 15, replies: 8, tag: "开发求助", timestamp: "1天前" },
    ]
  }
};

// --- Context ---
interface AppState {
  lang: Lang;
  theme: ThemeColor;
  setLang: (l: Lang) => void;
  setTheme: (t: ThemeColor) => void;
  t: (key: string) => string;
}

const AppContext = React.createContext<AppState | null>(null);

const useApp = () => {
  const context = React.useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};

// --- Components ---

const Navbar = ({ activePage, setPage }: { activePage: Page, setPage: (p: Page) => void }) => {
  const { lang, setLang, theme, setTheme, t } = useApp();
  
  const navItems: { id: Page, label: string, icon: string }[] = [
    { id: 'home', label: t('nav_home'), icon: 'house' },
    { id: 'flash', label: t('nav_flash'), icon: 'bolt' },
    { id: 'news', label: t('nav_news'), icon: 'newspaper' },
    { id: 'forum', label: t('nav_forum'), icon: 'users' },
    { id: 'lab', label: t('nav_lab'), icon: 'flask' },
  ];

  const themes: { id: ThemeColor, color: string }[] = [
    { id: 'cyan', color: 'bg-cyan-500' },
    { id: 'purple', color: 'bg-purple-500' },
    { id: 'emerald', color: 'bg-emerald-500' },
    { id: 'orange', color: 'bg-orange-500' },
  ];

  return (
    <nav className="sticky top-0 z-50 glass-panel border-b border-slate-800/50 bg-slate-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setPage('home')}>
            <div className="relative w-10 h-10">
                <div className={`absolute inset-0 bg-${theme}-500 rounded-lg blur opacity-40 group-hover:opacity-70 transition-opacity`}></div>
                <div className={`relative w-full h-full bg-slate-900 border border-${theme}-500/30 rounded-lg flex items-center justify-center`}>
                    <Icon name="brain" className={`text-${theme}-400 text-xl`} />
                </div>
            </div>
            <span className="font-bold text-2xl tracking-wider text-white hidden md:block">AI <span className={`text-${theme}-400`}>NEXUS</span></span>
          </div>
          
          <div className="hidden md:flex space-x-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setPage(item.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 flex items-center gap-2 relative overflow-hidden
                  ${activePage === item.id 
                    ? `text-${theme}-400 bg-${theme}-950/30 border border-${theme}-500/30 shadow-[0_0_15px_rgba(var(--theme-rgb),0.15)]` 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent'}`}
              >
                <Icon name={item.icon} />
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
             {/* Language Switcher */}
             <button 
                onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}
                className="text-xs font-bold px-2 py-1 rounded border border-slate-700 text-slate-400 hover:text-white hover:border-slate-500 transition-all w-10"
             >
                {lang === 'en' ? 'ZH' : 'EN'}
             </button>

             {/* Theme Switcher */}
             <div className="flex gap-2 items-center pl-4 border-l border-slate-800">
                {themes.map((t) => (
                    <button 
                        key={t.id}
                        onClick={() => setTheme(t.id)}
                        className={`w-4 h-4 rounded-full ${t.color} ${theme === t.id ? 'ring-2 ring-white scale-110' : 'opacity-50 hover:opacity-100'} transition-all`}
                    />
                ))}
             </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

const Hero = ({ setPage }: { setPage: (p: Page) => void }) => {
  const { theme, t } = useApp();
  return (
  <div className="relative overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 p-8 md:p-16 mb-10 group">
    {/* Animated Background Effects - Dynamic Colors */}
    <div className={`absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-${theme}-500/10 rounded-full blur-[100px] animate-pulse-slow`}></div>
    <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px]"></div>
    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>
    
    <div className="relative z-10 max-w-4xl">
      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-${theme}-950/40 border border-${theme}-500/30 text-${theme}-300 text-xs font-mono mb-6 shadow-[0_0_10px_rgba(0,0,0,0.2)]`}>
        <span className="relative flex h-2 w-2">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-${theme}-400 opacity-75`}></span>
          <span className={`relative inline-flex rounded-full h-2 w-2 bg-${theme}-500`}></span>
        </span>
        {t('hero_pill')}
      </div>
      
      <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight tracking-tight">
        {t('hero_title_1')} <br/>
        <span className={`text-transparent bg-clip-text bg-gradient-to-r from-${theme}-400 via-blue-500 to-purple-500 animate-gradient`}>{t('hero_title_2')}</span>
      </h1>
      <p className="text-slate-400 text-lg md:text-xl mb-10 max-w-2xl leading-relaxed">
        {t('hero_desc')}
      </p>
      
      <div className="flex flex-wrap gap-4">
        <button onClick={() => setPage('lab')} className={`px-8 py-4 bg-${theme}-500 hover:bg-${theme}-400 text-slate-950 font-bold rounded-xl transition-all hover:scale-105 flex items-center gap-3 shadow-[0_0_20px_rgba(var(--theme-rgb),0.4)]`}>
          <Icon name="flask" /> {t('btn_lab')}
        </button>
        <button onClick={() => setPage('forum')} className={`px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-xl border border-slate-700 hover:border-${theme}-500/30 transition-all flex items-center gap-3`}>
          <Icon name="rocket" /> {t('btn_submit')}
        </button>
      </div>
    </div>
  </div>
)};

const FlashNews = () => {
  const { theme, lang, t } = useApp();
  const news = MOCK_DATA[lang].flash;

  return (
  <div className="space-y-6 h-full">
    <div className="flex items-center justify-between mb-2">
      <h2 className="text-xl font-bold text-white flex items-center gap-3">
        <Icon name="bolt" className="text-yellow-400" /> {t('flash_title')}
      </h2>
      <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
          <span className="text-xs font-mono text-slate-500">{t('flash_live')}</span>
      </div>
    </div>
    
    <div className="relative border-l border-slate-800 ml-3 space-y-8 pb-4">
      {news.map((item) => (
        <div key={item.id} className="relative pl-6 group cursor-default">
          <div className={`absolute -left-[5px] top-1.5 w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-600 group-hover:border-${theme}-500 group-hover:bg-${theme}-500 transition-all`}></div>
          
          <div className="flex justify-between items-start mb-1">
            <span className={`text-[10px] font-mono text-${theme}-500/80 uppercase tracking-wide`}>{item.time}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">{item.category}</span>
          </div>
          
          <h3 className={`text-sm font-semibold text-slate-200 group-hover:text-${theme}-400 transition-colors mb-1`}>{item.title}</h3>
          <p className="text-slate-500 text-xs leading-relaxed line-clamp-2">{item.summary}</p>
        </div>
      ))}
    </div>
  </div>
)};

const NewsEvents = () => {
    const { theme, lang, t } = useApp();
    const news = MOCK_DATA[lang].news;
    
    return (
  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
    <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <Icon name="globe" className={`text-${theme}-400`} /> {t('news_title')}
        </h2>
        <div className="flex gap-2">
            <button className="text-xs bg-slate-800 text-slate-300 px-3 py-1 rounded-full hover:bg-slate-700 transition">All</button>
            <button className="text-xs bg-transparent border border-slate-700 text-slate-500 px-3 py-1 rounded-full hover:text-white hover:border-slate-500 transition">{t('cat_industry')}</button>
            <button className="text-xs bg-transparent border border-slate-700 text-slate-500 px-3 py-1 rounded-full hover:text-white hover:border-slate-500 transition">{t('cat_research')}</button>
        </div>
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {news.map((event, idx) => (
        <div key={event.id} className={`glass-panel rounded-2xl overflow-hidden group hover:-translate-y-1 transition-all duration-300 border border-slate-800 hover:border-${theme}-500/30 ${idx === 0 ? 'md:col-span-2 lg:col-span-2' : ''}`}>
          <div className={`relative overflow-hidden ${idx === 0 ? 'h-64' : 'h-48'}`}>
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent z-10"></div>
            <img src={event.image} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
            <div className="absolute top-4 left-4 z-20">
              <span className="px-2 py-1 bg-slate-950/50 backdrop-blur border border-slate-700 text-white text-[10px] font-bold rounded uppercase tracking-wider">
                {event.category}
              </span>
            </div>
          </div>
          <div className="p-6 relative">
            <div className="flex items-center gap-3 text-xs text-slate-500 mb-3 font-mono">
                <span className="flex items-center gap-1"><Icon name="clock" /> {event.time}</span>
                <span>•</span>
                <span>{event.readTime}</span>
            </div>
            <h3 className={`${idx === 0 ? 'text-2xl' : 'text-lg'} font-bold text-white mb-3 group-hover:text-${theme}-400 transition-colors leading-tight`}>{event.title}</h3>
            <p className="text-slate-400 text-sm mb-4 line-clamp-2">{event.summary}</p>
            <button className={`text-${theme}-400 hover:text-${theme}-300 text-sm font-semibold flex items-center gap-2 group-hover:gap-3 transition-all`}>
                {t('news_read_story')} <Icon name="arrow-right" />
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
)};

const Forum = ({ posts, onAddPost }: { posts: ForumPost[], onAddPost: (post: Omit<ForumPost, 'id' | 'likes' | 'replies' | 'timestamp'>) => void }) => {
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newTag, setNewTag] = useState("Discussion");
  const [showSuccess, setShowSuccess] = useState(false);
  const { theme, t } = useApp();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newContent) return;
    onAddPost({
      author: "Guest_User",
      title: newTitle,
      content: newContent,
      tag: newTag,
      isTool: newTag === "Showcase"
    });
    setShowModal(false);
    setNewTitle("");
    setNewContent("");
    setNewTag("Discussion");
    
    // Show success message
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="animate-in fade-in duration-500 relative">
      {showSuccess && (
         <div className="fixed top-20 right-4 z-[110] animate-in slide-in-from-right fade-in duration-300">
            <div className="bg-green-500/10 border border-green-500 text-green-400 px-4 py-3 rounded-lg shadow-lg shadow-green-900/20 flex items-center gap-3 backdrop-blur-md">
                <Icon name="check-circle" />
                <span className="font-semibold">Post published successfully!</span>
            </div>
         </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
            <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <Icon name="users" className="text-green-400" /> {t('forum_title')}
            </h2>
            <p className="text-slate-400 text-sm mt-1">{t('forum_subtitle')}</p>
        </div>
        
        <button 
          onClick={() => setShowModal(true)}
          className={`px-6 py-3 bg-gradient-to-r from-${theme}-600 to-${theme}-500 hover:from-${theme}-500 hover:to-${theme}-400 text-white rounded-xl text-sm font-bold transition-all shadow-lg hover:shadow-${theme}-500/20 flex items-center gap-2`}
        >
          <Icon name="plus" /> {t('forum_btn_submit')}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-4">
            {posts.map((post) => (
            <div key={post.id} className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-slate-600 transition-all group">
                <div className={`flex items-start gap-4`}>
                <div className={`w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-bold text-lg border border-slate-700 group-hover:border-${theme}-500/50 transition-colors shrink-0`}>
                    {post.author.substring(0, 2).toUpperCase()}
                </div>
                <div className="flex-1">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <h3 className={`text-lg font-bold text-white group-hover:text-${theme}-400 transition-colors`}>{post.title}</h3>
                            {post.isTool && <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/30 px-1.5 py-0.5 rounded uppercase tracking-wide font-bold">Tool</span>}
                        </div>
                        <div className="flex gap-2 items-center text-xs text-slate-500">
                           <span className="text-slate-300">@{post.author}</span>
                           <span>•</span>
                           <span>{post.timestamp}</span>
                           <span>•</span>
                           <span className={`text-${theme}-500/80`}>{post.tag}</span>
                        </div>
                    </div>
                    </div>
                    <p className="text-slate-400 mt-3 text-sm leading-relaxed">{post.content}</p>
                    
                    <div className="flex gap-6 mt-5 pt-4 border-t border-slate-800/50">
                    <button className="flex items-center gap-2 text-slate-500 hover:text-red-400 text-xs font-medium transition-colors">
                        <Icon name="heart" /> {post.likes} Likes
                    </button>
                    <button className={`flex items-center gap-2 text-slate-500 hover:text-${theme}-400 text-xs font-medium transition-colors`}>
                        <Icon name="comment" /> {post.replies} Comments
                    </button>
                    <button className="flex items-center gap-2 text-slate-500 hover:text-white text-xs font-medium transition-colors ml-auto">
                        <Icon name="share-nodes" /> Share
                    </button>
                    </div>
                </div>
                </div>
            </div>
            ))}
        </div>
        
        <div className="hidden lg:block space-y-6">
            <div className="glass-panel p-5 rounded-xl border border-slate-800">
                <h3 className="font-bold text-white mb-4 text-sm uppercase tracking-wider text-slate-400">{t('forum_top_tags')}</h3>
                <div className="flex flex-wrap gap-2">
                    {['#Gemini', '#LLMs', '#Python', '#React', '#Agents', '#Robotics'].map(tag => (
                        <span key={tag} className={`text-xs bg-slate-900 hover:bg-${theme}-900/30 text-slate-400 hover:text-${theme}-400 px-2 py-1 rounded cursor-pointer border border-slate-800 transition-colors`}>{tag}</span>
                    ))}
                </div>
            </div>
             <div className="glass-panel p-5 rounded-xl border border-slate-800">
                <h3 className="font-bold text-white mb-4 text-sm uppercase tracking-wider text-slate-400">{t('forum_top_users')}</h3>
                <ul className="space-y-3">
                    {[1,2,3].map(i => (
                        <li key={i} className="flex items-center gap-3">
                             <div className="w-8 h-8 rounded-full bg-slate-800"></div>
                             <div className="flex-1">
                                <div className="h-2 w-20 bg-slate-800 rounded mb-1"></div>
                                <div className="h-2 w-12 bg-slate-800/50 rounded"></div>
                             </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className={`bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-lg shadow-2xl shadow-${theme}-900/20 animate-in zoom-in-95 duration-200`}>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white">{t('forum_modal_title')}</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white transition-colors"><Icon name="xmark" className="text-xl" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Title</label>
                <input 
                  type="text" 
                  value={newTitle} 
                  onChange={(e) => setNewTitle(e.target.value)} 
                  className={`w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:border-${theme}-500 focus:ring-1 focus:ring-${theme}-500 focus:outline-none transition-all`} 
                  placeholder="What are you building or thinking?" 
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Type</label>
                    <select 
                    value={newTag} 
                    onChange={(e) => setNewTag(e.target.value)} 
                    className={`w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:border-${theme}-500 focus:outline-none`}
                    >
                    <option value={t('tag_discussion')}>{t('tag_discussion')}</option>
                    <option value={t('tag_showcase')}>{t('tag_showcase')}</option>
                    <option value={t('tag_idea')}>{t('tag_idea')}</option>
                    <option value={t('tag_help')}>{t('tag_help')}</option>
                    </select>
                 </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Content</label>
                <textarea 
                  value={newContent} 
                  onChange={(e) => setNewContent(e.target.value)} 
                  className={`w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:border-${theme}-500 focus:outline-none h-32 resize-none`}
                  placeholder="Describe your project, ask a question, or share a link..." 
                  required
                />
              </div>
              <div className="pt-2">
                <button type="submit" className={`w-full bg-${theme}-600 hover:bg-${theme}-500 text-white font-bold py-3 rounded-lg transition-all shadow-lg shadow-${theme}-900/20`}>
                    {t('forum_modal_submit')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const Lab = () => {
  const [prompt, setPrompt] = useState("");
  const [output, setOutput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [model, setModel] = useState("gemini-2.5-flash");
  const [sysInstructionMode, setSysInstructionMode] = useState<'general' | 'coding' | 'creative'>('general');
  const { theme, lang, t } = useApp();
  
  // Dynamic system prompts based on language
  const getSystemPrompt = (mode: string, language: Lang) => {
      if (language === 'zh') {
          switch(mode) {
              case 'coding': return "你是一位精英高级软件工程师。编写干净、高效且文档齐全的代码。首选 TypeScript 和 Python。请用中文回答。";
              case 'creative': return "你是一位富有远见的创意作家。使用引人入胜的语言，打破常规思维，简洁而有力。请用中文回答。";
              default: return "你是一位乐于助人、聪明的 AI 助手。回答简洁准确。请用中文回答。";
          }
      } else {
          switch(mode) {
              case 'coding': return "You are an elite senior software engineer. Write clean, performant, and well-documented code. Prefer TypeScript and Python.";
              case 'creative': return "You are a visionary creative writer. Use evocative language, think outside the box, and be concise but impactful.";
              default: return "You are a helpful, intelligent AI assistant. Be concise and accurate.";
          }
      }
  }

  const handleRun = async () => {
    if (!prompt.trim()) return;
    
    setIsLoading(true);
    setOutput("");
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const config: any = {
        systemInstruction: getSystemPrompt(sysInstructionMode, lang),
      };

      const responseStream = await ai.models.generateContentStream({
        model: model,
        contents: prompt,
        config: config
      });

      let fullText = "";
      for await (const chunk of responseStream) {
        const text = chunk.text;
        if (text) {
          fullText += text;
          setOutput(fullText);
        }
      }

    } catch (error) {
      console.error(error);
      setOutput(`Error: ${error instanceof Error ? error.message : 'Failed to generate content'}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-140px)] flex flex-col animate-in fade-in duration-500">
      <div className="mb-4 flex justify-between items-center">
        <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Icon name="flask" className={`text-${theme}-400`} /> {t('lab_title')} 
            </h2>
            <p className="text-slate-400 text-xs mt-1">{t('lab_subtitle')}</p>
        </div>
        <div className="text-right">
             <div className="text-[10px] font-mono text-slate-500">SESSION ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-0">
        {/* Configuration Panel - Left */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          <div className="glass-panel p-5 rounded-xl border border-slate-700 bg-slate-900/50">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 border-b border-slate-800 pb-2">{t('lab_config')}</h3>
            
            <div className="space-y-5">
              <div>
                <label className={`block text-xs text-${theme}-400 mb-2 font-mono`}>TARGET MODEL</label>
                <div className="relative">
                    <select 
                    value={model} 
                    onChange={(e) => setModel(e.target.value)} 
                    className={`w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-${theme}-500 outline-none appearance-none cursor-pointer hover:bg-slate-900 transition-colors`}
                    >
                    <option value="gemini-2.5-flash">Gemini 2.5 Flash (Latency)</option>
                    <option value="gemini-3-pro-preview">Gemini 3.0 Pro (Reasoning)</option>
                    </select>
                    <div className="absolute right-3 top-3 text-slate-400 pointer-events-none">
                        <Icon name="chevron-down" className="text-xs"/>
                    </div>
                </div>
              </div>

              <div>
                 <label className={`block text-xs text-${theme}-400 mb-2 font-mono`}>PERSONA / SYSTEM</label>
                 <div className="space-y-2">
                   {[
                       { id: 'general', label: 'General Assistant', icon: 'robot' },
                       { id: 'coding', label: 'Code Expert', icon: 'code' },
                       { id: 'creative', label: 'Creative Writer', icon: 'pen-nib' }
                   ].map((mode) => (
                       <button
                        key={mode.id}
                        onClick={() => setSysInstructionMode(mode.id as any)}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all
                            ${sysInstructionMode === mode.id 
                            ? `bg-${theme}-900/40 text-${theme}-300 border border-${theme}-500/40 shadow-[0_0_10px_rgba(var(--theme-rgb),0.1)]` 
                            : 'bg-slate-900 border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white'}`
                        }
                       >
                           <Icon name={mode.icon} />
                           {mode.label}
                       </button>
                   ))}
                 </div>
              </div>
            </div>
          </div>

          <div className="glass-panel p-5 rounded-xl border border-slate-700 flex-1 flex flex-col bg-slate-900/50">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 border-b border-slate-800 pb-2">{t('lab_prompt')}</h3>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full flex-1 bg-transparent border-none resize-none text-slate-300 focus:outline-none font-mono text-sm placeholder-slate-600"
              placeholder={t('lab_placeholder')}
            ></textarea>
            <div className="pt-4 mt-auto">
              <button 
                onClick={handleRun}
                disabled={isLoading || !prompt}
                className={`w-full py-3 rounded-lg font-bold shadow-lg flex items-center justify-center gap-2 transition-all
                ${isLoading 
                    ? 'bg-slate-800 text-slate-500 cursor-wait' 
                    : `bg-gradient-to-r from-${theme}-600 to-${theme === 'cyan' ? 'blue' : theme}-600 text-white hover:shadow-${theme}-500/20 hover:scale-[1.02] active:scale-[0.98]`}`}
              >
                {isLoading ? <span className="flex items-center gap-2"><span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span> {t('lab_status_processing')}...</span> : <span><Icon name="play" /> {t('lab_run')}</span>}
              </button>
            </div>
          </div>
        </div>

        {/* Output Panel - Right */}
        <div className="lg:col-span-9 h-full min-h-[500px] lg:min-h-0">
          <div className="glass-panel rounded-xl border border-slate-700 h-full flex flex-col overflow-hidden bg-[#0a0f1e] shadow-inner relative">
            {/* Terminal Header */}
            <div className="bg-slate-950 px-4 py-2 border-b border-slate-800 flex justify-between items-center">
              <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50"></div>
              </div>
              <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Output Stream</div>
              <button className="text-xs text-slate-500 hover:text-white transition-colors" onClick={() => setOutput("")}>
                  <Icon name="trash" />
              </button>
            </div>

            {/* Terminal Body */}
            <div className="flex-1 p-6 overflow-y-auto font-mono text-sm leading-relaxed text-slate-300 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
              {output ? (
                <div className="whitespace-pre-wrap animate-in fade-in duration-300 relative">
                   <span className={`text-${theme}-500 mr-2`}>➜</span>
                   {output}
                   {isLoading && <span className={`inline-block w-2.5 h-5 bg-${theme}-500 ml-1 animate-pulse align-middle`}/>}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-700 select-none">
                  <Icon name="terminal" className="text-6xl mb-6 opacity-20 animate-pulse" />
                  <p className="text-sm font-mono">Waiting for input signal...</p>
                </div>
              )}
            </div>
            
            {/* Status Bar */}
            <div className="bg-slate-950 px-4 py-1 border-t border-slate-800 flex justify-between items-center text-[10px] font-mono text-slate-600">
                <div>status: {isLoading ? <span className={`text-${theme}-400`}>{t('lab_status_processing')}</span> : t('lab_status_idle')}</div>
                <div>model: {model}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Footer = () => {
    const { t } = useApp();
    return (
  <footer className="border-t border-slate-800/50 mt-12 py-8 bg-slate-950/50 backdrop-blur-sm">
    <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
      <div className="text-slate-500 text-sm">
        {t('footer_text')}
      </div>
      <div className="flex gap-6">
        <a href="#" className="text-slate-500 hover:text-white transition-colors"><Icon name="twitter" className="text-lg"/></a>
        <a href="#" className="text-slate-500 hover:text-white transition-colors"><Icon name="github" className="text-lg"/></a>
        <a href="#" className="text-slate-500 hover:text-white transition-colors"><Icon name="discord" className="text-lg"/></a>
      </div>
    </div>
  </footer>
)};

// --- Main App Component ---

function AppContent() {
  const [activePage, setActivePage] = useState<Page>('home');
  const [forumPosts, setForumPosts] = useState<ForumPost[]>([]);
  const { lang, theme, t } = useApp();

  // Initialize forum posts based on language (only on first load or lang change)
  useEffect(() => {
      // In a real app, this would fetch from an API with a lang parameter
      // For now, we just load mock data but preserve user added posts if we were to use local storage
      setForumPosts(MOCK_DATA[lang].forum as ForumPost[]);
  }, [lang]);

  const handleAddPost = (newPost: Omit<ForumPost, 'id' | 'likes' | 'replies' | 'timestamp'>) => {
    const post: ForumPost = {
      id: Date.now(),
      likes: 0,
      replies: 0,
      timestamp: 'Just now',
      ...newPost
    };
    setForumPosts([post, ...forumPosts]);
  };

  const newsEvents = MOCK_DATA[lang].news;
  const flashNews = MOCK_DATA[lang].flash;

  return (
    <div className={`min-h-screen flex flex-col bg-[#020617] text-slate-200 font-sans selection:bg-${theme}-500/30 bg-fixed`}
         style={{
             backgroundImage: `radial-gradient(circle at 50% 0%, #1e293b 0%, #020617 70%)`
         }}
    >
      <Navbar activePage={activePage} setPage={setActivePage} />
      
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {activePage === 'home' && (
          <div className="animate-in fade-in duration-700">
            <Hero setPage={setActivePage} />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                
                {/* News Preview */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                    <h3 className={`font-bold text-lg text-white border-l-4 border-${theme}-500 pl-3`}>{t('news_title')}</h3>
                    <button onClick={() => setActivePage('news')} className={`text-${theme}-400 text-sm hover:text-${theme}-300 transition-colors`}>{t('news_read_story')} &rarr;</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {newsEvents.slice(0, 2).map(event => (
                        <div key={event.id} className={`glass-panel rounded-xl p-0 border border-slate-800 hover:border-${theme}-500/30 transition-all cursor-pointer overflow-hidden group`} onClick={() => setActivePage('news')}>
                            <div className="h-32 overflow-hidden">
                                <img src={event.image} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500"/>
                            </div>
                            <div className="p-4">
                                <div className="flex justify-between items-start mb-2">
                                    <span className={`text-[10px] text-${theme}-400 font-mono`}>{event.category}</span>
                                    <span className="text-[10px] text-slate-500">{event.time}</span>
                                </div>
                                <h4 className={`font-bold text-white truncate group-hover:text-${theme}-300 transition-colors`}>{event.title}</h4>
                                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{event.summary}</p>
                            </div>
                        </div>
                    ))}
                    </div>
                </div>
                
                {/* Forum Preview */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg text-white border-l-4 border-green-500 pl-3">{t('forum_title')}</h3>
                    <button onClick={() => setActivePage('forum')} className="text-green-400 text-sm hover:text-green-300 transition-colors">{t('btn_lab')} &rarr;</button>
                    </div>
                    <div className="space-y-3">
                    {forumPosts.slice(0, 3).map(post => (
                        <div key={post.id} className="glass-panel p-4 rounded-xl border border-slate-800 hover:border-slate-600 transition-all flex justify-between items-center cursor-pointer group" onClick={() => setActivePage('forum')}>
                            <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-[10px] text-slate-400 font-bold group-hover:bg-${theme}-900/30 group-hover:text-${theme}-400 transition-colors`}>
                                    {post.author.substring(0,2).toUpperCase()}
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-slate-200 group-hover:text-white">{post.title}</h4>
                                    <div className="flex gap-2 text-[10px] text-slate-500">
                                        <span>by {post.author}</span>
                                        <span>•</span>
                                        <span>{post.likes} likes</span>
                                    </div>
                                </div>
                            </div>
                            <span className={`text-[10px] px-2 py-1 rounded font-medium border ${post.isTool ? 'bg-purple-900/20 text-purple-300 border-purple-500/20' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>{post.tag}</span>
                        </div>
                    ))}
                    </div>
                </div>
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-1">
                 <div className="glass-panel p-5 rounded-2xl border border-slate-800 h-full bg-gradient-to-b from-slate-900/80 to-slate-950/80 backdrop-blur-xl sticky top-24">
                    <FlashNews />
                 </div>
              </div>
            </div>
          </div>
        )}
        
        {activePage === 'flash' && <div className="max-w-3xl mx-auto animate-in fade-in duration-300"><div className="glass-panel p-8 rounded-2xl border border-slate-800"><FlashNews /></div></div>}
        
        {activePage === 'news' && <NewsEvents />}
        
        {activePage === 'forum' && <Forum posts={forumPosts} onAddPost={handleAddPost} />}
        
        {activePage === 'lab' && <Lab />}
      </main>

      <Footer />
    </div>
  );
}

function App() {
  const [lang, setLang] = useState<Lang>('en');
  const [theme, setTheme] = useState<ThemeColor>('cyan');

  const t = (key: string) => {
    return (TRANSLATIONS[lang] as any)[key] || key;
  };

  return (
    <AppContext.Provider value={{ lang, setLang, theme, setTheme, t }}>
      <AppContent />
    </AppContext.Provider>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
