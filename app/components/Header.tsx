'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  SearchOutlined, 
  MenuOutlined,
  SunOutlined,
  MoonOutlined,
  HomeOutlined,
  FileTextOutlined,
  ToolOutlined,
  CalculatorOutlined,
  AppstoreOutlined,
  RocketOutlined,
  ControlOutlined
} from '@ant-design/icons';
import styles from './Header.module.css';

const navItems = [
  { href: '/', label: '首页', icon: <HomeOutlined /> },
  { href: '/news', label: '资讯', icon: <FileTextOutlined /> },
  { href: '/tools', label: '工具箱', icon: <ToolOutlined /> },
  { href: '/tools/calculator', label: '利润计算', icon: <CalculatorOutlined /> },
  { href: '/tools/products', label: '选品分析', icon: <AppstoreOutlined /> },
];

export default function Header() {
  const pathname = usePathname();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [searchValue, setSearchValue] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchValue.trim()) {
      window.location.href = `/news?q=${encodeURIComponent(searchValue)}`;
    }
  };

  return (
    <header className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`} role="banner">
      <div className={styles.headerInner}>
        {/* Logo */}
        <Link href="/" className={styles.logo}>
          <span className={styles.logoIcon}>
            <RocketOutlined />
          </span>
          <span className={styles.logoText}>
            <span className={styles.logoMain}>Amazon</span>
            <span className={styles.logoSub}>卖家资讯站</span>
          </span>
        </Link>

        {/* Navigation */}
        <nav className={styles.nav}>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.navLink} ${pathname === item.href ? styles.active : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Right Section */}
        <div className={styles.headerRight}>
          {/* Search */}
          <form className={styles.searchForm} onSubmit={handleSearch} role="search">
            <input
              type="text"
              placeholder="搜索资讯、工具..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className={styles.searchInput}
            />
            <button type="submit" className={styles.searchBtn} aria-label="搜索">
              <SearchOutlined />
            </button>
          </form>

          {/* Console Button */}
          <Link 
            href="/admin"
            className={styles.consoleBtn}
            title="进入后台管理系统"
          >
            <ControlOutlined />
            <span>控制台</span>
          </Link>

          {/* Theme Toggle */}
          <button 
            className={styles.themeBtn}
            onClick={toggleTheme}
            aria-label="切换主题"
          >
            {theme === 'light' ? <MoonOutlined /> : <SunOutlined />}
          </button>

          {/* Mobile Menu */}
          <button className={styles.menuBtn} aria-label="菜单">
            <MenuOutlined />
          </button>
        </div>
      </div>
    </header>
  );
}
