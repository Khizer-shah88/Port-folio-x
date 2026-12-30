import { baseURL } from "@/app/resources";
import { getPosts } from "@/app/utils/utils";

export const dynamic = "force-static";

export default function sitemap() {
  const site = `https://${baseURL}`;
  const projects = getPosts(["src", "app", "work", "projects"]).map(({ slug }) => ({
    url: `${site}/work/${slug}`,
  }));

  return [{ url: site }, ...projects];
}
