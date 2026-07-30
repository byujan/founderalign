import { cache } from "react";
import { prisma } from "./db";
import { createSupabaseServerClient } from "./supabase/server";
import { supabaseConfigured } from "./supabase/env";
import type { User } from "@/generated/prisma/client";

/**
 * The signed-in app user, auto-provisioned from the Supabase auth session
 * on first authenticated request. Returns null when signed out (or when
 * Supabase isn't configured yet).
 *
 * Wrapped in React `cache()` so it runs once per request even though the
 * layout header and the page both call it — otherwise two concurrent
 * "create" branches race on the first login and one hits a unique-
 * constraint error. The try/catch additionally covers cross-request races.
 */
export const currentUser = cache(async (): Promise<User | null> => {
  if (!supabaseConfigured) return null;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return null;

  const name =
    (typeof user.user_metadata?.name === "string" && user.user_metadata.name) || null;

  try {
    return await prisma.user.upsert({
      where: { email: user.email },
      update: { supabaseId: user.id },
      create: { email: user.email, supabaseId: user.id, name },
    });
  } catch {
    // A concurrent request already provisioned this user (unique-constraint
    // race). Re-read the row that now exists and return it.
    const existing =
      (await prisma.user.findUnique({ where: { supabaseId: user.id } })) ??
      (await prisma.user.findUnique({ where: { email: user.email } }));
    if (existing) return existing;
    throw new Error("Failed to provision user");
  }
});
