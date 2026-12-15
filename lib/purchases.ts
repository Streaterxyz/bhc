/**
 * Purchase lookups. The source of truth for download entitlement is a
 * `paid` (not `refunded`) row in `purchases` for the lead.
 */

import { and, desc, eq, gt } from "drizzle-orm";

import { db } from "@/lib/db/client";
import { purchases } from "@/lib/db/schema";

/**
 * True when the lead has at least one settled, non-refunded purchase of
 * the toolkit. Drives the post-purchase UI on /training and the /downloads
 * access gate.
 */
export async function hasActivePurchase(leadId: string): Promise<boolean> {
  const rows = await db
    .select({ id: purchases.id })
    .from(purchases)
    .where(and(eq(purchases.leadId, leadId), eq(purchases.status, "paid")))
    .limit(1);
  return rows.length > 0;
}

/**
 * Return the lead's active (paid, non-refunded) purchase id, or null.
 * Used by the download route to tie the audit log to the purchase.
 */
export async function getActivePurchaseId(
  leadId: string,
): Promise<string | null> {
  const rows = await db
    .select({ id: purchases.id })
    .from(purchases)
    .where(and(eq(purchases.leadId, leadId), eq(purchases.status, "paid")))
    .limit(1);
  return rows[0]?.id ?? null;
}

/** How long after starting checkout a pending purchase counts as "in flight". */
const PENDING_WINDOW_MS = 30 * 60 * 1000;

export type PurchaseState = "paid" | "pending" | "none";

/**
 * Entitlement state for the post-payment handoff:
 *   - "paid"    → has an active purchase (webhook has landed)
 *   - "pending" → started checkout in the last 30 min but the webhook hasn't
 *                 granted access yet (Stripe redirects before it arrives)
 *   - "none"    → neither
 * Lets /welcome and the /app gate show "finalising…" instead of bouncing a
 * buyer who has just paid back to the sales page.
 */
export async function getPurchaseState(leadId: string): Promise<PurchaseState> {
  if (await hasActivePurchase(leadId)) return "paid";
  const since = new Date(Date.now() - PENDING_WINDOW_MS);
  const rows = await db
    .select({ id: purchases.id })
    .from(purchases)
    .where(
      and(
        eq(purchases.leadId, leadId),
        eq(purchases.status, "pending"),
        gt(purchases.createdAt, since),
      ),
    )
    .orderBy(desc(purchases.createdAt))
    .limit(1);
  return rows.length > 0 ? "pending" : "none";
}
