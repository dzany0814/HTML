"use client";

import { useEffect, useMemo, useState } from "react";
import { Button, Card, Col, Input, List, Modal, Row, Select, Space, Tabs, Tag, message } from "antd";
import TextArea from "antd/es/input/TextArea";
import { DefaultTemplateMetaSchema, NewsStandardDoc, PolicyUpdateDoc } from "@/app/lib/news/defaultTemplates";
import { ALL_BLOCKS } from "@/app/lib/news/types";
import styles from "./templates.module.css";

type Tpl = {
  id: string;
  key: string;
  name: string;
  description?: string;
  allowedBlocks: string[];
  metaSchema: unknown;
  defaultDoc: unknown;
  updatedAt: string;
};

export default function AdminNewsTemplatesPage() {
  const [list, setList] = useState<Tpl[]>([]);
  const [active, setActive] = useState<Tpl | null>(null);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/templates/news");
      const json = await res.json();
      setList(json.list || []);
    } catch {
      message.error("加载失败");
    }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  const createPresets = useMemo(() => ([
    {
      label: "标准资讯模板",
      key: "news-standard",
      name: "标准资讯",
      defaultDoc: NewsStandardDoc(),
    },
    {
      label: "政策更新模板",
      key: "policy-update",
      name: "政策更新",
      defaultDoc: PolicyUpdateDoc(),
    },
  ]), []);

  async function createFromPreset(p: typeof createPresets[0]) {
    const payload = {
      key: p.key,
      name: p.name,
      description: "",
      allowedBlocks: [...ALL_BLOCKS],
      metaSchema: DefaultTemplateMetaSchema,
      defaultDoc: p.defaultDoc,
    };
    const res = await fetch("/api/admin/templates/news", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return message.error("创建失败");
    message.success("已创建模板");
    await load();
  }

  async function saveActive(partial: Partial<Tpl>) {
    if (!active) return;
    const next = { ...active, ...partial };
    setActive(next);

    const res = await fetch(`/api/admin/templates/news/${active.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: next.name,
        description: next.description,
        allowedBlocks: next.allowedBlocks,
        metaSchema: next.metaSchema,
        defaultDoc: next.defaultDoc,
      }),
    });
    if (!res.ok) return message.error("保存失败");
    message.success("已保存");
    await load();
  }

  async function del(id: string) {
    Modal.confirm({
      title: "删除模板？",
      content: "删除后不可恢复（建议只删测试模板）",
      okType: "danger",
      onOk: async () => {
        const res = await fetch(`/api/admin/templates/news/${id}`, { method: "DELETE" });
        if (!res.ok) return message.error("删除失败");
        message.success("已删除");
        setActive(null);
        await load();
      },
    });
  }

  return (
    <div className={styles.container}>
      <div className={styles.twoCol}>
        <div className={styles.leftPanel}>
          <Card 
            title="资讯模板库" 
            loading={loading}
            size="small"
          >
            <List
              dataSource={list}
              renderItem={(it) => (
                <List.Item
                  onClick={() => setActive(it)}
                  className={`${styles.listItem} ${active?.id === it.id ? styles.active : ''}`}
                >
                  <List.Item.Meta
                    title={<Space><b>{it.name}</b><Tag>{it.key}</Tag></Space>}
                    description={<span className={styles.description}>{it.description || "—"}</span>}
                  />
                </List.Item>
              )}
            />
            <div className={styles.createRow}>
              <Select
                placeholder="从预设创建"
                style={{ flex: 1 }}
                options={createPresets.map(p => ({ label: p.label, value: p.key }))}
                onChange={(v) => {
                  const preset = createPresets.find(p => p.key === v);
                  if (preset) createFromPreset(preset);
                }}
              />
              <Button onClick={load}>刷新</Button>
            </div>
          </Card>
        </div>

        <div className={styles.rightPanel}>
          {!active ? (
            <Card title="模板编辑器" className={styles.editorCard}>
              <div className={styles.placeholder}>
                选择左侧一个模板开始编辑（或从预设创建）
              </div>
            </Card>
          ) : (
            <Card
              title={<Space><b>{active.name}</b><Tag>{active.key}</Tag></Space>}
              extra={<Button danger onClick={() => del(active.id)}>删除模板</Button>}
            >
              <Row gutter={12} style={{ marginBottom: 16 }}>
                <Col span={12}>
                  <Input
                    value={active.name}
                    onChange={(e) => setActive({ ...active, name: e.target.value })}
                    onBlur={() => saveActive({ name: active.name })}
                    addonBefore="模板名称"
                  />
                </Col>
                <Col span={12}>
                  <Input
                    value={active.description}
                    onChange={(e) => setActive({ ...active, description: e.target.value })}
                    onBlur={() => saveActive({ description: active.description })}
                    addonBefore="描述"
                  />
                </Col>
              </Row>

              <div style={{ marginBottom: 16 }}>
                <Space wrap>
                  <span className={styles.label}>允许模块：</span>
                  <Select
                    mode="multiple"
                    style={{ minWidth: 420 }}
                    value={active.allowedBlocks}
                    options={ALL_BLOCKS.map(x => ({ label: x, value: x }))}
                    onChange={(v) => saveActive({ allowedBlocks: v })}
                  />
                </Space>
              </div>

              <Tabs
                items={[
                  {
                    key: "meta",
                    label: "字段配置（metaSchema）",
                    children: (
                      <TextArea
                        autoSize={{ minRows: 14, maxRows: 28 }}
                        value={JSON.stringify(active.metaSchema, null, 2)}
                        onChange={(e) => {
                          try { setActive({ ...active, metaSchema: JSON.parse(e.target.value) }); } catch {}
                        }}
                        onBlur={() => saveActive({ metaSchema: active.metaSchema })}
                      />
                    ),
                  },
                  {
                    key: "defaultDoc",
                    label: "默认文档（defaultDoc）",
                    children: (
                      <TextArea
                        autoSize={{ minRows: 14, maxRows: 28 }}
                        value={JSON.stringify(active.defaultDoc, null, 2)}
                        onChange={(e) => {
                          try { setActive({ ...active, defaultDoc: JSON.parse(e.target.value) }); } catch {}
                        }}
                        onBlur={() => saveActive({ defaultDoc: active.defaultDoc })}
                      />
                    ),
                  },
                ]}
              />
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

