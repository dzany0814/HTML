"use client";

import { Button, Card, Input, Space, Table, Tag, message, Empty } from "antd";
import { useEffect, useMemo, useState } from "react";
import { CheckOutlined, CloseOutlined, ReloadOutlined, EyeOutlined } from "@ant-design/icons";
import styles from "./review.module.css";

interface ReviewTask {
  id: string;
  contentId: string;
  status: string;
  createdAt: string;
  content: {
    id: string;
    title: string;
    slug: string;
    type: string;
  };
  fromVersion: {
    id: string;
    versionNumber: number;
    data: string;
  };
}

export default function ReviewClient() {
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<ReviewTask[]>([]);
  const [note, setNote] = useState("");

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/review");
    const d = await res.json().catch(() => ({}));
    setItems(d.items || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function approve(taskId: string) {
    const res = await fetch(`/api/admin/review/${taskId}/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note }),
    });
    if (!res.ok) return message.error("通过失败");
    message.success("已通过");
    setNote("");
    load();
  }

  async function reject(taskId: string) {
    const res = await fetch(`/api/admin/review/${taskId}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note }),
    });
    if (!res.ok) return message.error("驳回失败");
    message.success("已驳回");
    setNote("");
    load();
  }

  const cols = useMemo(() => [
    { 
      title: "标题", 
      dataIndex: ["content", "title"],
      render: (v: string) => <span className={styles.titleText}>{v}</span>,
    },
    { 
      title: "slug", 
      dataIndex: ["content", "slug"], 
      width: 180 
    },
    { 
      title: "类型",
      dataIndex: ["content", "type"],
      width: 100,
      render: (v: string) => <Tag>{v}</Tag>,
    },
    { 
      title: "版本", 
      dataIndex: ["fromVersion", "versionNumber"], 
      width: 80, 
      render: (v: number) => <Tag color="blue">v{v}</Tag> 
    },
    { 
      title: "提交时间", 
      dataIndex: "createdAt", 
      width: 180,
      render: (v: string) => new Date(v).toLocaleString("zh-CN"),
    },
    {
      title: "操作",
      width: 200,
      render: (_: unknown, row: ReviewTask) => (
        <Space>
          <Button
            type="primary"
            icon={<CheckOutlined />}
            onClick={() => approve(row.id)}
          >
            通过
          </Button>
          <Button
            danger
            icon={<CloseOutlined />}
            onClick={() => reject(row.id)}
          >
            驳回
          </Button>
        </Space>
      ),
    },
  ], [note]);

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <Space>
          <Input 
            value={note} 
            onChange={(e) => setNote(e.target.value)} 
            placeholder="审核备注（可选）" 
            style={{ width: 300 }} 
          />
        </Space>
        <Button icon={<ReloadOutlined />} onClick={load}>
          刷新
        </Button>
      </div>

      {items.length === 0 && !loading ? (
        <Empty 
          description="暂无待审核内容" 
          className={styles.empty}
        />
      ) : (
        <Table 
          rowKey="id" 
          loading={loading} 
          columns={cols} 
          dataSource={items}
          pagination={{ pageSize: 20 }}
        />
      )}
    </div>
  );
}

