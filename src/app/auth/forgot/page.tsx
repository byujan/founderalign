import Link from "next/link";
import type { Metadata } from "next";
import { PageShell } from "@/components/shell";
import { ForgotPasswordForm } from "@/components/forgot-password-form";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <PageShell narrow>
      <p className="fa-mono text-ink-faint mb-3">Password</p>
      <h1 className="fa-display text-[32px] sm:text-[40px] mb-3">Reset your password</h1>
      <p className="text-ink-soft max-w-[48ch] mb-8">
        Enter your email and we&apos;ll send a link to set a new password.
      </p>
      <ForgotPasswordForm />
      <p className="text-ink-faint text-[13px] mt-6">
        Remembered it?{" "}
        <Link href="/auth/signin" className="text-a underline">
          Back to sign in
        </Link>
      </p>
    </PageShell>
  );
}
