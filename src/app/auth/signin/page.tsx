import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { currentUser } from "@/lib/auth";
import { supabaseConfigured } from "@/lib/supabase/env";
import { PageShell } from "@/components/shell";
import { SignInForm } from "@/components/sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; next?: string; error?: string }>;
}) {
  const { callbackUrl, next, error } = await searchParams;
  const target = next ?? callbackUrl ?? "/new";

  const user = await currentUser();
  if (user) redirect(target);

  return (
    <PageShell narrow>
      <p className="fa-mono text-ink-faint mb-3">Welcome</p>
      <h1 className="fa-display text-[32px] sm:text-[40px] mb-3">Sign in</h1>
      <p className="text-ink-soft max-w-[46ch] mb-8">
        Enter your email and we&apos;ll send a one-time sign-in link. No password required.
      </p>

      {!supabaseConfigured && (
        <div className="fa-alert info mb-6 max-w-md">
          Sign-in isn&apos;t configured yet. Add your Supabase URL and anon key to{" "}
          <code>.env</code> to enable magic links.
        </div>
      )}

      <SignInForm next={target} linkError={error === "link"} />
    </PageShell>
  );
}
