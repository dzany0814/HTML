// 亚马逊卖家资讯工具网站 - Mock 数据

export interface NewsArticle {
  id: string;
  title: string;
  excerpt: string;
  content?: string;
  category: string;
  author: string;
  publishTime: string;
  readTime: number;
  views: number;
  likes: number;
  tags: string[];
  coverImage?: string;
  isPremium?: boolean;
  isHot?: boolean;
}

export interface Tool {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  path: string;
  isNew?: boolean;
  isPremium?: boolean;
}

export interface Category {
  key: string;
  label: string;
  icon?: string;
}

// 资讯分类
export const NEWS_CATEGORIES: Category[] = [
  { key: 'all', label: '全部资讯' },
  { key: 'policy', label: '政策解读' },
  { key: 'operation', label: '运营技巧' },
  { key: 'selection', label: '选品分析' },
  { key: 'ads', label: '广告优化' },
  { key: 'logistics', label: '物流仓储' },
  { key: 'brand', label: '品牌出海' },
  { key: 'tools', label: '工具评测' },
];

// 工具分类
export const TOOL_CATEGORIES: Category[] = [
  { key: 'calculator', label: '计算工具' },
  { key: 'keyword', label: '关键词工具' },
  { key: 'analysis', label: '数据分析' },
  { key: 'listing', label: 'Listing优化' },
];

// 热门工具列表
export const TOOLS: Tool[] = [
  {
    id: 'profit-calc',
    name: 'FBA利润计算器',
    description: '快速计算FBA产品利润，包含各项费用明细',
    icon: '💰',
    category: 'calculator',
    path: '/tools/profit-calculator',
    isNew: false,
  },
  {
    id: 'fba-fee',
    name: 'FBA费用估算',
    description: '根据产品尺寸重量估算FBA配送费和仓储费',
    icon: '📦',
    category: 'calculator',
    path: '/tools/fba-fee',
    isNew: false,
  },
  {
    id: 'keyword-tool',
    name: '关键词分析',
    description: '挖掘热门关键词，分析搜索量和竞争度',
    icon: '🔍',
    category: 'keyword',
    path: '/tools/keyword',
    isNew: true,
  },
  {
    id: 'acos-calc',
    name: 'ACOS计算器',
    description: '广告成本销售比计算与优化建议',
    icon: '📊',
    category: 'calculator',
    path: '/tools/acos',
    isNew: false,
  },
  {
    id: 'review-analyzer',
    name: '评论分析器',
    description: '分析竞品评论，提取用户痛点和需求',
    icon: '⭐',
    category: 'analysis',
    path: '/tools/review-analyzer',
    isNew: true,
  },
  {
    id: 'listing-score',
    name: 'Listing评分',
    description: '检测Listing质量，提供优化建议',
    icon: '📝',
    category: 'listing',
    path: '/tools/listing-score',
    isNew: false,
  },
  {
    id: 'bsr-tracker',
    name: 'BSR追踪器',
    description: '追踪产品销量排名变化趋势',
    icon: '📈',
    category: 'analysis',
    path: '/tools/bsr-tracker',
    isPremium: true,
  },
  {
    id: 'competitor',
    name: '竞品监控',
    description: '实时监控竞争对手价格和库存变化',
    icon: '🎯',
    category: 'analysis',
    path: '/tools/competitor',
    isPremium: true,
  },
];

// 生成模拟资讯数据
const titleTemplates = [
  '2026年亚马逊{category}最新变化解读',
  '跨境卖家必看：{category}实战技巧',
  '深度分析：{category}如何提升销量',
  '亚马逊{category}完整指南',
  '新手入门：{category}从零开始',
  '案例分享：{category}成功经验总结',
  '警惕！{category}常见误区与避坑指南',
  '专家解读：{category}未来趋势预测',
];

const categoryNames: Record<string, string> = {
  policy: '平台政策',
  operation: '店铺运营',
  selection: '选品策略',
  ads: '广告投放',
  logistics: 'FBA物流',
  brand: '品牌建设',
  tools: '卖家工具',
};

const authors = [
  '亚马逊研究院', '跨境老司机', '选品专家Amy', '广告达人Jack',
  'FBA物流通', '品牌出海王', '数据分析师Leo', '运营总监Sarah',
];

const excerptTemplates = [
  '随着亚马逊平台政策的不断更新，卖家们需要及时了解最新变化。本文将为您详细解读近期的重要政策调整，帮助您规避风险，把握机遇...',
  '在竞争激烈的亚马逊市场中，如何让产品脱颖而出？本文分享了多位资深卖家的实战经验，从选品到运营，为您提供全方位的指导...',
  '数据显示，掌握正确方法的卖家销量平均提升30%以上。本文将揭示这些成功卖家的核心策略，帮助您实现业绩突破...',
  '很多新手卖家在起步阶段容易犯一些常见错误。本文总结了十大常见误区，并提供了相应的解决方案，助您少走弯路...',
  '2026年跨境电商市场持续增长，亚马逊作为头部平台，为卖家提供了巨大的机遇。本文分析最新市场趋势，为您的业务发展提供参考...',
];

const tagPool = [
  'FBA', 'FBM', '广告优化', 'PPC', 'Listing优化', '关键词',
  '选品', '供应链', '品牌注册', 'A+页面', '视频广告', 'DSP',
  '旺季备货', '库存管理', '差评处理', '账号安全', '侵权避免',
  '新品推广', '评论维护', '站外引流', '社交媒体', '红人营销',
];

function getRandomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomTags(count: number = 3): string[] {
  const shuffled = [...tagPool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function getRandomTime(): string {
  const times = ['10分钟前', '30分钟前', '1小时前', '2小时前', '5小时前', 
                 '昨天', '2天前', '3天前', '1周前', '2周前'];
  return getRandomItem(times);
}

export function generateMockNews(count: number = 20, category: string = 'all'): NewsArticle[] {
  const articles: NewsArticle[] = [];
  const categories = category === 'all' 
    ? Object.keys(categoryNames) 
    : [category];
  
  for (let i = 0; i < count; i++) {
    const cat = getRandomItem(categories);
    const titleTemplate = getRandomItem(titleTemplates);
    
    articles.push({
      id: `news-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 9)}`,
      title: titleTemplate.replace('{category}', categoryNames[cat] || cat),
      excerpt: getRandomItem(excerptTemplates),
      category: cat,
      author: getRandomItem(authors),
      publishTime: getRandomTime(),
      readTime: Math.floor(Math.random() * 10) + 3,
      views: Math.floor(Math.random() * 50000) + 1000,
      likes: Math.floor(Math.random() * 2000) + 100,
      tags: getRandomTags(Math.floor(Math.random() * 3) + 2),
      isHot: Math.random() > 0.8,
      isPremium: Math.random() > 0.85,
    });
  }
  
  return articles;
}

// 侧边栏数据
export const sidebarData = {
  hotTopics: [
    { title: '2026年亚马逊费用调整汇总', views: 128000 },
    { title: '新手卖家30天爆单攻略', views: 95000 },
    { title: 'FBA库存限制最新政策', views: 87000 },
    { title: 'Prime Day备战指南', views: 76000 },
    { title: '如何申请品牌注册2.0', views: 65000 },
  ],
  recommendedTools: TOOLS.slice(0, 4),
  adBanner: {
    title: '🎉 新用户专享',
    description: '注册即送7天VIP会员，解锁全部高级功能',
    buttonText: '立即领取',
  },
};

// 站点统计
export const siteStats = {
  totalArticles: 2580,
  totalTools: 15,
  totalUsers: 128000,
  dailyViews: 56000,
};

