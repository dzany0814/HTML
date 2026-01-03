"use client";

import { Button, Card, Form, Input, message, Select, Space, Table, Tag, Spin } from "antd";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { 
  SaveOutlined, 
  SendOutlined, 
  RocketOutlined, 
  RollbackOutlined,
  ArrowLeftOutlined,
} from "@ant-design/icons";
import styles from "./edit.module.css";

interface ContentVersion {
  id: string;
  versionNumber: number;
  data: string;
  note: string | null;
  createdAt: string;
  createdBy: { email: string; name: string | null };
}

interface Content {
  id: string;
  title: string;
  slug: string;
  type: string;
  channel: string;
  summary: string | null;
  status: string;
  versions: ContentVersion[];
  publishedVersion: ContentVersion | null;
}

const typeLabels: Record<string, string> = {
  news: "资讯",
  tool: "工具",
  page: "页面",
};

const statusLabels: Record<string, string> = {
  draft: "草稿",
  in_review: "审核中",
  ready: "待发布",
  published: "已发布",
  rejected: "已驳回",
  archived: "已归档",
};

const statusColors: Record<string, string> = {
  draft: "default",
  in_review: "gold",
  ready: "blue",
  published: "green",
  rejected: "red",
  archived: "default",
};

export default function EditClient({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [content, setContent] = useState<Content | null>(null);
  const [dataText, setDataText] = useState<string>('{"blocks":[],"html":"","seo":{}}');
  const [form] = Form.useForm();

  async function load() {
    setLoading(true);
    const res = await fetch(`/api/admin/content/${id}`);
    const d = await res.json().catch(() => ({}));
    if (!res.ok) {
      message.error(d?.error || "加载失败");
      setLoading(false);
      return;
    }
    setContent(d.content);

    const latest = d.content?.versions?.[0];
    if (latest?.data) {
      try {
        const parsed = JSON.parse(latest.data);
        setDataText(JSON.stringify(parsed, null, 2));
      } catch {
        setDataText(latest.data);
      }
    }
    
    form.setFieldsValue({
      title: d.content.title,
      slug: d.content.slug,
      type: d.content.type,
      channel: d.content.channel,
      summary: d.content.summary || "",
    });
    
    setLoading(false);
  }

  useEffect(() => { load(); }, [id]); // eslint-disable-line

  async function save(values: Record<string, unknown>) {
    setSaving(true);
    let parsed: Record<string, unknown> = {};
    try {
      parsed = JSON.parse(dataText);
    } catch {
      message.error("data JSON 格式错误");
      setSaving(false);
      return;
    }

    const res = await fetch(`/api/admin/content/${id}/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, data: parsed, note: "manual-save" }),
    });
    const d = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) return message.error(d?.error || "保存失败");

    message.success(`已保存：v${d.versionNumber}`);
    load();
  }

  async function submitReview() {
    const res = await fetch(`/api/admin/content/${id}/submit`, { method: "POST" });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) return message.error(d?.error || "提交失败");
    message.success("已提交审核");
    load();
  }

  async function publishLatest() {
    const res = await fetch(`/api/admin/content/${id}/publish`, { method: "POST" });
    if (!res.ok) return message.error("发布失败（检查权限）");
    message.success("已发布（最新版本）");
    load();
  }

  async function rollback(versionId: string, versionNumber: number) {
    const res = await fetch(`/api/admin/content/${id}/rollback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ versionId }),
    });
    if (!res.ok) return message.error("回滚失败（检查权限）");
    message.success(`已回滚到 v${versionNumber}`);
    load();
  }

  const versionCols = useMemo(
    () => [
      { 
        title: "版本", 
        dataIndex: "versionNumber", 
        width: 80, 
        render: (v: number) => <Tag color="blue">v{v}</Tag> 
      },
      { 
        title: "创建人", 
        dataIndex: ["createdBy", "email"], 
        width: 180 
      },
      { 
        title: "时间", 
        dataIndex: "createdAt", 
        width: 180,
        render: (v: string) => new Date(v).toLocaleString("zh-CN"),
      },
      { title: "备注", dataIndex: "note" },
      {
        title: "操作",
        width: 200,
        render: (_: unknown, row: ContentVersion) => (
          <Space>
            <Button
              size="small"
              onClick={() => {
                try {
                  const parsed = JSON.parse(row.data);
                  setDataText(JSON.stringify(parsed, null, 2));
                } catch {
                  setDataText(row.data);
                }
                message.info(`已加载 v${row.versionNumber} 到编辑器`);
              }}
            >
              加载
            </Button>
            <Button
              size="small"
              danger
              icon={<RollbackOutlined />}
              onClick={() => rollback(row.id, row.versionNumber)}
            >
              回滚
            </Button>
          </Space>
        ),
      },
    ],
    [id]
  );

  if (loading) {
    return (
      <div className={styles.loading}>
        <Spin size="large" />
      </div>
    );
  }
  
  if (!content) return null;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Button 
          icon={<ArrowLeftOutlined />} 
          onClick={() => router.push("/admin/content")}
        >
          返回列表
        </Button>
        <div className={styles.headerInfo}>
          <Tag color={statusColors[content.status]}>
            {statusLabels[content.status]}
          </Tag>
          {content.publishedVersion && (
            <span className={styles.publishedInfo}>
              已发布版本：v{content.publishedVersion.versionNumber}
            </span>
          )}
        </div>
      </div>

      <Card
        title={`编辑内容：${content.title}`}
        extra={
          <Space>
            <Button icon={<SendOutlined />} onClick={submitReview}>
              提交审核
            </Button>
            <Button type="primary" icon={<RocketOutlined />} onClick={publishLatest}>
              发布最新
            </Button>
          </Space>
        }
        className={styles.card}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={save}
        >
          <div className={styles.formGrid}>
            <Form.Item name="title" label="标题" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="slug" label="slug（URL）" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="type" label="类型" rules={[{ required: true }]}>
              <Select
                options={Object.entries(typeLabels).map(([value, label]) => ({ value, label }))}
              />
            </Form.Item>
            <Form.Item name="channel" label="栏目" rules={[{ required: true }]}>
              <Input placeholder="policy/logistics/ads/..." />
            </Form.Item>
          </div>

          <Form.Item name="summary" label="摘要">
            <Input.TextArea rows={2} />
          </Form.Item>

          <Form.Item label="内容数据（JSON / blocks / 富文本等）">
            <Input.TextArea 
              value={dataText} 
              onChange={(e) => setDataText(e.target.value)} 
              rows={14}
              className={styles.codeEditor}
            />
          </Form.Item>

          <Button 
            type="primary" 
            htmlType="submit" 
            icon={<SaveOutlined />}
            loading={saving}
          >
            保存并生成新版本
          </Button>
        </Form>
      </Card>

      <Card title="版本列表（最近 30 个）" className={styles.card}>
        <Table 
          rowKey="id" 
          columns={versionCols} 
          dataSource={content.versions || []} 
          pagination={false}
          size="small"
        />
      </Card>
    </div>
  );
}

