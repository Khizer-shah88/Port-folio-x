import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";

import { shareImage } from "@/app/resources";
import { profile } from "@/app/resources/site";
import { getPosts } from "@/app/utils/utils";
import { EmailLink } from "@/components/site/EmailLink";
import { SolidityCode } from "@/components/site/SolidityCode";
import { source } from "@/components/site/web3Contract";

type Props = { params: { slug: string } };

const projects = () => getPosts(["src", "app", "work", "projects"]);
const find = (slug: string) => projects().find((project) => project.slug === slug);

export function generateStaticParams() {
  return projects().map(({ slug }) => ({ slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const project = find(params.slug);
  if (!project) return {};
  const { title, summary } = project.metadata;
  const image = shareImage(title);
  return {
    title,
    description: summary,
    openGraph: { title, description: summary, type: "article", url: `/work/${params.slug}`, images: [image] },
    twitter: { card: "summary_large_image", title, description: summary, images: [image] },
  };
}

// Spans, because MDX puts images inside a paragraph.
function Illustration({ src, alt = "" }: { src?: string; alt?: string }) {
  return (
    <span className="illustration">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} loading="lazy" />
      <span>{alt ? `${alt} (illustration)` : "Illustration"}</span>
    </span>
  );
}

function Contract() {
  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: long lines scroll, so it needs keyboard focus
    <pre className="case-code" tabIndex={0} aria-label="KhzSwap.sol">
      <SolidityCode code={source} />
    </pre>
  );
}

export default function CaseStudy({ params }: Props) {
  const project = find(params.slug);
  if (!project) notFound();

  const { title, summary, link, images } = project.metadata;
  const [name, subtitle] = title.split(" — ");

  return (
    <>
      <header className="dark case-head">
        <div className="wrap">
          <nav aria-label="Main">
            <Link href="/#projects">All projects</Link>
            <Link href="/#contact">Contact</Link>
          </nav>
          <h1>{name}</h1>
          {subtitle && <p className="case-subtitle">{subtitle}</p>}
          <p className="case-summary">{summary}</p>
          {link && (
            <a className="button" href={link}>
              {link.includes("github.com") ? "Code on GitHub" : "Visit the site"}
            </a>
          )}
        </div>
      </header>
      <main className="wrap case-body">
        {images[0] && <Illustration src={images[0]} alt={name} />}
        <MDXRemote source={project.content} components={{ img: Illustration, Contract }} />
        <p className="case-end">
          <EmailLink className="button" email={profile.email}>
            Email me
          </EmailLink>
        </p>
      </main>
    </>
  );
}
