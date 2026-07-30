"use client";

import Link from "next/link";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex-1 w-full py-14">
      <div className="fa-container fa-narrow">
        <p className="fa-mono text-ink-faint mb-3">Something broke</p>
        <h1 className="fa-display text-4xl sm:text-5xl mb-3">That didn&apos;t go as planned.</h1>
        <p className="text-ink-soft max-w-[46ch] mb-7">
          An unexpected error occurred. You can try again, or head back home.
        </p>
        <div className="flex gap-2.5 flex-wrap">
          <button className="fa-btn" onClick={reset}>
            Try again
          </button>
          <Link href="/" className="fa-btn ghost">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
