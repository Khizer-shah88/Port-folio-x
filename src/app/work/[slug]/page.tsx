import { notFound } from "next/navigation";
import { CustomMDX } from "@/components/mdx";
import { getPosts } from "@/app/utils/utils";
import { AvatarGroup, Button, Column, Flex, Text } from "@/once-ui/components";
import { baseURL } from "@/app/resources";
import { person } from "@/app/resources/content";
import { formatDate } from "@/app/utils/formatDate";
import ScrollToHash from "@/components/ScrollToHash";
import styles from "@/components/work/ProjectCase.module.scss";

interface WorkParams {
  params: {
    slug: string;
  };
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const posts = getPosts(["src", "app", "work", "projects"]);
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export function generateMetadata({ params: { slug } }: WorkParams) {
  let post = getPosts(["src", "app", "work", "projects"]).find((post) => post.slug === slug);

  if (!post) {
    return;
  }

  let {
    title,
    publishedAt: publishedTime,
    summary: description,
    images,
    image,
    team,
  } = post.metadata;
  let ogImage = image
    ? `https://${baseURL}${image}`
    : images?.[0]
      ? `https://${baseURL}${images[0]}`
      : `https://${baseURL}/og?title=${title}`;

  return {
    title,
    description,
    images,
    team,
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime,
      url: `https://${baseURL}/work/${post.slug}`,
      images: [
        {
          url: ogImage,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default function Project({ params }: WorkParams) {
  let post = getPosts(["src", "app", "work", "projects"]).find((post) => post.slug === params.slug);

  if (!post) {
    notFound();
  }

  const avatars =
    post.metadata.team?.map((member) => ({
      src: member.avatar,
    })) || [];

  const images = post.metadata.images || [];
  const heroImage = images[0];
  const galleryImages = images.slice(1);

  return (
    <Column as="section" maxWidth="m" horizontal="center" gap="xl" className={styles.page}>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            headline: post.metadata.title,
            datePublished: post.metadata.publishedAt,
            dateModified: post.metadata.publishedAt,
            description: post.metadata.summary,
            image: heroImage
              ? `https://${baseURL}${heroImage}`
              : `https://${baseURL}/og?title=${post.metadata.title}`,
            url: `https://${baseURL}/work/${post.slug}`,
            author: {
              "@type": "Person",
              name: person.name,
            },
          }),
        }}
      />

      <div className={styles.hero}>
        <Button
          href="/work"
          variant="tertiary"
          weight="default"
          size="s"
          prefixIcon="chevronLeft"
          className={styles.back}
        >
          All projects
        </Button>

        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>Case study</p>
          <h1 className={styles.title}>{post.metadata.title}</h1>
          <p className={styles.summary}>{post.metadata.summary}</p>

          <div className={styles.metaRow}>
            {post.metadata.team && <AvatarGroup reverse avatars={avatars} size="m" />}
            <span className={styles.date}>{formatDate(post.metadata.publishedAt)}</span>
            {post.metadata.tag && (
              <span className={styles.chip}>
                {Array.isArray(post.metadata.tag) ? post.metadata.tag.join(" · ") : String(post.metadata.tag)}
              </span>
            )}
            <span className={styles.chip}>Full-stack</span>
            <span className={styles.chip}>Client work</span>
          </div>

          <div className={styles.ctaRow}>
            {post.metadata.link && (
              <Button href={post.metadata.link} variant="primary" size="m" suffixIcon="arrowUpRightFromSquare">
                Live project
              </Button>
            )}
            <Button href="/about" variant="secondary" size="m">
              About me
            </Button>
          </div>
        </div>

        {heroImage && (
          <div className={styles.heroMedia}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroImage}
              alt={post.metadata.title}
              className={styles.heroImg}
            />
          </div>
        )}
      </div>

      {galleryImages.length > 0 && (
        <div className={styles.gallery}>
          {galleryImages.map((src) => (
            <div key={src} className={styles.galleryItem}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className={styles.galleryImg} />
            </div>
          ))}
        </div>
      )}

      <Column className={styles.article} as="article" fillWidth>
        <CustomMDX source={post.content} />
      </Column>

      <ScrollToHash />
    </Column>
  );
}
