'use client';

import React from 'react';
import Link from 'next/link';
import { Button, Popconfirm, message } from 'antd';
import Header from './components/Header';
import Footer from './components/Footer';
import { useAuth } from './context/AuthContext';
import { 
  RocketOutlined,
  ArrowRightOutlined,
  FireOutlined,
  ThunderboltOutlined,
  SafetyCertificateOutlined,
  CustomerServiceOutlined,
  CalculatorOutlined,
  AppstoreOutlined,
  SearchOutlined,
  ReadOutlined,
  ClockCircleOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import { newsData, toolsData, statsData } from './data/mock';
import styles from './home.module.css';

export default function HomeClient() {
  const { isAdmin } = useAuth();
  const router = useRouter();
  const featuredNews = newsData.filter(n => n.featured);
  const latestNews = newsData.slice(0, 6);
  const popularTools = toolsData.filter(t => t.popular);

  const getToolIcon = (iconName: string) => {
    const icons: Record<string, React.ReactNode> = {
      'CalculatorOutlined': <CalculatorOutlined />,
      'AppstoreOutlined': <AppstoreOutlined />,
      'SearchOutlined': <SearchOutlined />,
      'PieChartOutlined': <CalculatorOutlined />,
    };
    return icons[iconName] || <AppstoreOutlined />;
  };

  // 管理员操作
  const handleEdit = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    router.push(`/admin/content/${id}/edit`);
  };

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
      router.refresh();
    } catch {
      message.error('删除失败');
    }
  };

  const handleCreate = (type: 'news' | 'tool') => {
    router.push(`/admin/content?action=create&type=${type}`);
  };

  return (
    <>
      <Header />
      
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroBackground} />
        <div className={styles.heroContent}>
          <div className={styles.heroText}>
            <span className={styles.heroBadge}>
              <ThunderboltOutlined /> 专业 · 实用 · 免费
            </span>
            <h1 className={styles.heroTitle}>
              亚马逊卖家的
              <span className={styles.highlight}>一站式</span>
              资讯平台
            </h1>
            <p className={styles.heroDesc}>
              提供最新政策解读、运营技巧、选品攻略和实用工具，
              助力您的跨境电商事业腾飞
            </p>
            <div className={styles.heroBtns}>
              <Link href="/news" className={`btn btn-primary ${styles.heroBtn}`}>
                <ReadOutlined /> 浏览资讯
              </Link>
              <Link href="/tools" className={`btn btn-outline ${styles.heroBtn}`}>
                <RocketOutlined /> 使用工具
              </Link>
            </div>
          </div>
          
          {/* Stats */}
          <div className={styles.stats}>
            {statsData.map((stat, idx) => (
              <div key={idx} className={styles.statItem}>
                <span className={styles.statValue}>{stat.value}</span>
                <span className={styles.statLabel}>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured News */}
      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitle}>
              <FireOutlined className={styles.sectionIcon} />
              <h2>热门资讯</h2>
              {isAdmin && (
                <Button
                  type="primary"
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={() => handleCreate('news')}
                  className={styles.adminCreateBtn}
                >
                  新建
                </Button>
              )}
            </div>
            <Link href="/news" className={styles.sectionMore}>
              查看全部 <ArrowRightOutlined />
            </Link>
          </div>
          
          <div className={styles.featuredGrid}>
            {featuredNews.map((news, idx) => (
              <div key={news.id} className={styles.cardWrapper}>
                <Link 
                  href={`/news/${news.id}`}
                  className={`${styles.featuredCard} ${idx === 0 ? styles.featuredMain : ''}`}
                >
                  <div className={styles.featuredImage}>
                    <div className={styles.featuredImagePlaceholder}>
                      <ReadOutlined />
                    </div>
                  </div>
                  <div className={styles.featuredContent}>
                    <span className={styles.category}>{news.category === 'policy' ? '政策解读' : news.category === 'operation' ? '运营技巧' : '选品攻略'}</span>
                    <h3 className={styles.featuredTitle}>{news.title}</h3>
                    <p className={styles.featuredExcerpt}>{news.excerpt}</p>
                    <div className={styles.featuredMeta}>
                      <span><ClockCircleOutlined /> {news.readTime}分钟阅读</span>
                      <span><EyeOutlined /> {news.views.toLocaleString()}</span>
                    </div>
                  </div>
                </Link>
                {isAdmin && (
                  <div className={styles.cardAdminActions}>
                    <Button size="small" icon={<EditOutlined />} onClick={(e) => handleEdit(news.id, e)} />
                    <Popconfirm
                      title="确认删除"
                      description="删除后无法恢复"
                      onConfirm={(e) => handleDelete(news.id, e as unknown as React.MouseEvent)}
                      okText="确认"
                      cancelText="取消"
                      okButtonProps={{ danger: true }}
                    >
                      <Button size="small" danger icon={<DeleteOutlined />} onClick={(e) => e.stopPropagation()} />
                    </Popconfirm>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tools Section */}
      <section className={`${styles.section} ${styles.toolsSection}`}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitle}>
              <RocketOutlined className={styles.sectionIcon} />
              <h2>热门工具</h2>
              {isAdmin && (
                <Button
                  type="primary"
                  size="small"
                  icon={<PlusOutlined />}
                  onClick={() => handleCreate('tool')}
                  className={styles.adminCreateBtn}
                >
                  新建
                </Button>
              )}
            </div>
            <Link href="/tools" className={styles.sectionMore}>
              查看全部 <ArrowRightOutlined />
            </Link>
          </div>
          
          <div className={styles.toolsGrid}>
            {popularTools.map((tool) => (
              <Link key={tool.id} href={tool.href} className={styles.toolCard}>
                {tool.badge && (
                  <span className={`${styles.toolBadge} ${tool.badge === '热门' ? styles.badgeHot : styles.badgeNew}`}>
                    {tool.badge}
                  </span>
                )}
                <div className={styles.toolIcon}>
                  {getToolIcon(tool.icon)}
                </div>
                <h3 className={styles.toolName}>{tool.name}</h3>
                <p className={styles.toolDesc}>{tool.description}</p>
                <span className={styles.toolLink}>
                  立即使用 <ArrowRightOutlined />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Latest News */}
      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitle}>
              <ReadOutlined className={styles.sectionIcon} />
              <h2>最新资讯</h2>
            </div>
            <Link href="/news" className={styles.sectionMore}>
              查看全部 <ArrowRightOutlined />
            </Link>
          </div>
          
          <div className={styles.newsGrid}>
            {latestNews.map((news) => (
              <div key={news.id} className={styles.cardWrapper}>
                <Link href={`/news/${news.id}`} className={styles.newsCard}>
                  <div className={styles.newsContent}>
                    <div className={styles.newsTags}>
                      {news.tags.slice(0, 2).map((tag, idx) => (
                        <span key={idx} className={styles.newsTag}>{tag}</span>
                      ))}
                    </div>
                    <h3 className={styles.newsTitle}>{news.title}</h3>
                    <p className={styles.newsExcerpt}>{news.excerpt}</p>
                    <div className={styles.newsMeta}>
                      <span>{news.author}</span>
                      <span>{news.publishDate}</span>
                    </div>
                  </div>
                </Link>
                {isAdmin && (
                  <div className={styles.cardAdminActions}>
                    <Button size="small" icon={<EditOutlined />} onClick={(e) => handleEdit(news.id, e)} />
                    <Popconfirm
                      title="确认删除"
                      description="删除后无法恢复"
                      onConfirm={(e) => handleDelete(news.id, e as unknown as React.MouseEvent)}
                      okText="确认"
                      cancelText="取消"
                      okButtonProps={{ danger: true }}
                    >
                      <Button size="small" danger icon={<DeleteOutlined />} onClick={(e) => e.stopPropagation()} />
                    </Popconfirm>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className={`${styles.section} ${styles.featuresSection}`}>
        <div className={styles.container}>
          <div className={styles.featuresHeader}>
            <h2>为什么选择我们</h2>
            <p>专注亚马逊卖家服务，提供最专业的资讯和工具</p>
          </div>
          
          <div className={styles.featuresGrid}>
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>
                <ThunderboltOutlined />
              </div>
              <h3>实时更新</h3>
              <p>第一时间发布亚马逊政策变化、平台动态等重要资讯</p>
            </div>
            
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>
                <SafetyCertificateOutlined />
              </div>
              <h3>专业可靠</h3>
              <p>资深跨境电商从业者团队，内容经过严格审核</p>
            </div>
            
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>
                <RocketOutlined />
              </div>
              <h3>免费工具</h3>
              <p>提供多种实用计算工具，助力日常运营决策</p>
            </div>
            
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>
                <CustomerServiceOutlined />
              </div>
              <h3>社区支持</h3>
              <p>与众多卖家交流经验，共同成长</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={styles.ctaSection}>
        <div className={styles.container}>
          <div className={styles.ctaContent}>
            <h2>开始使用免费工具</h2>
            <p>FBA利润计算器、选品分析工具等，助力您的亚马逊之旅</p>
            <Link href="/tools" className={`btn btn-primary ${styles.ctaBtn}`}>
              <RocketOutlined /> 立即体验
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}

