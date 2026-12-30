import { notFound } from "next/navigation";

// The app has two root layouts, so unknown URLs need a route of their own to get a styled 404.
// A static export cannot render unknown paths on demand; GitHub Pages serves 404.html for those.
export const dynamicParams = false;
export function generateStaticParams() {
  // One unused path, because an empty list is treated as "no list" by the export.
  return [{ rest: ["not-found"] }];
}

export default function Unknown() {
  notFound();
}
