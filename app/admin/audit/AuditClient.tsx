"use client";

import { Button, Table, Tag, Tooltip } from "antd";
import { useEffect, useMemo, useState } from "react";
import { ReloadOutlined } from "@ant-design/icons";
import styles from "./audit.module.css";

interface AuditLog {
  id: string;
  action: string;
  targetType: string;
  targetId: string;
  meta: string | null;
  createdAt: string;
  actor: {
    email: string;
    name: string | null;
  };
}

const actionColors: Record<string, string> = {
  create: "green",
  edit: "blue",
  submit: "gold",
  approve: "cyan",
  reject: "red",
  publish: "purple",
  rollback: "orange",
};

const actionLabels: Record<string, string> = {
  create: "创建",
  edit: "编辑",
  submit: "提交审核",
  approve: "审核通过",
  reject: "审核驳回",
  publish: "发布",
  rollback: "回滚",
};

export default function AuditClient() {
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<AuditLog[]>([]);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/audit");
    const d = await res.json().catch(() => ({}));
    setItems(d.items || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const cols = useMemo(() => [
    { 
      title: "时间", 
      dataIndex: "createdAt", 
      width: 180,
      render: (v: string) => new Date(v).toLocaleString("zh-CN"),
    },
    { 
      title: "操作者", 
      dataIndex: ["actor", "email"], 
      width: 200 
    },
    { 
      title: "动作", 
      dataIndex: "action", 
      width: 120, 
      render: (v: string) => (
        <Tag color={actionColors[v] || "default"}>
          {actionLabels[v] || v}
        </Tag>
      ),
    },
    { 
      title: "对象类型", 
      dataIndex: "targetType", 
      width: 120,
      render: (v: string) => <Tag>{v}</Tag>,
    },
    { 
      title: "对象ID", 
      dataIndex: "targetId", 
      width: 220,
      render: (v: string) => (
        <Tooltip title={v}>
          <span className={styles.idText}>{v.slice(0, 16)}...</span>
        </Tooltip>
      ),
    },
    { 
      title: "详情", 
      dataIndex: "meta",
      render: (v: string | null) => {
        if (!v) return "-";
        try {
          const parsed = JSON.parse(v);
          return (
            <Tooltip title={<pre className={styles.metaPre}>{JSON.stringify(parsed, null, 2)}</pre>}>
              <span className={styles.metaText}>查看详情</span>
            </Tooltip>
          );
        } catch {
          return v;
        }
      },
    },
  ], []);

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <div className={styles.title}>
          审计日志（最近 200 条）
        </div>
        <Button icon={<ReloadOutlined />} onClick={load}>
          刷新
        </Button>
      </div>
      
      <Table 
        rowKey="id" 
        loading={loading} 
        columns={cols} 
        dataSource={items}
        pagination={{ pageSize: 20 }}
        size="small"
      />
    </div>
  );
}

