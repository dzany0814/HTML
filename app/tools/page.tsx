'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { 
  ToolOutlined,
  CalculatorOutlined,
  AppstoreOutlined,
  SearchOutlined,
  PieChartOutlined,
  FundOutlined,
  InboxOutlined,
  FileSearchOutlined,
  TeamOutlined,
  ArrowRightOutlined
} from '@ant-design/icons';
import { toolsData, toolCategories } from '../data/mock';
import styles from './tools.module.css';

export default function ToolsPage() {
  const [activeCategory, setActiveCategory] = useState('all');

  const getToolIcon = (iconName: string) => {
    const icons: Record<string, React.ReactNode> = {
      'CalculatorOutlined': <CalculatorOutlined />,
      'AppstoreOutlined': <AppstoreOutlined />,
      'SearchOutlined': <SearchOutlined />,
      'PieChartOutlined': <PieChartOutlined />,
      'FundOutlined': <FundOutlined />,
      'InboxOutlined': <InboxOutlined />,
      'FileSearchOutlined': <FileSearchOutlined />,
      'TeamOutlined': <TeamOutlined />,
    };
    return icons[iconName] || <ToolOutlined />;
  };

  const filteredTools = activeCategory === 'all' 
    ? toolsData 
    : toolsData.filter(t => t.category === activeCategory);

  return (
    <>
      <Header />
      
      <main className={styles.main}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div className={styles.container}>
            <h1 className={styles.pageTitle}>
              <ToolOutlined /> 卖家工具箱
            </h1>
            <p className={styles.pageDesc}>
              免费实用的亚马逊卖家工具，助力您的日常运营决策
            </p>
          </div>
        </div>

        {/* Categories */}
        <div className={styles.categoriesWrapper}>
          <div className={styles.container}>
            <div className={styles.categories}>
              {toolCategories.map((cat) => (
                <button
                  key={cat.key}
                  className={`${styles.categoryBtn} ${activeCategory === cat.key ? styles.active : ''}`}
                  onClick={() => setActiveCategory(cat.key)}
                >
                  {cat.label}
                  <span className={styles.categoryCount}>{cat.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Tools Grid */}
        <div className={styles.container}>
          <div className={styles.toolsGrid}>
            {filteredTools.map((tool) => (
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

          {/* Coming Soon */}
          <div className={styles.comingSoon}>
            <h3>更多工具开发中...</h3>
            <p>我们正在不断完善工具箱，敬请期待更多实用功能</p>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

