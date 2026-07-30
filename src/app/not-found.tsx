import Link from "next/link";
import { PageShell } from "@/components/shell";

export default function NotFound() {
  return (
    <PageShell narrow>
      <p className="fa-mono text-ink-faint mb-3">404</p>
      <h1 className="fa-display text-4xl sm:text-5xl mb-3">This page wandered off.</h1>
      <p className="text-ink-soft max-w-[46ch] mb-7">
        The link may be broken, or the session may have been removed. Let&apos;s get you back.
      </p>
      <Link href="/" className="fa-btn">
        Back to home
      </Link>
    </PageShell>
  );
}
