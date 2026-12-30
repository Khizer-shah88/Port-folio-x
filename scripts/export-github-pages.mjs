// Builds the static copy of the site for GitHub Pages, into ./out.
//
// GitHub Pages only serves files, so the parts that need a server are left out of
// this build: the share-image route, the blog's password check and the newsletter
// signup. The Vercel build is untouched and keeps all of them.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const host = process.env.PAGES_HOST || "khizer-shah88.github.io";

// Moved aside for the build, then put back, even if the build fails.
const serverOnly = ["src/app/api", "src/app/og", "src/pages"];
const parked = path.join(root, ".pages-server-only");

function park() {
  fs.rmSync(parked, { recursive: true, force: true });
  for (const rel of serverOnly) {
    const from = path.join(root, rel);
    if (!fs.existsSync(from)) continue;
    const to = path.join(parked, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.renameSync(from, to);
  }
}

function restore() {
  for (const rel of serverOnly) {
    const from = path.join(parked, rel);
    if (!fs.existsSync(from)) continue;
    const to = path.join(root, rel);
    fs.rmSync(to, { recursive: true, force: true });
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.renameSync(from, to);
  }
  fs.rmSync(parked, { recursive: true, force: true });
}

function redirectPage(from, to) {
  const dir = path.join(root, "out", from);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, "index.html"),
    `<!doctype html><meta charset="utf-8"><title>Redirecting</title>` +
      `<link rel="canonical" href="https://${host}${to}">` +
      `<meta http-equiv="refresh" content="0; url=${to}">` +
      `<script>location.replace(${JSON.stringify(to)})</script>` +
      `<a href="${to}">Continue</a>`,
  );
}

park();
let status = 1;
try {
  const build = spawnSync("npx", ["next", "build"], {
    stdio: "inherit",
    shell: true,
    env: {
      ...process.env,
      GITHUB_PAGES: "1",
      NEXT_PUBLIC_STATIC_EXPORT: "1",
      NEXT_PUBLIC_SITE_HOST: host,
    },
  });
  status = build.status ?? 1;
} finally {
  restore();
}

if (status === 0) {
  // Without this, GitHub's Jekyll step drops the _next folder.
  fs.writeFileSync(path.join(root, "out", ".nojekyll"), "");
  // The old addresses the Vercel site redirects.
  redirectPage("about", "/#about");
  redirectPage("work", "/#projects");
  console.log(`Static site written to out/ for https://${host}`);
}
process.exit(status);
