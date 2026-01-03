"use client";

import { Button, Card, Form, Input, message } from "antd";
import { useRouter, useSearchParams } from "next/navigation";
import { LockOutlined, MailOutlined, RocketOutlined } from "@ant-design/icons";
import styles from "./login.module.css";

export default function LoginClient() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp.get("next") || "/admin";

  async function onFinish(values: { email: string; password: string }) {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      message.error(data?.error || "登录失败");
      return;
    }

    message.success("登录成功");
    router.replace(next);
  }

  return (
    <div className={styles.container}>
      <div className={styles.loginBox}>
        <div className={styles.header}>
          <div className={styles.logoIcon}>
            <RocketOutlined />
          </div>
          <h1 className={styles.title}>Amazon 卖家资讯站</h1>
          <p className={styles.subtitle}>后台管理系统</p>
        </div>
        
        <Card className={styles.card}>
          <Form layout="vertical" onFinish={onFinish} size="large">
            <Form.Item 
              name="email" 
              rules={[{ required: true, message: "请输入邮箱" }]}
            >
              <Input 
                prefix={<MailOutlined />} 
                placeholder="邮箱地址" 
              />
            </Form.Item>
            <Form.Item 
              name="password" 
              rules={[{ required: true, message: "请输入密码" }]}
            >
              <Input.Password 
                prefix={<LockOutlined />} 
                placeholder="密码" 
              />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" block className={styles.submitBtn}>
                登录
              </Button>
            </Form.Item>
          </Form>
          
          <div className={styles.hint}>
            <p>默认管理员账号：admin@local</p>
            <p>默认密码：Admin12345!</p>
          </div>
        </Card>
      </div>
    </div>
  );
}

