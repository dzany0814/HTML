'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Skeleton, Dropdown } from 'antd';
import { 
  SearchOutlined, 
  QuestionCircleOutlined, 
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  DownOutlined,
  LikeOutlined,
  MessageOutlined,
  BulbOutlined,
  SunOutlined,
  MoonOutlined
} from '@ant-design/icons';
import { TABS, generateMockResults, sidebarData, SearchResultItem, TOTAL_RESULTS } from './mock';
import styles from './search.module.css';

interface SearchPageClientProps {
  initialQuery: string;
  initialType: string;
}

const ITEMS_PER_PAGE = 10;

export default function SearchPageClient({ initialQuery, initialType }: SearchPageClientProps) {
  const router = useRouter();
  
  // 状态管理
  const [query, setQuery] = useState(initialQuery);
  const [inputValue, setInputValue] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState(initialType);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  
  // Refs
  const sentinelRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // 初始化加载
  useEffect(() => {
    if (initialQuery) {
      loadResults(initialQuery);
    }
  }, []);

  // 加载结果
  const loadResults = useCallback(async (searchQuery: string) => {
    setIsLoading(true);
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 700));
    const newResults = generateMockResults(searchQuery, 50);
    setResults(newResults);
    setVisibleCount(ITEMS_PER_PAGE);
    setHasMore(true);
    setIsLoading(false);
  }, []);

  // 搜索提交
  const handleSearch = useCallback((e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim()) return;
    
    setQuery(inputValue);
    router.push(`/search?q=${encodeURIComponent(inputValue)}&type=${activeTab}`);
    loadResults(inputValue);
  }, [inputValue, activeTab, router, loadResults]);

  // Tab切换
  const handleTabChange = useCallback((tabKey: string) => {
    setActiveTab(tabKey);
    router.push(`/search?q=${encodeURIComponent(query)}&type=${tabKey}`);
    setVisibleCount(ITEMS_PER_PAGE);
    loadResults(query);
  }, [query, router, loadResults]);

  // 主题切换
  const toggleTheme = useCallback(() => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  }, [theme]);

  // 无限滚动
  useEffect(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading && !isLoadingMore) {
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
  }, [hasMore, isLoading, isLoadingMore, visibleCount, results.length]);

  // 加载更多
  const loadMore = useCallback(async () => {
    if (visibleCount >= results.length && results.length < TOTAL_RESULTS) {
      setIsLoadingMore(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      const moreResults = generateMockResults(query, 20, results.length);
      setResults(prev => [...prev, ...moreResults]);
      setVisibleCount(prev => prev + ITEMS_PER_PAGE);
      setIsLoadingMore(false);
    } else if (visibleCount < results.length) {
      setVisibleCount(prev => Math.min(prev + ITEMS_PER_PAGE, results.length));
    } else {
      setHasMore(false);
    }
  }, [visibleCount, results, query]);

  // 渲染Header
  const renderHeader = () => (
    <header className="AppHeader css-iilrph" role="banner">
      <div className={styles.headerInner}>
        {/* Logo */}
        <a href="/" aria-label="知乎" className={styles.logo}>
          <span className={styles.logoIcon}>知</span>
          <span>知乎</span>
        </a>

        {/* Navigation */}
        <nav className={styles.headerNav}>
          <a href="#" className="css-1xvhq7k">
            <div className="css-c400lu">关注</div>
          </a>
          <a href="#" className="css-1xvhq7k">
            <div className="css-c400lu">推荐</div>
          </a>
          <a href="#" className="css-1xvhq7k">
            <div className="css-c400lu">热榜</div>
          </a>
          <a href="#" className="css-1xvhq7k">
            <div className="css-c400lu">专栏</div>
          </a>
          <a href="#" className="css-1xvhq7k">
            <div className="css-c400lu">
              圈子
              <span className="css-xd86it">New</span>
            </div>
          </a>
          <span className={styles.navDivider} />
          <a href="#" className="css-1xvhq7k">
            <div className="css-c400lu">付费咨询</div>
          </a>
          <a href="#" className="css-1xvhq7k">
            <div className="css-c400lu">知学堂</div>
          </a>
        </nav>

        {/* Right Section */}
        <div className={styles.headerRight}>
          {/* Search Bar */}
          <div className="SearchBar" role="search">
            <form className="SearchBar-tool" onSubmit={handleSearch}>
              <label className="SearchBar-input">
                <input
                  type="text"
                  className="Input"
                  placeholder="搜索知乎内容"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  role="combobox"
                  aria-expanded="false"
                  aria-autocomplete="list"
                />
                <button 
                  type="submit" 
                  className="Button SearchBar-searchButton Button--primary"
                  aria-label="搜索"
                >
                  <SearchOutlined className={styles.searchIcon} />
                </button>
              </label>
            </form>
          </div>

          {/* 直答按钮 */}
          <button className={styles.zhidaButton}>
            <BulbOutlined className={styles.zhidaIcon} />
            直答
          </button>

          {/* 主题切换 */}
          <button 
            className={styles.themeToggle}
            onClick={toggleTheme}
            aria-label="切换主题"
          >
            {theme === 'light' ? <MoonOutlined /> : <SunOutlined />}
          </button>

          {/* 登录按钮 */}
          <button className="Button Button--primary Button--blue">
            登录 / 注册
          </button>
        </div>
      </div>
    </header>
  );

  // 渲染Tabs
  const renderTabs = () => (
    <div className="SearchTabs">
      <div className="SearchTabs-inner">
        <div className="SearchTabs-actions">
          <ul className="Tabs" role="tablist">
            {TABS.map((tab) => (
              <li key={tab.key} className="Tabs-item" role="tab">
                <a
                  href="#"
                  className={`Tabs-link ${activeTab === tab.key ? 'is-active' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleTabChange(tab.key);
                  }}
                  aria-controls="SearchMain"
                  aria-selected={activeTab === tab.key}
                >
                  {tab.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );

  // 渲染结果项
  const renderResultItem = (item: SearchResultItem) => (
    <div key={item.id} className={styles.resultItem} role="listitem">
      <h2 className={styles.resultTitle}>{item.title}</h2>
      <div className={styles.resultMeta}>
        <span className={styles.resultAuthor}>{item.author}</span>
        <span className={styles.resultSource}>{item.source}</span>
        <span>{item.time}</span>
      </div>
      <p className={styles.resultExcerpt}>{item.excerpt}</p>
      {item.tags && item.tags.length > 0 && (
        <div className={styles.resultTags}>
          {item.tags.map((tag, idx) => (
            <span key={idx} className={styles.resultTag}>{tag}</span>
          ))}
        </div>
      )}
      <div className={styles.resultStats}>
        <span className={styles.statItem}>
          <LikeOutlined />
          {item.upvotes.toLocaleString()} 赞同
        </span>
        <span className={styles.statItem}>
          <MessageOutlined />
          {item.comments} 评论
        </span>
      </div>
    </div>
  );

  // 渲染骨架屏
  const renderSkeleton = () => (
    <div className={styles.skeletonWrapper}>
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className={styles.skeletonItem}>
          <Skeleton active paragraph={{ rows: 3 }} />
        </div>
      ))}
    </div>
  );

  // 渲染侧边栏
  const renderSidebar = () => (
    <aside className={`${styles.sidebar} css-knqde css-1ibqjix`}>
      <footer role="contentinfo">
        {/* 帮助中心 */}
        <div className={styles.sidebarCard}>
          <h3 className={styles.sidebarTitle}>
            <QuestionCircleOutlined className={styles.sidebarIcon} />
            {sidebarData.helpCenter.title}
          </h3>
          <div className={styles.sidebarLinks}>
            {sidebarData.helpCenter.links.map((link, idx) => (
              <a key={idx} href={link.href} className={styles.sidebarLink}>
                {link.text}
              </a>
            ))}
          </div>
        </div>

        {/* 举报中心 */}
        <div className={styles.sidebarCard}>
          <h3 className={styles.sidebarTitle}>
            <ExclamationCircleOutlined className={styles.sidebarIcon} />
            {sidebarData.reportCenter.title}
          </h3>
          <div className={styles.sidebarLinks}>
            {sidebarData.reportCenter.links.map((link, idx) => (
              <a key={idx} href={link.href} className={styles.sidebarLink}>
                {link.text}
              </a>
            ))}
            <Dropdown
              menu={{
                items: sidebarData.reportCenter.moreLinks.map((link, idx) => ({
                  key: idx,
                  label: <a href={link.href}>{link.text}</a>,
                })),
              }}
              trigger={['click']}
            >
              <span className={`${styles.moreButton} css-1kxql2v`}>
                更多 <DownOutlined />
              </span>
            </Dropdown>
          </div>
        </div>

        {/* 关于知乎 */}
        <div className={styles.sidebarCard}>
          <h3 className={styles.sidebarTitle}>
            <InfoCircleOutlined className={styles.sidebarIcon} />
            {sidebarData.aboutZhihu.title}
          </h3>
          <div className={styles.sidebarLinks}>
            {sidebarData.aboutZhihu.links.map((link, idx) => (
              <a key={idx} href={link.href} className={styles.sidebarLink}>
                {link.text}
              </a>
            ))}
            <Dropdown
              menu={{
                items: sidebarData.aboutZhihu.moreLinks.map((link, idx) => ({
                  key: idx,
                  label: <a href={link.href}>{link.text}</a>,
                })),
              }}
              trigger={['click']}
            >
              <span className={`${styles.moreButton} css-1kxql2v`}>
                更多 <DownOutlined />
              </span>
            </Dropdown>
          </div>
        </div>

        {/* 法律信息 */}
        <div className={styles.legalInfo}>
          {sidebarData.legalInfo.map((text, idx) => (
            <div key={idx}>{text}</div>
          ))}
        </div>
      </footer>
    </aside>
  );

  // 可见的结果
  const visibleResults = results.slice(0, visibleCount);

  return (
    <>
      {/* Loading Bar */}
      <div className={`LoadingBar ${isLoading ? 'is-loading' : ''}`} />

      {/* Header */}
      {renderHeader()}

      {/* Header Spacer */}
      <div className={styles.headerSpacer} />

      {/* Tabs */}
      {renderTabs()}

      {/* Main Content */}
      <main className="App-main" role="main">
        <div className="Search-container">
          {/* Left Column - Search Results */}
          <div className="SearchMain" id="SearchMain">
            <div className="ListShortcut">
              {query && (
                <div className={styles.listHeader}>
                  找到约 {TOTAL_RESULTS.toLocaleString()} 条「{query}」的搜索结果
                </div>
              )}
              
              <div className="List">
                {isLoading ? (
                  renderSkeleton()
                ) : (
                  <div role="list">
                    {visibleResults.map(renderResultItem)}
                  </div>
                )}
              </div>

              {/* Load More */}
              {!isLoading && results.length > 0 && (
                <>
                  {hasMore ? (
                    <div className={styles.loadMore}>
                      {isLoadingMore ? '正在加载更多…' : '向下滚动加载更多'}
                    </div>
                  ) : (
                    <div className={styles.noMore}>
                      —— 没有更多内容了 ——
                    </div>
                  )}
                  <div ref={sentinelRef} className={styles.loadMoreSentinel} />
                </>
              )}

              {/* Empty State */}
              {!isLoading && results.length === 0 && query && (
                <div className={styles.noMore}>
                  没有找到相关结果，换个关键词试试？
                </div>
              )}

              {/* Initial State */}
              {!isLoading && !query && (
                <div className={styles.noMore}>
                  输入关键词开始搜索
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Sidebar */}
          {renderSidebar()}
        </div>
      </main>
    </>
  );
}

