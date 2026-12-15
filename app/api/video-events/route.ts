/**
 * POST /api/video-events
 *
 * Records training-video player progress. Called (throttled) from the
 * TrainingVideo client component. Cookie-gated: only an authenticated
 * lead can write events, and they can only write events for themselves
 * (the lead id comes from the verified session, never from the body).
 *
 * Powers the admin drop-off curve in a later phase ("where does the
 * training lose people?").
 */

import { and, eq, inArray } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";

import { db } from "@/lib/db/client";
import { videoEvents } from "@/lib/db/schema";
import { readLeadSession, clearLeadCookie } from "@/lib/auth/cookie";
import { loopsTrackEvent, loopsUpsertContact } from "@/lib/loops";
import { metaRequestContext, sendMetaEvent } from "@/lib/meta";

export const runtime = "nodejs";

const ALLOWED_EVENTS = new Set([
  "play",
  "pause",
  "progress",
  "progress_25",
  "progress_50",
  "progress_75",
  "complete",
]);

// Mid-video milestones forwarded to Loops (first occurrence per lead only).
// `later` = events that mean the viewer is already past this milestone, so a
// late-arriving 50% never downgrades a contact who already hit 75%.
const PROGRESS_MILESTONES: Record<
  string,
  { percent: number; event: string; later: string[] }
> = {
  progress_50: {
    percent: 50,
    event: "watched_training_50",
    later: ["progress_75", "complete"],
  },
  progress_75: { percent: 75, event: "watched_training_75", later: ["complete"] },
};

type Body = {
  eventType?: unknown;
  watchedSeconds?: unknown;
  durationSeconds?: unknown;
};

function asInt(v: unknown): number | null {
  if (typeof v !== "number" || !Number.isFinite(v)) return null;
  return Math.max(0, Math.round(v));
}

/**
 * Postgres foreign-key violation. Surfaces when the cookie holds a leadId
 * that no longer exists in `leads` (DB reset in dev, lead deleted for GDPR
 * in prod). The Drizzle error nests the pg error under `.cause`.
 */
function isForeignKeyViolation(err: unknown): boolean {
  const code = (err as { cause?: { code?: string }; code?: string })?.cause
    ?.code ?? (err as { code?: string })?.code;
  return code === "23503";
}

export async function POST(req: NextRequest) {
  const session = await readLeadSession();
  if (!session) {
    // No valid lead session → silently accept so the client doesn't retry
    // loudly, but record nothing. 204 = "noted, nothing to return".
    return new NextResponse(null, { status: 204 });
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON body." },
      { status: 400 },
    );
  }

  const eventType =
    typeof body.eventType === "string" ? body.eventType : null;
  if (!eventType || !ALLOWED_EVENTS.has(eventType)) {
    return NextResponse.json(
      { ok: false, error: "Unknown event type." },
      { status: 422 },
    );
  }

  try {
    // First time this lead hits a mid-video milestone? (The player re-sends
    // progress events on every play/seek, so only the first one should reach
    // Loops — otherwise a rewatch would re-enter the offer sequence.)
    const milestone = PROGRESS_MILESTONES[eventType];
    const firstMilestone = milestone
      ? (
          await db
            .select({ id: videoEvents.id })
            .from(videoEvents)
            .where(
              and(
                eq(videoEvents.leadId, session.leadId),
                inArray(videoEvents.eventType, [
                  eventType,
                  ...milestone.later,
                ]),
              ),
            )
            .limit(1)
        ).length === 0
      : false;

    await db.insert(videoEvents).values({
      leadId: session.leadId,
      eventType,
      watchedSeconds: asInt(body.watchedSeconds),
      durationSeconds: asInt(body.durationSeconds),
    });

    // Mid-video buy signals. Most leads never finish a 34-minute video, so
    // Loops can start a (shorter) offer sequence at 50% / 75% watched instead
    // of waiting for `completed_training`. trainingProgress is a property so
    // audience filters can use it; the event is the workflow trigger.
    if (milestone && firstMilestone) {
      await loopsUpsertContact(session.email, {
        trainingProgress: milestone.percent,
      });
      await loopsTrackEvent(session.email, milestone.event);
    }

    // Strong buy-signal → let Loops trigger a post-training follow-up
    // sequence. Best-effort; never affects the telemetry response.
    if (eventType === "complete") {
      // Property + event: the property lets Loops workflows branch/filter on
      // completion state (events alone can't be used in audience conditions).
      await loopsUpsertContact(session.email, { trainingCompleted: true });
      await loopsTrackEvent(session.email, "completed_training");
      // Meta custom event — the ad-optimisation signal while purchase volume
      // is low. Lead-id-keyed event id → idempotent across repeat completes.
      await sendMetaEvent({
        eventName: "CompletedTraining",
        eventId: `training-${session.leadId}`,
        email: session.email,
        externalId: session.leadId,
        ...metaRequestContext(req),
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    // Stale cookie: leadId no longer exists in `leads`. Clear the cookie so
    // the visitor is cleanly re-gated on their next /training visit, and
    // treat as a no-op rather than an error.
    if (isForeignKeyViolation(err)) {
      await clearLeadCookie();
      return new NextResponse(null, { status: 204 });
    }
    // Genuine, unexpected failure. Telemetry is best-effort and the client
    // is fire-and-forget, so don't surface a hard 500 — log it server-side
    // for visibility and acknowledge with 202.
    console.error("[/api/video-events] insert failed:", err);
    return new NextResponse(null, { status: 202 });
  }
}
