// Mock 数据 - 亚马逊卖家资讯站

export interface NewsItem {
  id: string;
  title: string;
  excerpt: string;
  content?: string;
  category: string;
  tags: string[];
  author: string;
  publishDate: string;
  readTime: number;
  views: number;
  thumbnail?: string;
  featured?: boolean;
}

export interface ToolItem {
  id: string;
  name: string;
  description: string;
  icon: string;
  href: string;
  category: string;
  badge?: string;
  popular?: boolean;
}

export interface CategoryItem {
  key: string;
  label: string;
  count: number;
}

// 新闻分类
export const newsCategories: CategoryItem[] = [
  { key: 'all', label: '全部', count: 156 },
  { key: 'policy', label: '政策解读', count: 32 },
  { key: 'operation', label: '运营技巧', count: 45 },
  { key: 'product', label: '选品攻略', count: 28 },
  { key: 'advertising', label: '广告投放', count: 21 },
  { key: 'logistics', label: '物流仓储', count: 18 },
  { key: 'case', label: '案例分析', count: 12 },
];

// 工具分类
export const toolCategories: CategoryItem[] = [
  { key: 'all', label: '全部工具', count: 12 },
  { key: 'calculator', label: '计算工具', count: 4 },
  { key: 'research', label: '选品调研', count: 3 },
  { key: 'keyword', label: '关键词', count: 3 },
  { key: 'management', label: '管理工具', count: 2 },
];

// 新闻数据
export const newsData: NewsItem[] = [
  {
    id: '1',
    title: '2024年亚马逊FBA费用调整详解：卖家必看的成本优化策略',
    excerpt: '亚马逊近日公布了2024年FBA费用调整方案，本文详细解读各项费用变化及其对卖家的影响，并提供实用的成本优化建议。',
    category: 'policy',
    tags: ['FBA', '费用调整', '成本优化'],
    author: '运营专家',
    publishDate: '2024-01-15',
    readTime: 8,
    views: 12580,
    featured: true,
  },
  {
    id: '2',
    title: '亚马逊A9算法更新：如何优化Listing提升搜索排名',
    excerpt: '深入分析亚马逊最新A9算法变化，教你通过优化标题、关键词、图片等要素，有效提升产品搜索排名和转化率。',
    category: 'operation',
    tags: ['A9算法', 'Listing优化', 'SEO'],
    author: '李明',
    publishDate: '2024-01-14',
    readTime: 12,
    views: 9876,
    featured: true,
  },
  {
    id: '3',
    title: '2024年跨境电商选品趋势：这10个品类值得关注',
    excerpt: '基于市场数据分析，盘点2024年最具潜力的跨境电商品类，帮助卖家把握选品方向，抢占市场先机。',
    category: 'product',
    tags: ['选品', '趋势分析', '2024'],
    author: '选品达人',
    publishDate: '2024-01-13',
    readTime: 15,
    views: 15420,
    featured: true,
  },
  {
    id: '4',
    title: 'Amazon广告ACOS优化指南：从20%降到10%的实战经验',
    excerpt: '分享如何通过精细化广告管理，将ACOS从20%优化到10%以下的实战经验，包括关键词筛选、竞价策略等技巧。',
    category: 'advertising',
    tags: ['PPC广告', 'ACOS', '广告优化'],
    author: '广告专家',
    publishDate: '2024-01-12',
    readTime: 10,
    views: 8765,
  },
  {
    id: '5',
    title: 'FBA头程物流选择攻略：空运、海运、快递如何选择',
    excerpt: '详细对比FBA头程物流的三种主要方式，分析各自优缺点和适用场景，帮助卖家做出最优物流选择。',
    category: 'logistics',
    tags: ['FBA头程', '物流', '成本控制'],
    author: '物流专家',
    publishDate: '2024-01-11',
    readTime: 7,
    views: 6543,
  },
  {
    id: '6',
    title: '月销百万美金：一个3C配件卖家的成功之路',
    excerpt: '真实案例分享：一位3C配件卖家如何从0开始，通过精细化运营在两年内达成月销百万美金的目标。',
    category: 'case',
    tags: ['案例', '3C配件', '成功经验'],
    author: '案例编辑',
    publishDate: '2024-01-10',
    readTime: 20,
    views: 21345,
  },
  {
    id: '7',
    title: '亚马逊品牌注册（Brand Registry）完整指南2024版',
    excerpt: '手把手教你完成亚马逊品牌注册，包括申请流程、所需材料、常见问题解答，以及注册后可享受的权益。',
    category: 'operation',
    tags: ['品牌注册', 'Brand Registry', '品牌保护'],
    author: '运营专家',
    publishDate: '2024-01-09',
    readTime: 9,
    views: 7890,
  },
  {
    id: '8',
    title: '2024年亚马逊各站点Prime Day预测与备战策略',
    excerpt: '分析2024年Prime Day可能的时间安排，并提供全面的备战策略，包括库存准备、促销设置、广告规划等。',
    category: 'operation',
    tags: ['Prime Day', '促销', '备战'],
    author: '大卖分享',
    publishDate: '2024-01-08',
    readTime: 11,
    views: 11234,
  },
];

