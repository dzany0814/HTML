'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button, Popconfirm, message } from 'antd';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { useAuth } from '../../context/AuthContext';
import { 
  ArrowLeftOutlined,
  ClockCircleOutlined,
  EyeOutlined,
  UserOutlined,
  TagOutlined,
  ShareAltOutlined,
  HeartOutlined,
  CalendarOutlined,
  EditOutlined,
  DeleteOutlined
} from '@ant-design/icons';
import { newsData, newsCategories } from '../../data/mock';
import styles from './detail.module.css';

interface NewsDetailClientProps {
  id: string;
}

export default function NewsDetailClient({ id }: NewsDetailClientProps) {
  const router = useRouter();
  const { isAdmin } = useAuth();
  
  // 查找新闻
  const news = newsData.find(n => n.id === id);
  
  // 获取相关新闻
  const relatedNews = newsData
    .filter(n => n.id !== id && (news ? n.category === news.category : true))
    .slice(0, 3);

  const getCategoryLabel = (key: string) => {
    const cat = newsCategories.find(c => c.key === key);
    return cat?.label || key;
  };

  // 管理员编辑
  const handleEdit = () => {
    router.push(`/admin/content/${id}/edit`);
  };

  // 管理员删除
  const handleDelete = async () => {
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
      router.push('/news');
    } catch {
      message.error('删除失败');
    }
  };

  if (!news) {
    return (
      <>
        <Header />
        <main className={styles.main}>
          <div className={styles.container}>
            <div className={styles.notFound}>
              <h1>文章未找到</h1>
              <p>抱歉，您访问的文章不存在或已被删除。</p>
              <Link href="/news" className={styles.backBtn}>
                <ArrowLeftOutlined /> 返回资讯列表
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      
      <main className={styles.main}>
        {/* Breadcrumb */}
        <div className={styles.breadcrumb}>
          <div className={styles.container}>
            <Link href="/">首页</Link>
            <span className={styles.separator}>/</span>
            <Link href="/news">资讯</Link>
            <span className={styles.separator}>/</span>
            <Link href={`/news?category=${news.category}`}>{getCategoryLabel(news.category)}</Link>
            <span className={styles.separator}>/</span>
            <span className={styles.current}>{news.title.slice(0, 20)}...</span>
          </div>
        </div>

        <div className={styles.container}>
          <div className={styles.content}>
            {/* Main Article */}
            <article className={styles.article}>
              {/* Admin Actions */}
              {isAdmin && (
                <div className={styles.adminBar}>
                  <span className={styles.adminBadge}>管理员</span>
                  <div className={styles.adminBtns}>
                    <Button
                      icon={<EditOutlined />}
                      onClick={handleEdit}
                      className={styles.editBtn}
                    >
                      编辑文章
                    </Button>
                    <Popconfirm
                      title="确认删除"
                      description="删除后无法恢复，确定要删除吗？"
                      onConfirm={handleDelete}
                      okText="确认"
                      cancelText="取消"
                      okButtonProps={{ danger: true }}
                    >
                      <Button danger icon={<DeleteOutlined />}>
                        删除文章
                      </Button>
                    </Popconfirm>
                  </div>
                </div>
              )}

              <header className={styles.articleHeader}>
                <span className={styles.category}>{getCategoryLabel(news.category)}</span>
                <h1 className={styles.title}>{news.title}</h1>
                
                <div className={styles.meta}>
                  <span className={styles.metaItem}>
                    <UserOutlined /> {news.author}
                  </span>
                  <span className={styles.metaItem}>
                    <CalendarOutlined /> {news.publishDate}
                  </span>
                  <span className={styles.metaItem}>
                    <ClockCircleOutlined /> {news.readTime}分钟阅读
                  </span>
                  <span className={styles.metaItem}>
                    <EyeOutlined /> {news.views.toLocaleString()} 阅读
                  </span>
                </div>

                <div className={styles.tags}>
                  {news.tags.map((tag, idx) => (
                    <span key={idx} className={styles.tag}>
                      <TagOutlined /> {tag}
                    </span>
                  ))}
                </div>
              </header>

              <div className={styles.articleBody}>
                <p className={styles.excerpt}>{news.excerpt}</p>
                
                {/* 模拟文章内容 */}
                <h2>背景介绍</h2>
                <p>
                  在跨境电商快速发展的今天，亚马逊作为全球最大的电商平台之一，
                  持续吸引着众多卖家入驻。然而，随着竞争加剧和平台规则的不断调整，
                  卖家们面临着越来越多的挑战。
                </p>
                
                <h2>核心要点</h2>
                <p>
                  本文将从以下几个方面进行详细分析：
                </p>
                <ul>
                  <li>最新政策变化及其影响</li>
                  <li>实用的运营技巧和策略</li>
                  <li>成功案例分析与经验总结</li>
                  <li>未来趋势预测与建议</li>
                </ul>

                <h2>详细分析</h2>
                <p>
                  根据最新的市场数据和平台动态，我们发现以下几个关键趋势正在形成。
                  首先，产品质量和客户体验变得越来越重要，这直接影响到店铺的权重和排名。
                  其次，品牌建设成为差异化竞争的核心要素，拥有品牌注册的卖家将获得更多优势。
                </p>
                <p>
                  在广告投放方面，精细化运营成为主流。通过数据分析和A/B测试，
                  卖家可以不断优化广告效果，提高投资回报率。同时，站外引流也成为
                  越来越多卖家关注的增长渠道。
                </p>

                <h2>实操建议</h2>
                <p>
                  基于以上分析，我们为卖家朋友们提供以下实操建议：
                </p>
                <ol>
                  <li>持续关注平台政策变化，及时调整运营策略</li>
                  <li>注重产品质量和客户服务，打造良好口碑</li>
                  <li>合理配置广告预算，注重ROI优化</li>
                  <li>积极进行品牌建设，提升竞争壁垒</li>
                  <li>多渠道布局，分散风险</li>
                </ol>

                <h2>总结</h2>
                <p>
                  跨境电商行业机遇与挑战并存。只有不断学习、持续优化，
                  才能在激烈的市场竞争中保持优势。希望本文的分析和建议
                  能够为广大卖家朋友提供有价值的参考。
                </p>
              </div>

              {/* Article Footer */}
              <footer className={styles.articleFooter}>
                <div className={styles.actions}>
                  <button className={styles.actionBtn}>
                    <HeartOutlined /> 点赞
                  </button>
                  <button className={styles.actionBtn}>
                    <ShareAltOutlined /> 分享
                  </button>
                </div>

                <div className={styles.authorCard}>
                  <div className={styles.authorAvatar}>
                    <UserOutlined />
                  </div>
                  <div className={styles.authorInfo}>
                    <h4>{news.author}</h4>
                    <p>资深跨境电商运营专家，专注亚马逊运营研究与实战分享。</p>
                  </div>
                </div>
              </footer>
            </article>

            {/* Sidebar */}
            <aside className={styles.sidebar}>
              <div className={styles.sidebarCard}>
                <h3 className={styles.sidebarTitle}>相关文章</h3>
                <div className={styles.relatedList}>
                  {relatedNews.map((item) => (
                    <Link key={item.id} href={`/news/${item.id}`} className={styles.relatedItem}>
                      <h4>{item.title}</h4>
                      <span className={styles.relatedMeta}>
                        {item.publishDate} · {item.views} 阅读
                      </span>
                    </Link>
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

              <button onClick={() => router.push('/news')} className={styles.backToList}>
                <ArrowLeftOutlined /> 返回资讯列表
              </button>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

