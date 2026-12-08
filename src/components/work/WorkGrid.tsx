import { getPosts } from "@/app/utils/utils";
import styles from "./WorkGrid.module.scss";

function projectLabel(title: string) {
  const lower = title.toLowerCase();
  if (lower.includes("saas") || lower.includes("devops") || lower.includes("ai")) return "Product";
  if (lower.includes("agency")) return "Agency";
  if (lower.includes("client") || lower.includes("commercial")) return "Client";
  if (lower.includes("iot") || lower.includes("fuel")) return "IoT";
  if (lower.includes("rental") || lower.includes("delivery") || lower.includes("food")) return "App";
  return "Case Study";
}

export function WorkGrid() {
  const allProjects = getPosts(["src", "app", "work", "projects"]);

  const sortedProjects = allProjects.sort((a, b) => {
    return new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime();
  });

  return (
    <div className={styles.grid}>
      {sortedProjects.map((post, index) => {
        const cover = post.metadata.images?.[0];

        return (
          <a key={post.slug} href={`/work/${post.slug}`} className={styles.card}>
            <div className={styles.media}>
              {cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cover} alt={post.metadata.title} className={styles.mediaImg} />
              ) : null}
            </div>

            <div className={styles.body}>
              <div className={styles.meta}>
                <span className={styles.chip}>{projectLabel(post.metadata.title)}</span>
                <span className={styles.index}>{String(index + 1).padStart(2, "0")}</span>
              </div>

              <h2 className={styles.title}>{post.metadata.title}</h2>
              <p className={styles.description}>{post.metadata.summary}</p>

              <div className={styles.footer}>
                <span className={styles.cta}>
                  View case study
                  <span className={styles.arrow} aria-hidden="true">
                    →
                  </span>
                </span>
                {post.metadata.link ? <span className={styles.external}>Live available</span> : null}
              </div>
            </div>
          </a>
        );
      })}
    </div>
  );
}
