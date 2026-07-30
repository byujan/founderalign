import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { signOut } from "@/app/actions/auth-actions";

export function LogoMark({ size = 21 }: { size?: number }) {
  const arm = Math.round(size * 0.62);
  const th = Math.max(2.5, Math.round(size * 0.145));
  return (
    <span
      className="relative block flex-none"
      style={{ width: size + 9, height: size }}
      aria-hidden
    >
      <i
        className="absolute top-0 left-0 border-a"
        style={{ width: arm, height: arm, borderStyle: "solid", borderWidth: 0, borderTopWidth: th, borderLeftWidth: th }}
      />
      <i
        className="absolute bottom-0 right-0 border-b"
        style={{ width: arm, height: arm, borderStyle: "solid", borderWidth: 0, borderBottomWidth: th, borderRightWidth: th }}
      />
    </span>
  );
}

/**
 * Oversized decorative crop-mark artwork (hero, paywall, locked states).
 * The parent positions it; this fills the parent with a green top-left arm
 * and a red bottom-right arm.
 */
export function CropMarkArt({
  arm,
  stroke,
  opacity = 0.3,
  colorA = "var(--color-a)",
  colorB = "var(--color-b)",
  className = "",
}: {
  arm: number;
  stroke: number;
  opacity?: number;
  colorA?: string;
  colorB?: string;
  className?: string;
}) {
  return (
    <span className={`pointer-events-none ${className}`} style={{ opacity }} aria-hidden>
      <i
        className="absolute top-0 left-0"
        style={{ width: arm, height: arm, borderStyle: "solid", borderWidth: 0, borderTopWidth: stroke, borderLeftWidth: stroke, borderColor: colorA }}
      />
      <i
        className="absolute bottom-0 right-0"
        style={{ width: arm, height: arm, borderStyle: "solid", borderWidth: 0, borderBottomWidth: stroke, borderRightWidth: stroke, borderColor: colorB }}
      />
    </span>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 w-fit group">
      <LogoMark />
      <span className="text-[15px] sm:text-base font-bold tracking-tight text-ink group-hover:text-a transition-colors">
        Founder Alignment
      </span>
    </Link>
  );
}

export async function SiteHeader() {
  const user = await currentUser();
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/85 backdrop-blur-md">
      <div className="fa-container flex h-16 items-center justify-between gap-4">
        <Logo />
        {user ? (
          <nav className="flex items-center gap-2 sm:gap-4">
            <Link href="/new" className="fa-btn small">
              Your sessions
            </Link>
            <div className="flex items-center gap-3 sm:pl-4 sm:border-l border-line">
              <Link
                href="/account"
                className="hidden sm:inline text-ink-soft hover:text-a text-[13px] max-w-[170px] truncate transition-colors"
                title={`${user.email} — account settings`}
              >
                {user.email}
              </Link>
              <form action={signOut}>
                <button className="fa-btn ghost small" type="submit">
                  Sign out
                </button>
              </form>
            </div>
          </nav>
        ) : (
          <nav className="flex items-center gap-2 sm:gap-3">
            <Link href="/auth/signin" className="fa-btn ghost small">
              Sign in
            </Link>
            <Link href="/new" className="fa-btn small">
              Start a session
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line/80">
      <div className="fa-container flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 py-8 text-[13px] text-ink-soft">
        <div className="flex items-center gap-2.5">
          <LogoMark />
          <span>Answer apart. Decide together.</span>
        </div>
        <p className="max-w-[52ch] text-ink-faint">
          Questions adapted from First Round&apos;s &ldquo;50 Questions to Explore with a
          Potential Co-Founder&rdquo; (Paul Biggar, Gloria Lin &amp; friends).
        </p>
      </div>
    </footer>
  );
}

/** Standard page body wrapper: constrained width, vertical rhythm. */
export function PageShell({
  children,
  narrow,
}: {
  children: React.ReactNode;
  narrow?: boolean;
}) {
  return (
    <main className="flex-1 w-full py-10 sm:py-14">
      <div className={`fa-container ${narrow ? "fa-narrow" : ""}`}>{children}</div>
    </main>
  );
}
