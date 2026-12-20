import { createServerFn } from "@tanstack/react-start";

export const adminGetEarningsAdsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./admin-earnings-ads.server");
    return mod.adminGetEarningsAdsFn();
  });

export const adminSetEarningsAdsFn = createServerFn({ method: "POST" })
  .validator((d: Record<string, any>) => d)
  .handler(async ({ data }) => {
    const mod = await import("./admin-earnings-ads.server");
    return mod.adminSetEarningsAdsFn({ data } as any);
  });

export const adminSetUserEarningsFn = createServerFn({ method: "POST" })
  .validator((d: { userId: string; disabled: boolean }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./admin-earnings-ads.server");
    return mod.adminSetUserEarningsFn({ data } as any);
  });

export const getMyPaymentProfileFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./admin-earnings-ads.server");
    return mod.getMyPaymentProfileFn();
  });

export const saveMyPaymentProfileFn = createServerFn({ method: "POST" })
  .validator((d: Record<string, any>) => d)
  .handler(async ({ data }) => {
    const mod = await import("./admin-earnings-ads.server");
    return mod.saveMyPaymentProfileFn({ data } as any);
  });

export const requestWithdrawFn = createServerFn({ method: "POST" })
  .validator((d: { amountCents: number }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./admin-earnings-ads.server");
    return mod.requestWithdrawFn({ data } as any);
  });

export const adminListWithdrawRequestsFn = createServerFn({ method: "GET" })
  .validator((d: { status?: string; limit?: number } = {}) => d)
  .handler(async ({ data }) => {
    const mod = await import("./admin-earnings-ads.server");
    return mod.adminListWithdrawRequestsFn({ data } as any);
  });

export const adminProcessWithdrawFn = createServerFn({ method: "POST" })
  .validator((d: {
    requestId: string;
    status: "approved" | "paid" | "rejected";
    note?: string;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./admin-earnings-ads.server");
    return mod.adminProcessWithdrawFn({ data } as any);
  });
