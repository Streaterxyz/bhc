import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { BhcLogo } from "@/components/brand/BhcLogo";
import { WelcomeStatus } from "@/components/funnel/WelcomeStatus";
import { readLeadSession } from "@/lib/auth/cookie";
import { getLeadById } from "@/lib/leads";
import { getPurchaseState } from "@/lib/purchases";

export const metadata: Metadata = {
  title: "Welcome — The Profit Patch Kit — BHC",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/**
 * Post-payment handoff. Stripe's return_url lands here (not back on the sales
 * page). If the webhook has already granted access we go straight into the
 * tools; otherwise we show "payment received, setting up" and poll until it
 * lands — so a buyer is never shown the offer again after paying.
 */
export default async function WelcomePage({
  searchParams,
}: {
  searchParams: Promise<{ redirect_status?: string }>;
}) {
  const session = await readLeadSession();
  const lead = session ? await getLeadById(session.leadId) : null;
  // No session on this browser (e.g. paid in an in-app browser, opened here
  // later) — the access email gets them in.
  if (!lead) redirect("/access");

  const { redirect_status } = await searchParams;
  const failed = redirect_status === "failed";
  // Stripe appends redirect_status to the return_url. Only claim "payment
  // received" when Stripe says so — an abandoned checkout also leaves a
  // pending row, so "pending" alone isn't proof of payment.
  const confirmed =
    redirect_status === "succeeded" || redirect_status === "processing";

  if (!failed && (await getPurchaseState(lead.id)) === "paid") {
    redirect("/app");
  }

  return (
    <div className="min-h-screen flex flex-col bg-bg-base">
      <header className="px-6 lg:px-12 h-16 flex items-center">
        <Link href="/" aria-label="BHC home" className="text-fg-primary">
          <BhcLogo className="h-5 w-auto" aria-label="Brendon Hill Consultancy home" />
        </Link>
      </header>
      <main className="flex-1 flex items-center justify-center px-6 lg:px-12 py-12 lg:py-20">
        <WelcomeStatus email={lead.email} failed={failed} confirmed={confirmed} />
      </main>
    </div>
  );
}
