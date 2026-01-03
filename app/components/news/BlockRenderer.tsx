import type { Block } from "@/app/lib/news/types";
import styles from "./BlockRenderer.module.css";

export function BlockRenderer({ block }: { block: Block }) {
  switch (block.type) {
    case "richText":
      return <div className={styles.richText} dangerouslySetInnerHTML={{ __html: block.data.html }} />;
    
    case "callout":
      return (
        <div className={`${styles.callout} ${styles[`callout${block.data.tone.charAt(0).toUpperCase() + block.data.tone.slice(1)}`]}`}>
          {block.data.title ? <div className={styles.calloutTitle}>{block.data.title}</div> : null}
          <div dangerouslySetInnerHTML={{ __html: block.data.contentHtml }} />
        </div>
      );
    
    case "image":
      return (
        <figure className={styles.figure} style={{ textAlign: block.data.align || "center" }}>
          {block.data.media?.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img 
              src={block.data.media.url} 
              alt={block.data.media.alt || ""} 
              style={{ borderRadius: block.data.radius ?? 12, maxWidth: "100%" }} 
            />
          ) : (
            <div className={styles.imagePlaceholder}>未选择图片</div>
          )}
          {block.data.caption ? <figcaption className={styles.figcaption}>{block.data.caption}</figcaption> : null}
        </figure>
      );
    
    case "quote":
      return (
        <blockquote className={styles.quote}>
          <div className={styles.quoteText}>{block.data.text}</div>
          {block.data.by ? <div className={styles.quoteBy}>— {block.data.by}</div> : null}
        </blockquote>
      );
    
    case "divider":
      return <hr className={`${styles.divider} ${block.data.style === "dashed" ? styles.dashed : ""}`} />;
    
    case "cta":
      return (
        <div className={styles.cta}>
          <div className={styles.ctaText}>{block.data.text}</div>
          <a className={styles.ctaBtn} href={block.data.href} target="_blank" rel="noreferrer">
            {block.data.buttonText}
          </a>
        </div>
      );
    
    case "gallery":
      return (
        <div className={styles.gallery} style={{ gridTemplateColumns: `repeat(${block.data.columns}, 1fr)` }}>
          {block.data.medias.map((media, idx) => (
            media?.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={idx} src={media.url} alt={media.alt || ""} className={styles.galleryImg} />
            ) : null
          ))}
        </div>
      );
    
    default:
      return null;
  }
}

