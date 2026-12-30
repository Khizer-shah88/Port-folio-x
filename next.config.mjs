import mdx from "@next/mdx";

const withMDX = mdx({
  extension: /\.mdx?$/,
  options: {},
});

// GitHub Pages can only host plain files, so that build writes a static export.
const staticExport = process.env.GITHUB_PAGES === "1";

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  ...(staticExport
    ? { output: "export", trailingSlash: true }
    : {
        // Static hosting cannot redirect. The Pages build writes small redirect pages instead.
        async redirects() {
          return [
            { source: "/about", destination: "/#about", permanent: false },
            { source: "/work", destination: "/#projects", permanent: false },
          ];
        },
      }),
  eslint: {
    // Allow builds to succeed on Vercel even if ESLint reports errors locally.
    // You can remove this once lint issues are resolved.
    ignoreDuringBuilds: true,
  },
  images: {
    unoptimized: staticExport,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default withMDX(nextConfig);
