"use client";

/**
 * /welcome client: polls /api/purchase/status until Stripe's webhook has
 * granted access, then continues into the tools (/app → venue setup on first
 * visit). Also tells the buyer, plainly, how they get back in later.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const POLL_MS = 2000;
const GIVE_UP_MS = 60_000;

type Phase = "waiting" | "slow" | "failed";

export function WelcomeStatus({
  email,
  failed,
  confirmed,
}: {
  email: string;
  failed: boolean;
  /** Stripe's redirect said the payment succeeded/is processing. */
  confirmed: boolean;
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>(failed ? "failed" : "waiting");

  useEffect(() => {
    if (failed) return;
    let cancelled = false;
    const started = Date.now();

    async function tick() {
      try {
        const res = await fetch("/api/purchase/status", { cache: "no-store" });
        const data = (await res.json()) as { state?: string };
        if (cancelled) return;
        if (data.state === "paid") {
          router.replace("/app");
          return;
        }
      } catch {
        // Network blip — keep polling.
      }
      if (cancelled) return;
      if (Date.now() - started > GIVE_UP_MS) setPhase("slow");
      setTimeout(tick, POLL_MS);
    }

    tick();
    return () => {
      cancelled = true;
    };
  }, [failed, router]);

  if (phase === "failed") {
    return (
      <div className="w-full max-w-md text-center">
        <p className="eyebrow mb-4">Payment not completed</p>
        <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight mb-4">
          That payment didn&apos;t go through.
        </h1>
        <p className="text-fg-secondary mb-8">
          You haven&apos;t been charged. Try again, or use a different payment
          method.
        </p>
        <a
          href="/checkout"
          className="inline-flex items-center justify-center gap-3 bg-white text-black font-semibold text-base px-8 py-4 rounded-full hover:bg-[color:var(--accent)] transition-colors"
        >
          Back to checkout <span aria-hidden>→</span>
        </a>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md text-center">
      {confirmed ? (
        <>
          <div className="inline-flex items-center gap-2 text-[color:var(--accent)] font-semibold mb-4">
            <span aria-hidden>✓</span>
            <span>Payment received</span>
          </div>
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight mb-4">
            You&apos;re in. Setting up your tools…
          </h1>
        </>
      ) : (
        <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight mb-4">
          Checking your payment…
        </h1>
      )}

      {phase === "waiting" ? (
        <div className="flex justify-center mb-8" aria-live="polite">
          <span className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-[color:var(--border-strong)] border-t-[color:var(--accent)]" />
          <span className="sr-only">Setting up your account</span>
        </div>
      ) : confirmed ? (
        <p className="text-fg-secondary mb-8" aria-live="polite">
          This is taking longer than usual — your payment is safe. We&apos;ve
          emailed you an access link, or{" "}
          <a href="/app" className="underline hover:text-[color:var(--accent)]">
            try opening your tools
          </a>
          .
        </p>
      ) : (
        <p className="text-fg-secondary mb-8" aria-live="polite">
          We haven&apos;t received a completed payment yet. If you&apos;ve just
          paid, your access email will arrive shortly — otherwise{" "}
          <a href="/checkout" className="underline hover:text-[color:var(--accent)]">
            head back to checkout
          </a>
          .
        </p>
      )}

      {confirmed && (
      <div className="rounded-2xl border border-[color:var(--border-default)] bg-bg-elevated/40 p-6 text-left">
        <p className="text-sm font-semibold text-fg-primary mb-2">
          How you&apos;ll log in
        </p>
        <p className="text-sm text-fg-secondary leading-relaxed">
          There&apos;s no password. Your email{" "}
          <span className="text-fg-primary font-semibold break-all">{email}</span>{" "}
          is your login. On any device, tap <strong>Login</strong>{" "}at
          brendonhill.co and we&apos;ll email you a secure link. Your receipt
          and tax invoice are on their way to the same inbox.
        </p>
      </div>
      )}
    </div>
  );
}
