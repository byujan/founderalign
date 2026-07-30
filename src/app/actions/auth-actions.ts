"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";

export type AuthState = { error?: string; info?: string; sentTo?: string };

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function safeNext(next: string | null): string {
  // Only allow same-origin app paths as post-login redirect targets.
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  return "/new";
}

async function originFromHeaders(): Promise<string> {
  const h = await headers();
  const origin = h.get("origin");
  if (origin) return origin;
  const host = h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  if (host) return `${proto}://${host}`;
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

/** Single entry point used by the auth form; dispatches on the `mode` field. */
export async function authenticate(prev: AuthState, formData: FormData): Promise<AuthState> {
  switch (String(formData.get("mode"))) {
    case "signup":
      return signUpWithPassword(prev, formData);
    case "magic":
      return sendMagicLink(prev, formData);
    default:
      return signInWithPassword(prev, formData);
  }
}

export async function signInWithPassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(String(formData.get("next") ?? ""));

  if (!EMAIL_RE.test(email) || !password) return { error: "Enter your email and password." };
  if (!supabaseConfigured) return { error: "Sign-in isn't configured yet." };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };
  redirect(next);
}

export async function signUpWithPassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");
  const next = safeNext(String(formData.get("next") ?? ""));

  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (password !== confirm) return { error: "Passwords don't match." };
  if (!supabaseConfigured) return { error: "Sign-up isn't configured yet." };

  const supabase = await createSupabaseServerClient();
  const origin = await originFromHeaders();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error) return { error: error.message };
  // If email confirmation is disabled in Supabase, signUp returns a session
  // and we're logged in immediately. Otherwise a confirmation email was sent.
  if (data.session) redirect(next);
  return { info: "Account created — check your email to confirm your address, then sign in." };
}

export async function sendMagicLink(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const next = safeNext(String(formData.get("next") ?? ""));

  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address." };
  if (!supabaseConfigured) return { error: "Sign-in isn't configured yet." };

  const supabase = await createSupabaseServerClient();
  const origin = await originFromHeaders();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) return { error: error.message };
  return { sentTo: email };
}

/** Sends a password-reset email (routes back to /account to set a new one). */
export async function requestPasswordReset(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: "Enter a valid email address." };
  if (!supabaseConfigured) return { error: "Password reset isn't configured yet." };

  const supabase = await createSupabaseServerClient();
  const origin = await originFromHeaders();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=${encodeURIComponent("/account?reset=1")}`,
  });
  if (error) return { error: error.message };
  return { sentTo: email };
}

/** Sets a new password for the currently signed-in (or recovery) session. */
export async function updatePassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (password !== confirm) return { error: "Passwords don't match." };
  if (!supabaseConfigured) return { error: "Not configured." };

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You need to be signed in to change your password." };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };
  return { info: "Password updated. You can use it to sign in from now on." };
}

export async function signOut() {
  if (supabaseConfigured) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}
