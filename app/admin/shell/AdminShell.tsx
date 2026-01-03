"use client";

import { Layout, Menu, Button, message, Avatar, Dropdown } from "antd";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  DashboardOutlined,
  FileTextOutlined,
  AuditOutlined,
  HistoryOutlined,
  RocketOutlined,
  LogoutOutlined,
  UserOutlined,
  HomeOutlined,
  ReadOutlined,
  AppstoreOutlined,
} from "@ant-design/icons";
import styles from "./AdminShell.module.css";

const { Header, Sider, Content } = Layout;

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  // 登录页面不显示壳
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    message.success("已退出");
    router.replace("/admin/login");
  }

  const menuItems = [
    { key: "/admin", label: "概览", icon: <DashboardOutlined /> },
    { key: "/admin/news", label: "资讯管理", icon: <ReadOutlined /> },
    { key: "/admin/templates/news", label: "模板库", icon: <AppstoreOutlined /> },
    { key: "/admin/content", label: "内容管理", icon: <FileTextOutlined /> },
    { key: "/admin/review", label: "审核队列", icon: <AuditOutlined /> },
    { key: "/admin/audit", label: "审计日志", icon: <HistoryOutlined /> },
  ];

  const userMenuItems = [
    {
      key: "home",
      label: <Link href="/">返回前台</Link>,
      icon: <HomeOutlined />,
    },
    {
      key: "logout",
      label: "退出登录",
      icon: <LogoutOutlined />,
      onClick: logout,
    },
  ];

  return (
    <Layout className={styles.layout}>
      <Sider 
        theme="light" 
        width={240}
        className={styles.sider}
      >
        <div className={styles.logo}>
          <RocketOutlined className={styles.logoIcon} />
          <span className={styles.logoText}>Amazon Hub</span>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[menuItems.find((i) => pathname?.startsWith(i.key) && (i.key === "/admin" ? pathname === "/admin" : true))?.key || "/admin"]}
          items={menuItems}
          onClick={(e) => router.push(e.key)}
          className={styles.menu}
        />
      </Sider>

      <Layout>
        <Header className={styles.header}>
          <div className={styles.headerTitle}>
            {menuItems.find((i) => pathname?.startsWith(i.key) && (i.key === "/admin" ? pathname === "/admin" : true))?.label || "后台管理"}
          </div>
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <div className={styles.userInfo}>
              <Avatar icon={<UserOutlined />} className={styles.avatar} />
              <span className={styles.userName}>管理员</span>
            </div>
          </Dropdown>
        </Header>
        <Content className={styles.content}>{children}</Content>
      </Layout>
    </Layout>
  );
}

