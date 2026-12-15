/**
 * Typed analytics helpers. Components call these instead of importing
 * posthog directly, so event names stay consistent and every call is a
 * safe no-op when PostHog isn't configured/loaded (e.g. local dev without
 * the key, or before init).
 */

import posthog from "posthog-js";

/** Canonical event names — single source of truth, avoids typos. */
export const EVENTS = {
  LEAD_CAPTURED: "lead_captured",
  VIDEO_PLAY: "training_video_play",
  VIDEO_25: "training_video_25",
  VIDEO_50: "training_video_50",
  VIDEO_75: "training_video_75",
  VIDEO_COMPLETE: "training_video_complete",
  BEGIN_CHECKOUT: "begin_checkout",
  PURCHASE_COMPLETE: "purchase_complete",
  PIN_CLICK: "pin_click",
  BOOK_CALL_OPEN: "book_call_open",
} as const;

export type AnalyticsEvent = (typeof EVENTS)[keyof typeof EVENTS];

function ready(): boolean {
  return (
    typeof window !== "undefined" &&
    // __loaded is set true by posthog.init(); false/undefined when unconfigured.
    Boolean((posthog as unknown as { __loaded?: boolean }).__loaded)
  );
}

/** Capture a product-analytics event. No-op when PostHog isn't loaded. */
export function capture(
  event: AnalyticsEvent,
  properties?: Record<string, unknown>,
): void {
  if (!ready()) return;
  posthog.capture(event, properties);
}

/** Tie subsequent events to a person (called on lead capture). */
export function identifyLead(
  email: string,
  properties?: Record<string, unknown>,
): void {
  if (!ready()) return;
  posthog.identify(email, { email, ...properties });
}

/**
 * Fire a Meta Pixel event (browser side). No-op when the pixel isn't loaded
 * (NEXT_PUBLIC_META_PIXEL_ID unset). Pass the same eventId to the matching
 * server-side CAPI call (lib/meta.ts) so Meta dedups the browser/server pair.
 */
export function metaTrack(
  event: string,
  params?: Record<string, unknown>,
  eventId?: string,
): void {
  if (typeof window === "undefined") return;
  const fbq = (window as { fbq?: (...args: unknown[]) => void }).fbq;
  if (!fbq) return;
  fbq("track", event, params ?? {}, eventId ? { eventID: eventId } : undefined);
}

/**
 * Push an event onto the GTM dataLayer (GA4 tags in the container pick these
 * up). No-op on the server; safe before GTM loads (the array is created and
 * GTM replays it on load).
 */
export function gtmEvent(event: string, params?: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  const w = window as { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event, ...params });
}
