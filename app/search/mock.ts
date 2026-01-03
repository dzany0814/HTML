// Mock 数据生成

export interface SearchResultItem {
  id: string;
  title: string;
  excerpt: string;
  author: string;
  source: string;
  time: string;
  upvotes: number;
  comments: number;
  tags?: string[];
  avatar?: string;
  isOrg?: boolean;
}

export interface TabItem {
  key: string;
  label: string;
}

export const TABS: TabItem[] = [
  { key: 'content', label: '综合' },
  { key: 'people', label: '用户' },
  { key: 'scholar', label: '论文' },
  { key: 'zhida', label: 'AI 搜索' },
  { key: 'column', label: '专栏' },
  { key: 'km_general', label: '盐选内容' },
  { key: 'publication', label: '电子书' },
  { key: 'ring', label: '圈子' },
  { key: 'topic', label: '话题' },
  { key: 'zvideo', label: '视频' },
];

const authors = [
  '张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十',
  '程序员小明', '前端开发者', '技术达人', '架构师老王', 'AI研究员',
  '产品经理小张', '设计师阿美', '运营专家'
];

const sources = [
  '知乎专栏', '回答', '文章', '想法', '视频', '圈子讨论'
];

const timeAgo = [
  '刚刚', '5 分钟前', '10 分钟前', '30 分钟前', '1 小时前', 
  '2 小时前', '5 小时前', '昨天', '2 天前', '3 天前', '1 周前'
];

const tags = [
  '前端开发', 'React', 'Vue', 'TypeScript', 'JavaScript',
  '人工智能', '机器学习', '深度学习', 'ChatGPT', 'AI',
  '产品经理', '用户体验', '互联网', '创业', '投资',
  '程序员', '职场', '面试', '算法', '数据结构'
];

const excerptTemplates = [
  '这是一个非常有深度的问题。从技术角度来看，{query}涉及到多个层面的考量。首先，我们需要理解其核心原理，然后才能更好地应用到实际场景中...',
  '关于{query}，我想分享一些个人经验。在过去的工作中，我遇到过类似的问题，通过不断尝试和总结，最终找到了一些有效的解决方案...',
  '{query}这个话题其实很有意思。很多人可能只看到表面现象，但如果深入分析，你会发现其中蕴含着许多值得思考的点...',
  '作为一名从业多年的专业人士，我对{query}有一些自己的见解。希望能够帮助到正在寻找答案的朋友们...',
  '谈到{query}，不得不提到它的发展历程。从最初的概念到现在的广泛应用，经历了很多变化和演进...',
  '这个问题让我想起了之前做的一个项目。当时我们团队花了很多时间研究{query}相关的技术方案...',
  '{query}是当下非常热门的话题。无论是在学术界还是工业界，都有大量的研究和实践正在进行中...',
  '我认为要理解{query}，首先需要从基础概念入手。只有打好基础，才能在此之上构建更复杂的知识体系...'
];

const titleTemplates = [
  '如何理解{query}？这篇文章给你答案',
  '{query}入门指南：从零开始学习',
  '深入浅出{query}：核心概念解析',
  '关于{query}，这些是你必须知道的',
  '{query}最佳实践：经验分享',
  '为什么{query}如此重要？',
  '{query}的未来发展趋势分析',
  '一文读懂{query}的核心要点',
  '{query}常见问题解答FAQ',
  '从实战角度谈{query}的应用'
];

function getRandomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomTags(): string[] {
  const count = Math.floor(Math.random() * 3) + 1;
  const shuffled = [...tags].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function generateMockResults(query: string, count: number = 20, offset: number = 0): SearchResultItem[] {
  const results: SearchResultItem[] = [];
  const displayQuery = query || '搜索内容';
  
  for (let i = 0; i < count; i++) {
    const id = `result-${offset + i}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const titleTemplate = getRandomItem(titleTemplates);
    const excerptTemplate = getRandomItem(excerptTemplates);
    
    results.push({
      id,
      title: titleTemplate.replace('{query}', displayQuery),
      excerpt: excerptTemplate.replace('{query}', displayQuery),
      author: getRandomItem(authors),
      source: getRandomItem(sources),
      time: getRandomItem(timeAgo),
      upvotes: Math.floor(Math.random() * 10000),
      comments: Math.floor(Math.random() * 500),
      tags: getRandomTags(),
      isOrg: Math.random() > 0.8,
    });
  }
  
  return results;
}

export const TOTAL_RESULTS = 1000; // 模拟总结果数

// 右侧栏数据
export const sidebarData = {
  helpCenter: {
    title: '帮助中心',
    links: [
      { text: '新手指南', href: '#' },
      { text: '如何提问', href: '#' },
      { text: '如何回答', href: '#' },
    ]
  },
  reportCenter: {
    title: '举报中心',
    links: [
      { text: '举报内容', href: '#' },
      { text: '举报用户', href: '#' },
      { text: '举报侵权', href: '#' },
    ],
    moreLinks: [
      { text: '违规公示', href: '#' },
      { text: '社区管理', href: '#' },
    ]
  },
  aboutZhihu: {
    title: '关于知乎',
    links: [
      { text: '知乎协议', href: '#' },
      { text: '隐私政策', href: '#' },
      { text: '知识产权保护', href: '#' },
    ],
    moreLinks: [
      { text: '商务合作', href: '#' },
      { text: '开放平台', href: '#' },
      { text: '联系我们', href: '#' },
    ]
  },
  legalInfo: [
    '© 2011-2026 知乎 Zhihu.com 京 ICP 证 110745 号',
    '京公网安备 11010802010035 号 出版物经营许可证'
  ]
};

