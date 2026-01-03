export type MediaRef = { id: string; url: string; alt?: string } | null;

export type Block =
  | { id: string; type: "richText"; data: { html: string } }
  | { id: string; type: "image"; data: { media: MediaRef; caption?: string; align?: "left"|"center"|"right"; radius?: number } }
  | { id: string; type: "gallery"; data: { medias: MediaRef[]; columns: 2|3|4 } }
  | { id: string; type: "callout"; data: { tone: "info"|"success"|"warning"|"danger"; title?: string; contentHtml: string } }
  | { id: string; type: "quote"; data: { text: string; by?: string } }
  | { id: string; type: "divider"; data: { style: "solid"|"dashed" } }
  | { id: string; type: "cta"; data: { text: string; buttonText: string; href: string; tone?: "primary"|"default" } };

export type NewsDoc = {
  templateKey: string;

  meta: {
    title: string;
    subtitle?: string;
    summary?: string;
    slug: string;
    channel: string;
    tags: string[];
    author?: string;
    source?: string;
    cover?: MediaRef;
    publishAt?: string;
    pinned?: boolean;
  };

  seo: {
    title?: string;
    description?: string;
    ogImage?: MediaRef;
  };

  theme: {
    primary: string;
    accent: string;
    bg: string;
    cardBg: string;
    text: string;
    radius: number;
    fontScale: number;
    contentWidth: number;
  };

  blocks: Block[];
};

// Block type names
export const ALL_BLOCKS = ["richText", "image", "gallery", "callout", "quote", "divider", "cta"] as const;

export type BlockType = typeof ALL_BLOCKS[number];

