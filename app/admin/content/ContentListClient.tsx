"use client";

import { Button, Input, Select, Space, Table, Tag, message, Modal, Form } from "antd";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PlusOutlined, SearchOutlined, EditOutlined, SendOutlined } from "@ant-design/icons";
import styles from "./content.module.css";

type Row = {
  id: string;
  title: string;
  slug: string;
  type: string;
  channel: string;
  status: string;
  updatedAt: string;
};

const statusColors: Record<string, string> = {
  draft: "default",
  in_review: "gold",
  ready: "blue",
  published: "green",
  rejected: "red",
  archived: "default",
};

const statusLabels: Record<string, string> = {
  draft: "草稿",
  in_review: "审核中",
  ready: "待发布",
  published: "已发布",
  rejected: "已驳回",
  archived: "已归档",
};

const typeLabels: Record<string, string> = {
  news: "资讯",
  tool: "工具",
  page: "页面",
};

export default function ContentListClient() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("");
  const [type, setType] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<Row[]>([]);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [form] = Form.useForm();

  async function load() {
    setLoading(true);
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (status) sp.set("status", status);
    if (type) sp.set("type", type);

    const res = await fetch(`/api/admin/content?${sp.toString()}`);
    const data = await res.json().catch(() => ({}));
    setItems(data.items || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []); // eslint-disable-line

  const columns = useMemo(
    () => [
      { 
        title: "标题", 
        dataIndex: "title", 
        key: "title",
        render: (v: string, row: Row) => (
          <a onClick={() => router.push(`/admin/content/${row.id}/edit`)} className={styles.titleLink}>
            {v}
          </a>
        ),
      },
      { 
        title: "类型", 
        dataIndex: "type", 
        key: "type", 
        width: 100, 
        render: (v: string) => <Tag>{typeLabels[v] || v}</Tag> 
      },
      { 
        title: "栏目", 
        dataIndex: "channel", 
        key: "channel", 
        width: 120 
      },
      {
        title: "状态",
        dataIndex: "status",
        key: "status",
        width: 100,
        render: (v: string) => (
          <Tag color={statusColors[v] || "default"}>
            {statusLabels[v] || v}
          </Tag>
        ),
      },
      { 
        title: "更新时间", 
        dataIndex: "updatedAt", 
        key: "updatedAt", 
        width: 180,
        render: (v: string) => new Date(v).toLocaleString("zh-CN"),
      },
      {
        title: "操作",
        key: "action",
        width: 200,
        render: (_: unknown, row: Row) => (
          <Space>
            <Button 
              icon={<EditOutlined />}
              onClick={() => router.push(`/admin/content/${row.id}/edit`)}
            >
              编辑
            </Button>
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={async () => {
                const res = await fetch(`/api/admin/content/${row.id}/publish`, { method: "POST" });
                if (!res.ok) return message.error("发布失败（检查权限/内容）");
                message.success("已发布（最新版本）");
                load();
              }}
            >
              发布
            </Button>
          </Space>
        ),
      },
    ],
    [router]
  );

  async function handleCreate(values: { title: string; slug: string; type: string; channel: string }) {
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return message.error(data?.error || "创建失败");
    
    message.success("创建成功");
    setCreateModalOpen(false);
    form.resetFields();
    router.push(`/admin/content/${data.id}/edit`);
  }

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <Space wrap>
          <Input 
            value={q} 
            onChange={(e) => setQ(e.target.value)} 
            placeholder="搜索标题/slug" 
            prefix={<SearchOutlined />}
            style={{ width: 220 }} 
            onPressEnter={load}
          />
          <Select 
            value={status} 
            onChange={setStatus} 
            placeholder="状态" 
            allowClear 
            style={{ width: 120 }}
            options={Object.entries(statusLabels).map(([value, label]) => ({ value, label }))}
          />
          <Select 
            value={type} 
            onChange={setType} 
            placeholder="类型" 
            allowClear 
            style={{ width: 120 }}
            options={Object.entries(typeLabels).map(([value, label]) => ({ value, label }))}
          />
          <Button onClick={load}>筛选</Button>
        </Space>
        <Button 
          type="primary" 
          icon={<PlusOutlined />}
          onClick={() => setCreateModalOpen(true)}
        >
          新建内容
        </Button>
      </div>

      <Table 
        rowKey="id" 
        loading={loading} 
        columns={columns} 
        dataSource={items}
        pagination={{ pageSize: 20 }}
      />

      <Modal
        title="新建内容"
        open={createModalOpen}
        onCancel={() => setCreateModalOpen(false)}
        footer={null}
        forceRender
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleCreate}
          initialValues={{ type: "news", channel: "policy" }}
        >
          <Form.Item name="title" label="标题" rules={[{ required: true, message: "请输入标题" }]}>
            <Input placeholder="输入内容标题" />
          </Form.Item>
          <Form.Item name="slug" label="URL标识 (slug)" rules={[{ required: true, message: "请输入slug" }]}>
            <Input placeholder="例如: my-article" />
          </Form.Item>
          <Form.Item name="type" label="类型" rules={[{ required: true }]}>
            <Select options={Object.entries(typeLabels).map(([value, label]) => ({ value, label }))} />
          </Form.Item>
          <Form.Item name="channel" label="栏目" rules={[{ required: true }]}>
            <Input placeholder="例如: policy, logistics, ads" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">创建</Button>
              <Button onClick={() => setCreateModalOpen(false)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