// 工具数据
export const toolsData: ToolItem[] = [
  {
    id: 'calculator',
    name: 'FBA利润计算器',
    description: '精确计算FBA产品利润，包含佣金、FBA费用、头程物流等全部成本',
    icon: 'CalculatorOutlined',
    href: '/tools/calculator',
    category: 'calculator',
    badge: '热门',
    popular: true,
  },
  {
    id: 'products',
    name: '选品分析工具',
    description: '分析产品市场容量、竞争程度、利润空间，辅助选品决策',
    icon: 'AppstoreOutlined',
    href: '/tools/products',
    category: 'research',
    badge: '新',
    popular: true,
  },
  {
    id: 'keywords',
    name: '关键词研究',
    description: '发掘高转化关键词，分析搜索量和竞争度',
    icon: 'SearchOutlined',
    href: '/tools/keywords',
    category: 'keyword',
    popular: true,
  },
  {
    id: 'acos',
    name: 'ACOS计算器',
    description: '计算广告投入产出比，优化广告预算分配',
    icon: 'PieChartOutlined',
    href: '/tools/acos',
    category: 'calculator',
  },
  {
    id: 'roi',
    name: 'ROI投资回报计算',
    description: '计算整体投资回报率，评估项目可行性',
    icon: 'FundOutlined',
    href: '/tools/roi',
    category: 'calculator',
  },
  {
    id: 'inventory',
    name: '库存管理助手',
    description: '智能计算补货时间，预测库存需求',
    icon: 'InboxOutlined',
    href: '/tools/inventory',
    category: 'management',
  },
  {
    id: 'listing',
    name: 'Listing优化检测',
    description: '分析Listing质量，提供优化建议',
    icon: 'FileSearchOutlined',
    href: '/tools/listing',
    category: 'research',
  },
  {
    id: 'competitor',
    name: '竞品分析',
    description: '分析竞争对手产品策略和定价',
    icon: 'TeamOutlined',
    href: '/tools/competitor',
    category: 'research',
  },
];

// 首页统计数据
export const statsData = [
  { value: '10,000+', label: '活跃卖家' },
  { value: '500+', label: '专业文章' },
  { value: '12', label: '实用工具' },
  { value: '98%', label: '满意度' },
];

// 获取更多新闻（模拟分页）
export function getMoreNews(page: number, pageSize: number = 10, prefix: string = ''): NewsItem[] {
  const templates = [
    '亚马逊{topic}最新政策解读：这些变化影响你的店铺',
    '深度解析：如何通过{topic}提升产品排名',
    '{topic}实战案例：从亏损到盈利的转型之路',
    '2024年{topic}趋势预测与应对策略',
    '{topic}常见误区及正确操作指南',
    '资深卖家分享：{topic}的核心技巧',
  ];
  
  const topics = ['FBA', 'PPC广告', '选品', 'Listing优化', '品牌建设', '库存管理', '物流', '定价策略'];
  const categories = ['policy', 'operation', 'product', 'advertising', 'logistics', 'case'];
  
  const results: NewsItem[] = [];
  const idPrefix = prefix || `batch${page}`;
  
  for (let i = 0; i < pageSize; i++) {
    const template = templates[Math.floor(Math.random() * templates.length)];
    const topic = topics[Math.floor(Math.random() * topics.length)];
    const category = categories[Math.floor(Math.random() * categories.length)];
    
    results.push({
      id: `${idPrefix}-${i}`,
      title: template.replace('{topic}', topic),
      excerpt: `这是关于${topic}的详细分析文章，涵盖最新趋势、实战技巧和案例分析，帮助卖家更好地理解和运用相关策略。`,
      category,
      tags: [topic, category === 'policy' ? '政策' : '技巧', '2024'],
      author: ['运营专家', '选品达人', '广告专家', '物流专家'][Math.floor(Math.random() * 4)],
      publishDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      readTime: Math.floor(Math.random() * 15) + 5,
      views: Math.floor(Math.random() * 20000) + 1000,
    });
  }
  
  return results;
}

