import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { PageShell } from "@/components/shell";
import { UpdatePasswordForm } from "@/components/update-password-form";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ reset?: string }>;
}) {
  const { reset } = await searchParams;
  const user = await currentUser();
  if (!user) redirect(`/auth/signin?next=${encodeURIComponent("/account")}`);

  return (
    <PageShell narrow>
      <p className="fa-mono text-ink-faint mb-3">Account</p>
      <h1 className="fa-display text-[32px] sm:text-[40px] mb-3">Account</h1>
      <p className="text-ink-soft mb-8">
        Signed in as <strong className="text-ink">{user.email}</strong>.
      </p>

      <section className="fa-card">
        <h2 className="fa-display text-[21px] mb-1">
          {reset ? "Choose a new password" : "Change password"}
        </h2>
        <p className="text-ink-soft text-sm mb-5">
          {reset
            ? "You followed a reset link — set a new password below to finish."
            : "Set a new password. It takes effect immediately, on this device and everywhere."}
        </p>
        <UpdatePasswordForm />
      </section>

      <p className="text-ink-faint text-[13px] mt-6">
        <Link href="/new" className="text-a underline">
          Back to your sessions
        </Link>
      </p>
    </PageShell>
  );
}
