import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap missing">
      <h1>Page not found</h1>
      <p>This page doesn’t exist, or it has moved.</p>
      <Link className="button" href="/">
        Go to the homepage
      </Link>
    </main>
  );
}
