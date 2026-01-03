import type { NewsDoc, Block } from "@/app/lib/news/types";
import { BlockRenderer } from "./BlockRenderer";
import styles from "./NewsRenderer.module.css";

export function NewsRenderer({ doc }: { doc: NewsDoc }) {
  const t = doc.theme;

  const cssVars = {
    "--primary": t.primary,
    "--accent": t.accent,
    "--bg": t.bg,
    "--cardBg": t.cardBg,
    "--text": t.text,
    "--radius": `${t.radius}px`,
    "--fontScale": t.fontScale,
  } as React.CSSProperties;

  return (
    <article className={styles.article} style={cssVars}>
      <div className={styles.shell} style={{ maxWidth: t.contentWidth }}>
        {/* Header */}
        <header className={styles.header}>
          {doc.meta.cover?.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={doc.meta.cover.url} alt={doc.meta.cover.alt || ""} className={styles.coverImage} />
          )}
          <h1 className={styles.title}>{doc.meta.title}</h1>
          {doc.meta.subtitle && <p className={styles.subtitle}>{doc.meta.subtitle}</p>}
          {doc.meta.summary && <p className={styles.summary}>{doc.meta.summary}</p>}
          <div className={styles.meta}>
            {doc.meta.author && <span>作者：{doc.meta.author}</span>}
            {doc.meta.source && <span>来源：{doc.meta.source}</span>}
          </div>
          {doc.meta.tags.length > 0 && (
            <div className={styles.tags}>
              {doc.meta.tags.map((tag, idx) => (
                <span key={idx} className={styles.tag}>{tag}</span>
              ))}
            </div>
          )}
        </header>

        {/* Body */}
        <div className={styles.body}>
          {doc.blocks.map((block) => (
            <div key={block.id} className={styles.blockWrapper}>
              <BlockRenderer block={block as Block} />
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

