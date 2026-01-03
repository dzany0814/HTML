"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Input, Modal, Select, Space, Table, Tag, message } from "antd";
import { EditOutlined, DeleteOutlined, EyeOutlined, PlusOutlined, ReloadOutlined, UndoOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import styles from "./news.module.css";

type NewsItem = {
  id: string;
  slug: string;
  channel: string;
  status: "draft" | "published";
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  draftVersion?: { data: { meta: { title: string } } };
  publishedVersion?: { data: { meta: { title: string } } };
};

type Template = {
  id: string;
  key: string;
  name: string;
};

export default function AdminNewsListPage() {
  const router = useRouter();
  const [list, setList] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [channel, setChannel] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [showDeleted, setShowDeleted] = useState(false);

  const [templates, setTemplates] = useState<Template[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (channel) params.set("channel", channel);
      if (status) params.set("status", status);
      if (showDeleted) params.set("deleted", "1");
      const res = await fetch(`/api/admin/news/list?${params.toString()}`);
      const json = await res.json();
      setList(json.list || []);
    } catch {
      message.error("加载失败");
    }
    setLoading(false);
  }, [search, channel, status, showDeleted]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    fetch("/api/admin/templates/news")
      .then(r => r.json())
      .then(json => setTemplates(json.list || []))
      .catch(() => {});
  }, []);

  async function handleCreate() {
    if (!selectedTemplate) return message.warning("请选择模板");
    const res = await fetch("/api/admin/news", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ templateId: selectedTemplate }),
    });
    if (!res.ok) return message.error("创建失败");
    const json = await res.json();
    message.success("已创建资讯草稿");
    setCreateOpen(false);
    setSelectedTemplate("");
    router.push(`/admin/news/${json.content.id}/edit`);
  }

  async function handleDelete(id: string) {
    Modal.confirm({
      title: "删除资讯？",
      content: "删除后可从回收站恢复",
      okType: "danger",
      onOk: async () => {
        const res = await fetch(`/api/admin/news/${id}/delete`, { method: "POST" });
        if (!res.ok) return message.error("删除失败");
        message.success("已删除");
        load();
      },
    });
  }

  async function handleRestore(id: string) {
    const res = await fetch(`/api/admin/news/${id}/restore`, { method: "POST" });
    if (!res.ok) return message.error("恢复失败");
    message.success("已恢复");
    load();
  }

  const columns = [
    {
      title: "标题",
      key: "title",
      render: (_: unknown, r: NewsItem) => {
        const doc = r.draftVersion?.data || r.publishedVersion?.data;
        return doc?.meta?.title || "(无标题)";
      },
    },
    {
      title: "Slug",
      dataIndex: "slug",
      key: "slug",
      width: 160,
    },
    {
      title: "频道",
      dataIndex: "channel",
      key: "channel",
      width: 100,
      render: (v: string) => <Tag>{v}</Tag>,
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      width: 100,
      render: (v: string, r: NewsItem) =>
        r.deletedAt ? <Tag color="red">已删除</Tag> :
        v === "published" ? <Tag color="green">已发布</Tag> : <Tag>草稿</Tag>,
    },
    {
      title: "更新时间",
      dataIndex: "updatedAt",
      key: "updatedAt",
      width: 180,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
    {
      title: "操作",
      key: "actions",
      width: 200,
      render: (_: unknown, r: NewsItem) => (
        <Space size={4}>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => router.push(`/admin/news/${r.id}/edit`)}
          >
            编辑
          </Button>
          {r.status === "published" && !r.deletedAt && (
            <Button
              size="small"
              icon={<EyeOutlined />}
              onClick={() => window.open(`/news/${r.slug}`, "_blank")}
            >
              预览
            </Button>
          )}
          {r.deletedAt ? (
            <Button
              size="small"
              icon={<UndoOutlined />}
              onClick={() => handleRestore(r.id)}
            >
              恢复
            </Button>
          ) : (
            <Button
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={() => handleDelete(r.id)}
            />
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.container}>
      <Card
        title="资讯管理"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
            新建资讯
          </Button>
        }
      >
        <Space wrap style={{ marginBottom: 16 }}>
          <Input.Search
            placeholder="搜索标题/Slug"
            allowClear
            style={{ width: 220 }}
            onSearch={(v) => { setSearch(v); }}
          />
          <Select
            placeholder="频道"
            allowClear
            style={{ width: 120 }}
            options={[
              { label: "news", value: "news" },
              { label: "policy", value: "policy" },
              { label: "tool", value: "tool" },
              { label: "operation", value: "operation" },
            ]}
            onChange={(v) => setChannel(v || "")}
          />
          <Select
            placeholder="状态"
            allowClear
            style={{ width: 120 }}
            options={[
              { label: "草稿", value: "draft" },
              { label: "已发布", value: "published" },
            ]}
            onChange={(v) => setStatus(v || "")}
          />
          <Button
            type={showDeleted ? "primary" : "default"}
            onClick={() => setShowDeleted(!showDeleted)}
          >
            {showDeleted ? "隐藏已删除" : "显示已删除"}
          </Button>
          <Button icon={<ReloadOutlined />} onClick={load}>刷新</Button>
        </Space>

        <Table
          rowKey="id"
          dataSource={list}
          columns={columns}
          loading={loading}
          pagination={{ pageSize: 15 }}
        />
      </Card>

      <Modal
        title="新建资讯"
        open={createOpen}
        onCancel={() => { setCreateOpen(false); setSelectedTemplate(""); }}
        onOk={handleCreate}
        okText="创建"
        cancelText="取消"
      >
        <div style={{ marginBottom: 8 }}>选择模板：</div>
        <Select
          style={{ width: "100%" }}
          placeholder="请选择一个模板"
          value={selectedTemplate || undefined}
          onChange={setSelectedTemplate}
          options={templates.map(t => ({ label: `${t.name} (${t.key})`, value: t.id }))}
        />
      </Modal>
    </div>
  );
}

