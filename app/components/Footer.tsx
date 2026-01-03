'use client';

import React from 'react';
import Link from 'next/link';
import { 
  GithubOutlined, 
  TwitterOutlined, 
  MailOutlined,
  RocketOutlined
} from '@ant-design/icons';
import styles from './Footer.module.css';

const footerLinks = {
  resources: [
    { label: '最新资讯', href: '/news' },
    { label: '运营技巧', href: '/news?category=operation' },
    { label: '政策解读', href: '/news?category=policy' },
    { label: '案例分析', href: '/news?category=case' },
  ],
  tools: [
    { label: 'FBA利润计算器', href: '/tools/calculator' },
    { label: '选品分析工具', href: '/tools/products' },
    { label: '关键词工具', href: '/tools/keywords' },
    { label: '库存管理', href: '/tools/inventory' },
  ],
  about: [
    { label: '关于我们', href: '/about' },
    { label: '联系我们', href: '/contact' },
    { label: '隐私政策', href: '/privacy' },
    { label: '使用条款', href: '/terms' },
  ],
};

export default function Footer() {
  return (
    <footer className={styles.footer} role="contentinfo">
      <div className={styles.footerInner}>
        {/* Brand Section */}
        <div className={styles.brand}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>
              <RocketOutlined />
            </span>
            <span className={styles.logoText}>
              <span className={styles.logoMain}>Amazon</span>
              <span className={styles.logoSub}>卖家资讯站</span>
            </span>
          </div>
          <p className={styles.brandDesc}>
            为亚马逊卖家提供专业的资讯、运营技巧和实用工具，助力您的跨境电商事业腾飞。
          </p>
          <div className={styles.social}>
            <a href="#" aria-label="GitHub"><GithubOutlined /></a>
            <a href="#" aria-label="Twitter"><TwitterOutlined /></a>
            <a href="mailto:contact@example.com" aria-label="Email"><MailOutlined /></a>
          </div>
        </div>

        {/* Links Sections */}
        <div className={styles.linksGroup}>
          <div className={styles.linksCol}>
            <h4 className={styles.linksTitle}>资讯中心</h4>
            <ul className={styles.linksList}>
              {footerLinks.resources.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.linksCol}>
            <h4 className={styles.linksTitle}>实用工具</h4>
            <ul className={styles.linksList}>
              {footerLinks.tools.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.linksCol}>
            <h4 className={styles.linksTitle}>关于</h4>
            <ul className={styles.linksList}>
              {footerLinks.about.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className={styles.copyright}>
        <div className={styles.copyrightInner}>
          <p>© 2024 Amazon卖家资讯站. All rights reserved.</p>
          <p>本站与亚马逊公司无直接关联，仅提供第三方资讯服务。</p>
        </div>
      </div>
    </footer>
  );
}
