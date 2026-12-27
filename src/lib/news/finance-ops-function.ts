import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import type { FinAction } from "./finance-ops.server";

const uid = (context: unknown) => {
  const id = String((context as { userId?: string })?.userId || "");
  if (!id) throw new Error("Sign in required.");
  return id;
};
const load = () => import("./finance-ops.server");

export const myWalletFn = createServerFn({ method: "POST" }).middleware([authMiddleware])
  .handler(async ({ context }) => (await load()).myWallet(uid(context)));
export const myFinCampaignsFn = createServerFn({ method: "POST" }).middleware([authMiddleware])
  .handler(async ({ context }) => (await load()).myCampaigns(uid(context)));
export const finOverviewFn = createServerFn({ method: "POST" }).middleware([authMiddleware])
  .handler(async ({ context }) => (await load()).adminOverview(uid(context)));
export const finActFn = createServerFn({ method: "POST" }).middleware([authMiddleware])
  .inputValidator((d: FinAction) => d)
  .handler(async ({ context, data }) => (await load()).act(uid(context), data));
export const myShareCodeFn = createServerFn({ method: "POST" }).middleware([authMiddleware])
  .handler(async ({ context }) => (await load()).shareCode(uid(context)));
export const claimShareFn = createServerFn({ method: "POST" }).middleware([authMiddleware])
  .inputValidator((d: { code: string; slug: string }) => d)
  .handler(async ({ context, data }) => (await load()).claimShare(uid(context), data.code, data.slug));
