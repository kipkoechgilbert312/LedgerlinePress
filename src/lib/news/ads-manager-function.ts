import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const uid = (context: unknown) => String((context as { userId?: string })?.userId || "");
const srv = () => import("./ads-manager.server");

export const publicAdsConfigFn = createServerFn({ method: "GET" }).handler(async () => (await srv()).publicAdsConfig());

export const adminAdsOverviewFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(async ({ context }) => (await srv()).adminAdsOverview(uid(context)));

export const adminSaveAdsGlobalFn = createServerFn({ method: "POST" }).middleware([authMiddleware])
  .validator((d: { adsEnabled: boolean; approvalAdsDefault: boolean }) => d)
  .handler(async ({ data, context }) => (await srv()).adminSaveAdsGlobal(uid(context), data));

export const adminSaveAdSlotFn = createServerFn({ method: "POST" }).middleware([authMiddleware])
  .validator((d: { id: string; enabled: boolean; heightPx: number; label?: string }) => d)
  .handler(async ({ data, context }) => (await srv()).adminSaveAdSlot(uid(context), data));

export const adminSaveAdPartnerFn = createServerFn({ method: "POST" }).middleware([authMiddleware])
  .validator((d: { id: string; enabled: boolean; notes?: string; name?: string }) => d)
  .handler(async ({ data, context }) => (await srv()).adminSaveAdPartner(uid(context), data));

export const adminListCreativesFn = createServerFn({ method: "GET" }).middleware([authMiddleware])
  .validator((d: { slotId: string }) => d)
  .handler(async ({ data, context }) => (await srv()).adminListCreatives(uid(context), data.slotId));

export const adminSaveCreativeFn = createServerFn({ method: "POST" }).middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await srv()).adminSaveCreative(uid(context), data));

export const adminDeleteCreativeFn = createServerFn({ method: "POST" }).middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }) => (await srv()).adminDeleteCreative(uid(context), data.id));

export const adminSearchCreatorsFn = createServerFn({ method: "GET" }).middleware([authMiddleware])
  .validator((d: { q?: string } = {}) => d)
  .handler(async ({ data, context }) => (await srv()).adminSearchCreators(uid(context), String(data?.q || "")));

export const adminSetCreatorAdsFn = createServerFn({ method: "POST" }).middleware([authMiddleware])
  .validator((d: { userId: string; allowed: boolean }) => d)
  .handler(async ({ data, context }) => (await srv()).adminSetCreatorAds(uid(context), data.userId, data.allowed));

export const creatorAdsStatusFn = createServerFn({ method: "GET" }).middleware([authMiddleware])
  .handler(async ({ context }) => (await srv()).creatorAdsStatus(uid(context)));

export const setContentAdsFn = createServerFn({ method: "POST" }).middleware([authMiddleware])
  .validator((d: { kind: "community" | "hope"; id: string; enabled: boolean }) => d)
  .handler(async ({ data, context }) => (await srv()).setContentAds(uid(context), data.kind, data.id, data.enabled));
