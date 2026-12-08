import { getPosts } from "@/app/utils/utils";
import { Column } from "@/once-ui/components";
import styles from "./FeaturedWork.module.scss";

interface FeaturedWorkProps {
  range?: [number, number?];
}

function projectLabel(title: string) {
  const lower = title.toLowerCase();
  if (lower.includes("saas") || lower.includes("devops") || lower.includes("ai")) return "Product";
  if (lower.includes("agency") || lower.includes("client")) return "Agency";
  if (lower.includes("iot") || lower.includes("fuel")) return "IoT";
  if (lower.includes("rental") || lower.includes("delivery") || lower.includes("food")) return "App";
  return "Case Study";
}

export function FeaturedWork({ range = [1, 6] }: FeaturedWorkProps) {
  const allProjects = getPosts(["src", "app", "work", "projects"]);

  const sortedProjects = allProjects.sort((a, b) => {
    return new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime();
  });

  const featured = sortedProjects.slice(range[0] - 1, range[1] ?? sortedProjects.length);

  return (
    <Column fillWidth gap="32" paddingX="l" className={styles.section}>
      <div className={styles.header}>
        <p className={styles.eyebrow}>Selected Projects</p>
        <h2 className={styles.heading}>Featured work</h2>
        <p className={styles.subheading}>
          A closer look at products and platforms I&apos;ve designed, built, and shipped end to end.
        </p>
      </div>

      <div className={styles.bento}>
        {featured.map((post, index) => {
          const cover = post.metadata.images?.[0];
          const cardClass =
            index === 0
              ? `${styles.card} ${styles.cardFeatured}`
              : index === 1
                ? `${styles.card} ${styles.cardSecondary}`
                : `${styles.card} ${styles.cardCompact}`;

          return (
            <a key={post.slug} href={`/work/${post.slug}`} className={cardClass}>
              <div className={styles.media} aria-hidden="true">
                {cover && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={cover} alt="" className={styles.mediaImg} />
                )}
              </div>
              <div className={styles.overlay} aria-hidden="true" />
              <div className={styles.content}>
                <div className={styles.meta}>
                  <span className={styles.index}>{String(index + 1).padStart(2, "0")}</span>
                  <span className={styles.chip}>{projectLabel(post.metadata.title)}</span>
                </div>
                <h3 className={styles.title}>{post.metadata.title}</h3>
                <p className={styles.description}>{post.metadata.summary}</p>
                <span className={styles.cta}>
                  View case study
                  <span className={styles.ctaArrow} aria-hidden="true">
                    →
                  </span>
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </Column>
  );
}
