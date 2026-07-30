import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { currentUser } from "@/lib/auth";
import { supabaseConfigured } from "@/lib/supabase/env";
import { PageShell } from "@/components/shell";
import { AuthForm } from "@/components/auth-form";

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
      <h1 className="fa-display text-[32px] sm:text-[40px] mb-3">Sign in or create an account</h1>
      <p className="text-ink-soft max-w-[48ch] mb-8">
        Use an email and password, or have us email you a one-time sign-in link.
      </p>

      {!supabaseConfigured && (
        <div className="fa-alert info mb-6 max-w-md">
          Sign-in isn&apos;t configured yet. Add your Supabase URL and key to <code>.env</code>.
        </div>
      )}

      <AuthForm next={target} linkError={error === "link"} />
    </PageShell>
  );
}
