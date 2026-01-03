import { nanoid } from "nanoid";
import type { NewsDoc } from "./types";

export const NewsStandardDoc = (): NewsDoc => ({
  templateKey: "news-standard",
  meta: {
    title: "这里填写标题",
    subtitle: "可选副标题",
    summary: "这里填写摘要（用于列表卡片/SEO）",
    slug: `draft-${nanoid(8)}`,
    channel: "news",
    tags: ["资讯"],
    author: "管理员",
    source: "内部整理",
    cover: null,
    pinned: false,
  },
  seo: { title: "", description: "", ogImage: null },
  theme: {
    primary: "#1677ff",
    accent: "#52c41a",
    bg: "#f5f6f8",
    cardBg: "#ffffff",
    text: "#111827",
    radius: 12,
    fontScale: 1,
    contentWidth: 980,
  },
  blocks: [
    { id: nanoid(), type: "richText", data: { html: "<h2>导语</h2><p>这里写导语…</p>" } },
    { id: nanoid(), type: "callout", data: { tone: "info", title: "要点", contentHtml: "<ul><li>要点1</li><li>要点2</li></ul>" } },
    { id: nanoid(), type: "image", data: { media: null, caption: "图注（可选）", align: "center", radius: 12 } },
    { id: nanoid(), type: "richText", data: { html: "<h3>正文</h3><p>这里写正文…</p>" } },
  ],
});

export const PolicyUpdateDoc = (): NewsDoc => ({
  templateKey: "policy-update",
  meta: {
    title: "政策更新：这里填写标题",
    summary: "一句话说明变化与影响",
    slug: `draft-${nanoid(8)}`,
    channel: "policy",
    tags: ["政策", "合规"],
    author: "管理员",
    source: "官方公告/平台通知",
    cover: null,
    pinned: false,
    publishAt: "",
  },
  seo: { title: "", description: "", ogImage: null },
  theme: {
    primary: "#6f42c1",
    accent: "#faad14",
    bg: "#f7f5ff",
    cardBg: "#ffffff",
    text: "#111827",
    radius: 14,
    fontScale: 1.05,
    contentWidth: 980,
  },
  blocks: [
    { id: nanoid(), type: "callout", data: { tone: "warning", title: "生效时间", contentHtml: "<p>YYYY-MM-DD</p>" } },
    { id: nanoid(), type: "callout", data: { tone: "info", title: "变化点（必填）", contentHtml: "<ol><li>变化1…</li><li>变化2…</li></ol>" } },
    { id: nanoid(), type: "callout", data: { tone: "success", title: "建议动作（Checklist）", contentHtml: "<ul><li>动作1…</li><li>动作2…</li></ul>" } },
    { id: nanoid(), type: "richText", data: { html: "<h3>原文摘录/解读</h3><p>这里写解读…</p>" } },
  ],
});

export const DefaultTemplateMetaSchema = {
  fields: [
    { section: "基础信息", key: "meta.title", label: "标题", type: "text", required: true, span: 24 },
    { section: "基础信息", key: "meta.subtitle", label: "副标题", type: "text", span: 24 },
    { section: "基础信息", key: "meta.summary", label: "摘要", type: "textarea", span: 24 },

    { section: "发布信息", key: "meta.channel", label: "频道", type: "select", options: ["news","policy","tool","operation"], span: 12 },
    { section: "发布信息", key: "meta.tags", label: "标签", type: "tags", span: 12 },
    { section: "发布信息", key: "meta.author", label: "作者", type: "text", span: 12 },
    { section: "发布信息", key: "meta.source", label: "来源", type: "text", span: 12 },
    { section: "发布信息", key: "meta.slug", label: "Slug", type: "text", span: 12, help: "URL：/news/[slug]" },
    { section: "发布信息", key: "meta.pinned", label: "置顶", type: "switch", span: 12 },
    { section: "发布信息", key: "meta.publishAt", label: "定时发布", type: "datetime", span: 12 },

    { section: "媒体", key: "meta.cover", label: "封面图", type: "image", span: 24 },
    { section: "SEO", key: "seo.title", label: "SEO 标题", type: "text", span: 24 },
    { section: "SEO", key: "seo.description", label: "SEO 描述", type: "textarea", span: 24 },
    { section: "SEO", key: "seo.ogImage", label: "OG 图", type: "image", span: 24 },

    { section: "主题", key: "theme.primary", label: "主色", type: "color", span: 12 },
    { section: "主题", key: "theme.accent", label: "强调色", type: "color", span: 12 },
    { section: "主题", key: "theme.bg", label: "背景色", type: "color", span: 12 },
    { section: "主题", key: "theme.cardBg", label: "卡片色", type: "color", span: 12 },
    { section: "主题", key: "theme.radius", label: "圆角", type: "number", span: 12 },
    { section: "主题", key: "theme.contentWidth", label: "内容宽度", type: "number", span: 12 },
  ],
};

