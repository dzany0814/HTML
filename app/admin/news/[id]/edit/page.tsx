"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button, Card, Col, Dropdown, Form, Input, message, Modal, Row, Select, Space, Spin, Switch, Tabs } from "antd";
import TextArea from "antd/es/input/TextArea";
import { ArrowLeftOutlined, SaveOutlined, SendOutlined, CloudUploadOutlined, EyeOutlined, DeleteOutlined, PlusOutlined, DragOutlined } from "@ant-design/icons";
import { nanoid } from "nanoid";
import type { NewsDoc, Block, BlockType } from "@/app/lib/news/types";
import { ALL_BLOCKS } from "@/app/lib/news/types";
import { RichTextEditor } from "@/app/components/editor/RichTextEditor";
import { ImageUploader } from "@/app/components/editor/ImageUploader";
import { NewsRenderer } from "@/app/components/news/NewsRenderer";
import styles from "./edit.module.css";

const BLOCK_LABELS: Record<string, string> = {
  richText: "富文本",
  image: "图片",
  gallery: "图库",
  callout: "提示框",
  quote: "引用",
  divider: "分割线",
  cta: "按钮",
};

function createEmptyBlock(type: BlockType): Block {
  const id = nanoid();
  switch (type) {
    case "richText":
      return { id, type: "richText", data: { html: "<p>新内容块…</p>" } };
    case "image":
      return { id, type: "image", data: { media: null, caption: "", align: "center", radius: 12 } };
    case "gallery":
      return { id, type: "gallery", data: { medias: [], columns: 3 } };
    case "callout":
      return { id, type: "callout", data: { tone: "info", title: "", contentHtml: "<p></p>" } };
    case "quote":
      return { id, type: "quote", data: { text: "", by: "" } };
    case "divider":
      return { id, type: "divider", data: { style: "solid" } };
    case "cta":
      return { id, type: "cta", data: { text: "了解更多", buttonText: "点击这里", href: "#" } };
  }
}

