'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Skeleton, Button, Popconfirm, message } from 'antd';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { 
  SearchOutlined,
  ClockCircleOutlined,
  EyeOutlined,
  UserOutlined,
  FireOutlined,
  TagOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined
} from '@ant-design/icons';
import { newsData, newsCategories, getMoreNews, NewsItem } from '../data/mock';
import styles from './news.module.css';

interface NewsClientProps {
  initialQuery: string;
  initialCategory: string;
}

const ITEMS_PER_PAGE = 10;

export default function NewsClient({ initialQuery, initialCategory }: NewsClientProps) {
  const router = useRouter();
  const { isAdmin } = useAuth();
  
  const [query, setQuery] = useState(initialQuery);
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [isLoading, setIsLoading] = useState(false);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  
  const sentinelRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // 管理员删除内容
  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      const res = await fetch(`/api/admin/content/${id}/delete`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json();
        message.error(data?.error || '删除失败');
        return;
      }

      message.success('删除成功');
      // 从列表中移除
      setNews(prev => prev.filter(n => n.id !== id));
    } catch {
      message.error('删除失败');
    }
  };

  // 管理员编辑内容
  const handleEdit = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    router.push(`/admin/content/${id}/edit`);
  };

  // 管理员新建内容
  const handleCreate = () => {
    router.push('/admin/content?action=create&type=news');
  };

  // 初始加载
  useEffect(() => {
    loadNews();
  }, [query, activeCategory]);

  const loadNews = async () => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    let filtered = [...newsData];
    
    // 按分类筛选
    if (activeCategory !== 'all') {
      filtered = filtered.filter(n => n.category === activeCategory);
    }
    
    // 按关键词搜索
    if (query) {
      const q = query.toLowerCase();
      filtered = filtered.filter(n => 
        n.title.toLowerCase().includes(q) || 
        n.excerpt.toLowerCase().includes(q) ||
        n.tags.some(t => t.toLowerCase().includes(q))
      );
    }
    
    setNews(filtered);
    setPage(0);
    setHasMore(true);
    setIsLoading(false);
  };

  // 搜索
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setQuery(searchInput);
    router.push(`/news?q=${encodeURIComponent(searchInput)}&category=${activeCategory}`);
  };

  // 切换分类
  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    router.push(`/news?q=${encodeURIComponent(query)}&category=${cat}`);
  };

  // 无限滚动
  useEffect(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading) {
          loadMore();
        }
      },
      { rootMargin: '100px' }
    );

    if (sentinelRef.current) {
      observerRef.current.observe(sentinelRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [hasMore, isLoading, page]);

  const loadMore = useCallback(async () => {
    if (page >= 5) {
      setHasMore(false);
      return;
    }
    
    // 使用唯一的 key 前缀避免重复
    const nextPage = page + 1;
    const moreNews = getMoreNews(nextPage, ITEMS_PER_PAGE, `page${nextPage}`);
    setNews(prev => [...prev, ...moreNews]);
    setPage(nextPage);
  }, [page]);

  const getCategoryLabel = (key: string) => {
    const cat = newsCategories.find(c => c.key === key);
    return cat?.label || key;
  };

  // 显示所有已加载的新闻
  const visibleNews = news;

  return (
    <>
      <Header />
      
      <main className={styles.main}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div className={styles.container}>
            <div className={styles.pageTitleRow}>
              <h1 className={styles.pageTitle}>
                <FireOutlined /> 亚马逊资讯
              </h1>
              {isAdmin && (
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={handleCreate}
                  className={styles.createBtn}
                >
                  新建资讯
                </Button>
              )}
            </div>
            <p className={styles.pageDesc}>最新政策解读、运营技巧、选品攻略，助您掌握跨境电商动态</p>
            
            {/* Search Bar */}
            <form className={styles.searchForm} onSubmit={handleSearch}>
              <input
                type="text"
                placeholder="搜索资讯..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className={styles.searchInput}
              />
              <button type="submit" className={styles.searchBtn}>
                <SearchOutlined /> 搜索
              </button>
            </form>
          </div>
        </div>

        {/* Categories */}
        <div className={styles.categoriesWrapper}>
          <div className={styles.container}>
            <div className={styles.categories}>
              {newsCategories.map((cat) => (
                <button
                  key={cat.key}
                  className={`${styles.categoryBtn} ${activeCategory === cat.key ? styles.active : ''}`}
                  onClick={() => handleCategoryChange(cat.key)}
                >
                  {cat.label}
                  <span className={styles.categoryCount}>{cat.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* News List */}
        <div className={styles.container}>
          <div className={styles.content}>
            <div className={styles.newsList}>
              {isLoading ? (
                <div className={styles.skeletonList}>
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className={styles.skeletonItem}>
                      <Skeleton active paragraph={{ rows: 3 }} />
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {visibleNews.map((item) => (
                    <div key={item.id} className={styles.newsItemWrapper}>
                      <Link href={`/news/${item.id}`} className={styles.newsItem}>
                        <div className={styles.newsItemContent}>
                          <div className={styles.newsItemHeader}>
                            <span className={styles.newsCategory}>{getCategoryLabel(item.category)}</span>
                            <span className={styles.newsDate}>{item.publishDate}</span>
                          </div>
                          <h2 className={styles.newsTitle}>{item.title}</h2>
                          <p className={styles.newsExcerpt}>{item.excerpt}</p>
                          <div className={styles.newsMeta}>
                            <span className={styles.metaItem}>
                              <UserOutlined /> {item.author}
                            </span>
                            <span className={styles.metaItem}>
                              <ClockCircleOutlined /> {item.readTime}分钟阅读
                            </span>
                            <span className={styles.metaItem}>
                              <EyeOutlined /> {item.views.toLocaleString()}
                            </span>
                          </div>
                          <div className={styles.newsTags}>
                            {item.tags.map((tag, idx) => (
                              <span key={idx} className={styles.newsTag}>
                                <TagOutlined /> {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </Link>
                      {isAdmin && (
                        <div className={styles.adminActions}>
                          <Button
                            size="small"
                            icon={<EditOutlined />}
                            onClick={(e) => handleEdit(item.id, e)}
                            className={styles.editBtn}
                          >
                            编辑
                          </Button>
                          <Popconfirm
                            title="确认删除"
                            description="删除后无法恢复，确定要删除吗？"
                            onConfirm={(e) => handleDelete(item.id, e as unknown as React.MouseEvent)}
                            okText="确认"
                            cancelText="取消"
                            okButtonProps={{ danger: true }}
                          >
                            <Button
                              size="small"
                              danger
                              icon={<DeleteOutlined />}
                              onClick={(e) => e.preventDefault()}
                            >
                              删除
                            </Button>
                          </Popconfirm>
                        </div>
                      )}
                    </div>
                  ))}
                  
                  {/* Load More */}
                  {hasMore ? (
                    <div className={styles.loadMore}>
                      <div ref={sentinelRef} />
                      正在加载更多...
                    </div>
                  ) : (
                    <div className={styles.noMore}>
                      —— 没有更多内容了 ——
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Sidebar */}
            <aside className={styles.sidebar}>
              <div className={styles.sidebarCard}>
                <h3 className={styles.sidebarTitle}>热门标签</h3>
                <div className={styles.tagCloud}>
                  {['FBA', 'PPC广告', '选品', 'Listing优化', '品牌注册', 'Prime Day', '物流', '定价'].map(tag => (
                    <span key={tag} className={styles.tagItem}>{tag}</span>
                  ))}
                </div>
              </div>
              
              <div className={styles.sidebarCard}>
                <h3 className={styles.sidebarTitle}>推荐工具</h3>
                <div className={styles.toolLinks}>
                  <Link href="/tools/calculator" className={styles.toolLink}>
                    FBA利润计算器
                  </Link>
                  <Link href="/tools/products" className={styles.toolLink}>
                    选品分析工具
                  </Link>
                  <Link href="/tools/keywords" className={styles.toolLink}>
                    关键词研究
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

