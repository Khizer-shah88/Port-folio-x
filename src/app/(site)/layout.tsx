import "./site.css";

import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { baseURL } from "@/app/resources";
import { profile } from "@/app/resources/site";

const display = localFont({
  src: "../../../public/fonts/special-gothic-expanded.woff2",
  variable: "--font-display",
  weight: "400",
  display: "swap",
});

const text = localFont({
  src: "../../../public/fonts/special-gothic.woff2",
  variable: "--font-text",
  weight: "400 700",
  display: "swap",
});

const title = `${profile.name} | ${profile.role}`;
const image = `/og?title=${encodeURIComponent(profile.role)}`;

export const metadata: Metadata = {
  metadataBase: new URL(`https://${baseURL}`),
  title: { default: title, template: `%s | ${profile.name}` },
  description: profile.intro,
  openGraph: {
    title,
    description: profile.intro,
    url: "/",
    siteName: profile.name,
    type: "website",
    images: [image],
  },
  twitter: { card: "summary_large_image", title, description: profile.intro, images: [image] },
};

export const viewport: Viewport = { themeColor: "#4a1026" };

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
