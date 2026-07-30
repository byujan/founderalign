"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { generatePairGuide } from "@/app/actions/guide-actions";

export function GenerateGuideButton({
  sessionId,
  aId,
  bId,
  label = "Generate discussion guide",
}: {
  sessionId: string;
  aId: string;
  bId: string;
  label?: string;
}) {
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");
  const router = useRouter();

  if (state === "loading") return <p className="text-ink-soft text-sm">Reading both sides…</p>;

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <button
        className="fa-btn"
        onClick={async () => {
          setState("loading");
          const res = await generatePairGuide(sessionId, aId, bId).catch(() => ({ ok: false as const, error: "Request failed" }));
          if (res.ok) router.refresh();
          else setState("error");
        }}
      >
        {label}
      </button>
      {state === "error" && <span className="text-risk text-sm">Something went wrong — try again.</span>}
    </div>
  );
}
