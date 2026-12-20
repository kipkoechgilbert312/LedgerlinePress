import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const srv = () => import("./community-locations.server");
const uid = (context: unknown) => String((context as { userId?: string })?.userId || "");

/** Public: active locations for the picker. */
export const listActiveLocationsFn = createServerFn({ method: "GET" }).handler(async () =>
  (await srv()).listLocations(null, false),
);

export const listAllLocationsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await srv()).listLocations(uid(context), true));

export const saveLocationFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).saveLocation(uid(context), data));

export const setLocationStatusFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) =>
    (await srv()).setLocationStatus(uid(context), String(data?.id || ""), data?.status === "disabled" ? "disabled" : "active"),
  );

export const mergeLocationsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) =>
    (await srv()).mergeLocations(uid(context), String(data?.sourceId || ""), String(data?.targetId || "")),
  );

export const listMyLocationsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await srv()).listMyLocations(uid(context)));

export const setMyLocationsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).setMyLocations(uid(context), Array.isArray(data?.ids) ? data.ids : []));
