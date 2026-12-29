import { notFound } from "next/navigation";

// The app has two root layouts, so unknown URLs need a route of their own to get a styled 404.
export default function Unknown() {
  notFound();
}
