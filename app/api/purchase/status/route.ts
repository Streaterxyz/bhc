/**
 * GET /api/purchase/status
 *
 * Polled by /welcome right after Stripe redirects a buyer back, until the
 * webhook has granted access. Returns `{ state: "paid" | "pending" | "none" }`
 * for the session's lead (or `none` with no session). Identity comes from the
 * signed session cookie only.
 */

import { NextResponse } from "next/server";

import { readLeadSession } from "@/lib/auth/cookie";
import { getPurchaseState } from "@/lib/purchases";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await readLeadSession();
  if (!session) return NextResponse.json({ state: "none" });
  const state = await getPurchaseState(session.leadId);
  return NextResponse.json(
    { state },
    { headers: { "Cache-Control": "no-store" } },
  );
}
