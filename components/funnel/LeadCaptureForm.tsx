"use client";

/**
 * Email capture form for /training. On success it POSTs to /api/leads
 * (which sets the session cookie server-side) then calls router.refresh()
 * so the server component re-renders /training in its authenticated state.
 *
 * Captures UTM params from the current URL so paid-traffic attribution
 * flows through to the leads table.
 */

import { useState, useRef, useCallback, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";

import {
  capture,
  identifyLead,
  metaTrack,
  gtmEvent,
  EVENTS,
} from "@/lib/analytics";
import { suggestEmailCorrection } from "@/lib/email-validation";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
// Module-level constant so the prop identity is STABLE across re-renders —
// an inline object would re-initialise the widget mid-challenge (→ 600010).
// "interaction-only": the widget stays invisible unless Cloudflare actually
// needs the visitor to click — no "Verify you are human" box for most people.
const TURNSTILE_OPTIONS = {
  theme: "dark",
  retry: "auto",
  appearance: "interaction-only",
} as const;

const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

export function LeadCaptureForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  // "Did you mean …?" — computed on blur so we don't nag mid-typing.
  const [suggestion, setSuggestion] = useState<string | null>(null);

  const onEmailChange = useCallback((value: string) => {
    setEmail(value);
    setSuggestion(null); // clear stale suggestion while they edit
  }, []);

  const onEmailBlur = useCallback(() => {
    setSuggestion(email ? suggestEmailCorrection(email) : null);
  }, [email]);

  const applySuggestion = useCallback(() => {
    if (suggestion) setEmail(suggestion);
    setSuggestion(null);
  }, [suggestion]);

  // Turnstile token + a handle to reset the widget after a failed attempt
  // (tokens are single-use).
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileRef = useRef<TurnstileInstance | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  // Set when the visitor submits before the (invisible) Turnstile check has
  // finished — we submit for them the moment the token arrives.
  const submitWhenVerifiedRef = useRef(false);
  const turnstileEnabled = Boolean(TURNSTILE_SITE_KEY);

  // Stable handlers (empty deps) so the widget isn't re-initialised by the
  // form's re-renders / mount animation — re-init mid-challenge causes 600010.
  const onTurnstileSuccess = useCallback((token: string) => {
    setTurnstileToken(token);
    setStatus((s) => (s === "error" ? "idle" : s));
    if (submitWhenVerifiedRef.current) {
      submitWhenVerifiedRef.current = false;
      // Next tick, so onSubmit sees the new token in state.
      setTimeout(() => formRef.current?.requestSubmit(), 0);
    }
  }, []);
  const onTurnstileClear = useCallback(() => {
    setTurnstileToken(null);
    // A submit was waiting on verification that has now failed/expired —
    // release the button and say so, rather than spinning forever.
    if (submitWhenVerifiedRef.current) {
      submitWhenVerifiedRef.current = false;
      setStatus("error");
      setError("We couldn't verify your browser. Please try again.");
    }
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();

    // Require a Turnstile token when the challenge is enabled.
    // The check runs invisibly (interaction-only). If it hasn't finished yet,
    // wait and auto-submit rather than asking them to "complete" something
    // they can't see. If Cloudflare does need a click, the widget appears.
    if (turnstileEnabled && !turnstileToken) {
      submitWhenVerifiedRef.current = true;
      setStatus("loading");
      setError(null);
      return;
    }

    setStatus("loading");
    setError(null);

    const utm: Record<string, string> = {};
    for (const key of UTM_KEYS) {
      const v = searchParams.get(key);
      if (v) utm[key] = v;
    }

    // Shared with the server's CAPI mirror of the Lead event so Meta dedups
    // the browser/server pair.
    const metaEventId = crypto.randomUUID();

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          name: name || undefined,
          source: "training",
          turnstileToken,
          utm,
          metaEventId,
          landingPage:
            typeof window !== "undefined" ? window.location.pathname : null,
          referrer:
            typeof document !== "undefined" ? document.referrer || null : null,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setStatus("error");
        // Surface the Turnstile reason inline when present so the real cause
        // is visible (instead of a re-fired challenge masking it).
        const tsCodes = (data.turnstile as string[] | undefined)?.join(", ");
        setError(
          tsCodes
            ? `Verification failed (${tsCodes}).`
            : (data.error ?? "Something went wrong. Please try again."),
        );
        setTurnstileToken(null);
        return;
      }

      // Tie this person to all subsequent analytics, then record the
      // conversion. identify creates the PostHog person profile (we use
      // identified_only profiles).
      identifyLead(email, { name: name || undefined, ...utm });
      capture(EVENTS.LEAD_CAPTURED, { source: "training" });
      metaTrack("Lead", { content_name: "free-training" }, metaEventId);
      // GA4 recommended lead event (via GTM) — marked as a key event in GA.
      gtmEvent("generate_lead", { lead_source: "training" });

      // Cookie is set server-side; re-render the page into its
      // authenticated (video) state.
      router.refresh();
    } catch {
      setStatus("error");
      setError("Network error. Please check your connection and try again.");
      setTurnstileToken(null);
    }
  }

  return (
    <motion.form
      ref={formRef}
      onSubmit={onSubmit}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-md"
      noValidate
    >
      <div className="space-y-3">
        <div>
          <label htmlFor="name" className="sr-only">
            First name (optional)
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="First name (optional)"
            autoComplete="given-name"
            className="w-full px-5 py-4 rounded-xl bg-bg-elevated border border-[color:var(--border-default)] text-fg-primary placeholder:text-fg-muted focus:outline-none focus:border-[color:var(--accent)] transition-colors"
          />
        </div>

        <div>
          <label htmlFor="email" className="sr-only">
            Email address
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            onBlur={onEmailBlur}
            placeholder="you@email.com"
            autoComplete="email"
            aria-invalid={status === "error"}
            className="w-full px-5 py-4 rounded-xl bg-bg-elevated border border-[color:var(--border-default)] text-fg-primary placeholder:text-fg-muted focus:outline-none focus:border-[color:var(--accent)] transition-colors"
          />
          {suggestion && (
            <p className="mt-2 text-sm text-fg-tertiary">
              Did you mean{" "}
              <button
                type="button"
                onClick={applySuggestion}
                className="text-[color:var(--accent)] font-semibold underline underline-offset-2 hover:opacity-80"
              >
                {suggestion}
              </button>
              ?
            </p>
          )}
        </div>
      </div>

      {/* Turnstile — only renders when the site key is configured. Themed
          dark to match the form; resets after a failed submit. */}
      {turnstileEnabled && TURNSTILE_SITE_KEY && (
        <div className="mt-4">
          <Turnstile
            ref={turnstileRef}
            siteKey={TURNSTILE_SITE_KEY}
            onSuccess={onTurnstileSuccess}
            onExpire={onTurnstileClear}
            onError={onTurnstileClear}
            options={TURNSTILE_OPTIONS}
          />
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm text-[#ff6b5e]">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="group mt-5 w-full inline-flex items-center justify-center gap-3 bg-white text-black font-semibold text-base px-7 py-4 rounded-full hover:bg-[color:var(--accent)] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {status === "loading" ? (
          <span>Unlocking…</span>
        ) : (
          <>
            <span>Watch the free training</span>
            <span
              aria-hidden
              className="transition-transform group-hover:translate-x-1"
            >
              →
            </span>
          </>
        )}
      </button>

      <p className="mt-4 text-xs text-fg-muted text-center">
        No spam. Unsubscribe anytime. Your email unlocks instant access.
      </p>
    </motion.form>
  );
}
