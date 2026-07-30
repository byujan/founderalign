import { NextResponse } from "next/server";
import { generatePairGuide } from "@/app/actions/guide-actions";

/**
 * Dev-only helper to exercise guide generation without a browser
 * (server actions are awkward to call from curl). Never available in
 * production builds.
 */
export async function POST(req: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const { sessionId, aId, bId } = await req.json();
  const result = await generatePairGuide(sessionId, aId, bId);
  return NextResponse.json(result);
}