export default function AdminNewsEditPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [doc, setDoc] = useState<NewsDoc | null>(null);
  const [contentStatus, setContentStatus] = useState<"draft" | "published">("draft");
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // 检查 ID 是否有效（CUID 格式或其他有效格式）
  const isValidId = id && id !== "[id]" && !id.includes("[") && !id.includes("]");

  const load = useCallback(async () => {
    if (!isValidId) {
      setLoadError("无效的资讯 ID，请从资讯列表进入编辑页面");
      setLoading(false);
      return;
    }
    
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch(`/api/admin/news/${id}`);
      if (!res.ok) {
        if (res.status === 404) {
          setLoadError("资讯不存在或已被删除");
        } else {
          setLoadError("加载失败，请稍后重试");
        }
        throw new Error();
      }
      const json = await res.json();
      const content = json.content || json.item;
      const version = content.draftVersion || content.publishedVersion;
      if (version) {
        setDoc(version.data as NewsDoc);
      }
      setContentStatus(content.status);
    } catch {
      if (!loadError) {
        message.error("加载失败");
      }
    }
    setLoading(false);
  }, [id, isValidId, loadError]);

  useEffect(() => { load(); }, [load]);

  async function handleSave() {
    if (!doc) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/news/${id}/save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ doc }),
      });
      if (!res.ok) throw new Error();
      message.success("已保存");
    } catch {
      message.error("保存失败");
    }
    setSaving(false);
  }

  async function handlePublish() {
    await handleSave();
    const res = await fetch(`/api/admin/news/${id}/publish`, { method: "POST" });
    if (!res.ok) return message.error("发布失败");
    message.success("已发布");
    setContentStatus("published");
  }

  async function handleUnpublish() {
    const res = await fetch(`/api/admin/news/${id}/unpublish`, { method: "POST" });
    if (!res.ok) return message.error("取消发布失败");
    message.success("已取消发布");
    setContentStatus("draft");
  }

  function updateDoc(partial: Partial<NewsDoc>) {
    if (!doc) return;
    setDoc({ ...doc, ...partial });
  }

  function updateMeta(partial: Partial<NewsDoc["meta"]>) {
    if (!doc) return;
    setDoc({ ...doc, meta: { ...doc.meta, ...partial } });
  }

  function updateTheme(partial: Partial<NewsDoc["theme"]>) {
    if (!doc) return;
    setDoc({ ...doc, theme: { ...doc.theme, ...partial } });
  }

  function updateSeo(partial: Partial<NewsDoc["seo"]>) {
    if (!doc) return;
    setDoc({ ...doc, seo: { ...doc.seo, ...partial } });
  }

  function updateBlock(blockId: string, data: Block["data"]) {
    if (!doc) return;
    setDoc({
      ...doc,
      blocks: doc.blocks.map(b => b.id === blockId ? { ...b, data } as Block : b),
    });
  }

  function addBlock(type: BlockType) {
    if (!doc) return;
    const block = createEmptyBlock(type);
    setDoc({ ...doc, blocks: [...doc.blocks, block] });
    setSelectedBlockId(block.id);
  }

  function removeBlock(blockId: string) {
    if (!doc) return;
    setDoc({ ...doc, blocks: doc.blocks.filter(b => b.id !== blockId) });
    if (selectedBlockId === blockId) setSelectedBlockId(null);
  }

  function moveBlock(blockId: string, direction: "up" | "down") {
    if (!doc) return;
    const idx = doc.blocks.findIndex(b => b.id === blockId);
    if (idx < 0) return;
    const newIdx = direction === "up" ? idx - 1 : idx + 1;
    if (newIdx < 0 || newIdx >= doc.blocks.length) return;
    const newBlocks = [...doc.blocks];
    [newBlocks[idx], newBlocks[newIdx]] = [newBlocks[newIdx], newBlocks[idx]];
    setDoc({ ...doc, blocks: newBlocks });
  }

  const selectedBlock = doc?.blocks.find(b => b.id === selectedBlockId) || null;

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <Spin size="large" />
      </div>
    );
  }

  if (loadError || !doc) {
    return (
      <div className={styles.errorContainer}>
        <p>{loadError || "无法加载内容"}</p>
        <Space>
          <Button onClick={() => router.push("/admin/news")}>返回资讯列表</Button>
          {!loadError && <Button onClick={load}>重试</Button>}
        </Space>
      </div>
    );
  }

  return (
    <div className={styles.editorLayout}>
      {/* Top Bar */}
      <div className={styles.topBar}>
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => router.push("/admin/news")}>
            返回列表
          </Button>
          <span className={styles.title}>{doc.meta.title || "(无标题)"}</span>
        </Space>
        <Space>
          <Button icon={<SaveOutlined />} loading={saving} onClick={handleSave}>
            保存草稿
          </Button>
          {contentStatus === "published" ? (
            <Button danger onClick={handleUnpublish}>取消发布</Button>
          ) : (
            <Button type="primary" icon={<SendOutlined />} onClick={handlePublish}>
              发布
            </Button>
          )}
          <Button icon={<EyeOutlined />} onClick={() => window.open(`/news/${doc.meta.slug}`, "_blank")}>
            预览
          </Button>
        </Space>
      </div>

      {/* Three Column Layout */}
      <div className={styles.threeCol}>
        {/* Left: Block Palette */}
        <div className={styles.leftPanel}>
          <Card title="添加模块" size="small">
            <div className={styles.blockPalette}>
              {ALL_BLOCKS.map(type => (
                <Button
                  key={type}
                  block
                  style={{ marginBottom: 8 }}
                  icon={<PlusOutlined />}
                  onClick={() => addBlock(type)}
                >
                  {BLOCK_LABELS[type] || type}
                </Button>
              ))}
            </div>
          </Card>

          <Card title="模块列表" size="small" style={{ marginTop: 16 }}>
            <div className={styles.blockList}>
              {doc.blocks.map((block, idx) => (
                <div
                  key={block.id}
                  className={`${styles.blockItem} ${selectedBlockId === block.id ? styles.active : ""}`}
                  onClick={() => setSelectedBlockId(block.id)}
                >
                  <DragOutlined style={{ marginRight: 8, color: "#94a3b8" }} />
                  <span>{BLOCK_LABELS[block.type] || block.type}</span>
                  <Space size={4} style={{ marginLeft: "auto" }}>
                    <Button size="small" disabled={idx === 0} onClick={(e) => { e.stopPropagation(); moveBlock(block.id, "up"); }}>↑</Button>
                    <Button size="small" disabled={idx === doc.blocks.length - 1} onClick={(e) => { e.stopPropagation(); moveBlock(block.id, "down"); }}>↓</Button>
                    <Button size="small" danger icon={<DeleteOutlined />} onClick={(e) => { e.stopPropagation(); removeBlock(block.id); }} />
                  </Space>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Center: Live Preview */}
        <div className={styles.centerPanel}>
          <div className={styles.previewWrapper} style={{ background: doc.theme.bg }}>
            <NewsRenderer doc={doc} />
          </div>
        </div>

        {/* Right: Properties */}
        <div className={styles.rightPanel}>
          <Tabs
            defaultActiveKey="meta"
            items={[
              {
                key: "meta",
                label: "基本信息",
                children: (
                  <div className={styles.propForm}>
                    <Form layout="vertical" size="small">
                      <Form.Item label="标题">
                        <Input value={doc.meta.title} onChange={e => updateMeta({ title: e.target.value })} />
                      </Form.Item>
                      <Form.Item label="副标题">
                        <Input value={doc.meta.subtitle} onChange={e => updateMeta({ subtitle: e.target.value })} />
                      </Form.Item>
                      <Form.Item label="摘要">
                        <TextArea rows={3} value={doc.meta.summary} onChange={e => updateMeta({ summary: e.target.value })} />
                      </Form.Item>
                      <Form.Item label="Slug (URL)">
                        <Input value={doc.meta.slug} onChange={e => updateMeta({ slug: e.target.value })} />
                      </Form.Item>
                      <Form.Item label="频道">
                        <Select
                          value={doc.meta.channel}
                          onChange={v => updateMeta({ channel: v })}
                          options={[
                            { label: "news", value: "news" },
                            { label: "policy", value: "policy" },
                            { label: "tool", value: "tool" },
                            { label: "operation", value: "operation" },
                          ]}
                        />
                      </Form.Item>
                      <Form.Item label="标签">
                        <Select
                          mode="tags"
                          value={doc.meta.tags}
                          onChange={v => updateMeta({ tags: v })}
                          style={{ width: "100%" }}
                        />
                      </Form.Item>
                      <Form.Item label="作者">
                        <Input value={doc.meta.author} onChange={e => updateMeta({ author: e.target.value })} />
                      </Form.Item>
                      <Form.Item label="来源">
                        <Input value={doc.meta.source} onChange={e => updateMeta({ source: e.target.value })} />
                      </Form.Item>
                      <Form.Item label="置顶">
                        <Switch checked={doc.meta.pinned} onChange={v => updateMeta({ pinned: v })} />
                      </Form.Item>
                    </Form>
                  </div>
                ),
              },
              {
                key: "block",
                label: "选中模块",
                children: selectedBlock ? (
                  <BlockEditor block={selectedBlock} onChange={(data) => updateBlock(selectedBlock.id, data)} />
                ) : (
                  <div className={styles.noSelection}>请在左侧或预览中选择一个模块</div>
                ),
              },
              {
                key: "theme",
                label: "主题样式",
                children: (
                  <div className={styles.propForm}>
                    <Form layout="vertical" size="small">
                      <Form.Item label="主色">
                        <Input type="color" value={doc.theme.primary} onChange={e => updateTheme({ primary: e.target.value })} />
                      </Form.Item>
                      <Form.Item label="强调色">
                        <Input type="color" value={doc.theme.accent} onChange={e => updateTheme({ accent: e.target.value })} />
                      </Form.Item>
                      <Form.Item label="背景色">
                        <Input type="color" value={doc.theme.bg} onChange={e => updateTheme({ bg: e.target.value })} />
                      </Form.Item>
                      <Form.Item label="卡片背景">
                        <Input type="color" value={doc.theme.cardBg} onChange={e => updateTheme({ cardBg: e.target.value })} />
                      </Form.Item>
                      <Form.Item label="文字颜色">
                        <Input type="color" value={doc.theme.text} onChange={e => updateTheme({ text: e.target.value })} />
                      </Form.Item>
                      <Form.Item label="圆角">
                        <Input type="number" value={doc.theme.radius} onChange={e => updateTheme({ radius: Number(e.target.value) })} />
                      </Form.Item>
                      <Form.Item label="字号缩放">
                        <Input type="number" step={0.05} value={doc.theme.fontScale} onChange={e => updateTheme({ fontScale: Number(e.target.value) })} />
                      </Form.Item>
                      <Form.Item label="内容宽度">
                        <Input type="number" value={doc.theme.contentWidth} onChange={e => updateTheme({ contentWidth: Number(e.target.value) })} />
                      </Form.Item>
                    </Form>
                  </div>
                ),
              },
              {
                key: "seo",
                label: "SEO",
                children: (
                  <div className={styles.propForm}>
                    <Form layout="vertical" size="small">
                      <Form.Item label="SEO 标题">
                        <Input value={doc.seo.title} onChange={e => updateSeo({ title: e.target.value })} />
                      </Form.Item>
                      <Form.Item label="SEO 描述">
                        <TextArea rows={3} value={doc.seo.description} onChange={e => updateSeo({ description: e.target.value })} />
                      </Form.Item>
                    </Form>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
}

/* Block Editor Component */
function BlockEditor({ block, onChange }: { block: Block; onChange: (data: Block["data"]) => void }) {
  switch (block.type) {
    case "richText":
      return (
        <div className={styles.blockEditor}>
          <RichTextEditor value={block.data.html} onChange={html => onChange({ html })} />
        </div>
      );

    case "image":
      return (
        <div className={styles.blockEditor}>
          <Form layout="vertical" size="small">
            <Form.Item label="图片">
              {block.data.media?.url ? (
                <div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={block.data.media.url} alt="" style={{ maxWidth: "100%", borderRadius: 8, marginBottom: 8 }} />
                  <Button danger size="small" onClick={() => onChange({ ...block.data, media: null })}>移除</Button>
                </div>
              ) : (
                <ImageUploader onUploaded={(asset) => onChange({ ...block.data, media: { id: asset.id, url: asset.url, alt: "" } })} />
              )}
            </Form.Item>
            <Form.Item label="图注">
              <Input value={block.data.caption} onChange={e => onChange({ ...block.data, caption: e.target.value })} />
            </Form.Item>
            <Form.Item label="对齐">
              <Select
                value={block.data.align}
                onChange={v => onChange({ ...block.data, align: v })}
                options={[
                  { label: "居左", value: "left" },
                  { label: "居中", value: "center" },
                  { label: "居右", value: "right" },
                ]}
              />
            </Form.Item>
          </Form>
        </div>
      );

    case "callout":
      return (
        <div className={styles.blockEditor}>
          <Form layout="vertical" size="small">
            <Form.Item label="类型">
              <Select
                value={block.data.tone}
                onChange={v => onChange({ ...block.data, tone: v })}
                options={[
                  { label: "信息", value: "info" },
                  { label: "成功", value: "success" },
                  { label: "警告", value: "warning" },
                  { label: "危险", value: "danger" },
                ]}
              />
            </Form.Item>
            <Form.Item label="标题">
              <Input value={block.data.title} onChange={e => onChange({ ...block.data, title: e.target.value })} />
            </Form.Item>
            <Form.Item label="内容 (HTML)">
              <RichTextEditor value={block.data.contentHtml} onChange={html => onChange({ ...block.data, contentHtml: html })} />
            </Form.Item>
          </Form>
        </div>
      );

    case "quote":
      return (
        <div className={styles.blockEditor}>
          <Form layout="vertical" size="small">
            <Form.Item label="引用文字">
              <TextArea rows={3} value={block.data.text} onChange={e => onChange({ ...block.data, text: e.target.value })} />
            </Form.Item>
            <Form.Item label="出处">
              <Input value={block.data.by} onChange={e => onChange({ ...block.data, by: e.target.value })} />
            </Form.Item>
          </Form>
        </div>
      );

    case "divider":
      return (
        <div className={styles.blockEditor}>
          <Form layout="vertical" size="small">
            <Form.Item label="样式">
              <Select
                value={block.data.style}
                onChange={v => onChange({ ...block.data, style: v })}
                options={[
                  { label: "实线", value: "solid" },
                  { label: "虚线", value: "dashed" },
                ]}
              />
            </Form.Item>
          </Form>
        </div>
      );

    case "cta":
      return (
        <div className={styles.blockEditor}>
          <Form layout="vertical" size="small">
            <Form.Item label="提示文字">
              <Input value={block.data.text} onChange={e => onChange({ ...block.data, text: e.target.value })} />
            </Form.Item>
            <Form.Item label="按钮文字">
              <Input value={block.data.buttonText} onChange={e => onChange({ ...block.data, buttonText: e.target.value })} />
            </Form.Item>
            <Form.Item label="链接">
              <Input value={block.data.href} onChange={e => onChange({ ...block.data, href: e.target.value })} />
            </Form.Item>
          </Form>
        </div>
      );

    case "gallery":
      return (
        <div className={styles.blockEditor}>
          <Form layout="vertical" size="small">
            <Form.Item label="列数">
              <Select
                value={block.data.columns}
                onChange={v => onChange({ ...block.data, columns: v })}
                options={[
                  { label: "2列", value: 2 },
                  { label: "3列", value: 3 },
                  { label: "4列", value: 4 },
                ]}
              />
            </Form.Item>
            <Form.Item label="图片">
              <ImageUploader onUploaded={(asset) => onChange({ ...block.data, medias: [...block.data.medias, { id: asset.id, url: asset.url, alt: "" }] })} />
              <div style={{ marginTop: 8 }}>
                {block.data.medias.map((m, i) => m && (
                  <div key={m.id} style={{ display: "inline-block", marginRight: 8, marginBottom: 8 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.url} alt="" style={{ width: 60, height: 60, objectFit: "cover", borderRadius: 6 }} />
                    <Button
                      size="small"
                      danger
                      style={{ display: "block", marginTop: 4 }}
                      onClick={() => onChange({ ...block.data, medias: block.data.medias.filter((_, j) => j !== i) })}
                    >
                      删除
                    </Button>
                  </div>
                ))}
              </div>
            </Form.Item>
          </Form>
        </div>
      );

    default:
      return <div>不支持的模块类型</div>;
  }
}

