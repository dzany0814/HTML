'use client';

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  PlusOutlined, 
  FileTextOutlined, 
  ToolOutlined, 
  DashboardOutlined,
  CloseOutlined,
  SettingOutlined
} from '@ant-design/icons';
import { useRouter } from 'next/navigation';
import styles from './AdminFloatingButton.module.css';

export default function AdminFloatingButton() {
  const { isAdmin, loading, user, logout } = useAuth();
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);

  if (loading || !isAdmin) {
    return null;
  }

  const actions = [
    {
      icon: <FileTextOutlined />,
      label: '新建资讯',
      onClick: () => {
        router.push('/admin/content?action=create&type=news');
        setExpanded(false);
      },
    },
    {
      icon: <ToolOutlined />,
      label: '新建工具',
      onClick: () => {
        router.push('/admin/content?action=create&type=tool');
        setExpanded(false);
      },
    },
    {
      icon: <DashboardOutlined />,
      label: '后台管理',
      onClick: () => {
        router.push('/admin');
        setExpanded(false);
      },
    },
  ];

  return (
    <div className={styles.container}>
      {/* 用户信息 */}
      {expanded && (
        <div className={styles.userInfo}>
          <span className={styles.userEmail}>{user?.email}</span>
          <button onClick={() => { logout(); setExpanded(false); }} className={styles.logoutBtn}>
            退出
          </button>
        </div>
      )}

      {/* 展开的操作菜单 */}
      <div className={`${styles.actions} ${expanded ? styles.expanded : ''}`}>
        {actions.map((action, index) => (
          <button
            key={index}
            className={styles.actionBtn}
            onClick={action.onClick}
            style={{ transitionDelay: expanded ? `${index * 50}ms` : '0ms' }}
          >
            {action.icon}
            <span>{action.label}</span>
          </button>
        ))}
      </div>

      {/* 主按钮 */}
      <button
        className={`${styles.mainBtn} ${expanded ? styles.active : ''}`}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? <CloseOutlined /> : <SettingOutlined />}
        {!expanded && <span className={styles.mainLabel}>管理</span>}
      </button>
    </div>
  );
}


