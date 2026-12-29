import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { buildDiscovery } from "./event-discovery.ts";

/**
 * Public events homepage. Built from public, cached candidates. The reader's county is
 * passed in only to order the "Popular near you" rail; it is not stored.
 */
export const getEventDiscoveryFn = createServerFn({ method: "POST" })
  .validator((d: any) => ({
    counties: Array.isArray(d?.counties) ? d.counties.filter((c: unknown) => typeof c === "string").slice(0, 3) : [],
  }))
  .handler(async ({ data }) => {
    const mod = await import("./events-discovery.server");
    const events = await mod.publicDiscoveryCandidates();
    return buildDiscovery(events, { counties: data.counties });
  });

/** Public: records one genuine view (after the page was visible and analytics consent is given). */
export const recordEventViewFn = createServerFn({ method: "POST" })
  .validator((d: any) => ({ eventId: typeof d?.eventId === "string" ? d.eventId.slice(0, 120) : "", token: typeof d?.token === "string" ? d.token.slice(0, 100) : "" }))
  .handler(async ({ data }) => (await import("./events-discovery.server")).recordEventView(data));

/** Admin: set or clear an editor's pick. */
export const setEditorPickFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => ({ eventId: typeof d?.eventId === "string" ? d.eventId.slice(0, 120) : "", pick: d?.pick === true, order: Number(d?.order) || 0 }))
  .handler(async ({ data, context }) => (await import("./events-discovery.server")).setEditorPick({ ...data, adminId: String((context as any)?.userId || "") }));

/** Admin: the events the editors can pick from. */
export const editorPickCandidatesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await import("./events-discovery.server")).editorPickCandidates(String((context as any)?.userId || "")));
