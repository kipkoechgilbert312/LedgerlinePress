import { createServerFn } from "@tanstack/react-start";

export const listPredictionsFn = createServerFn({ method: "GET" })
  .validator((data: { placement?: string; limit?: number }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./predictions-ops.server");
    return mod.listPredictionsFn(data);
  });

export const getPredictionDetailFn = createServerFn({ method: "GET" })
  .validator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./predictions-ops.server");
    return mod.getPredictionDetailFn({ data });
  });

export const unlockPredictionFn = createServerFn({ method: "POST" })
  .validator((data: { predictionId: string; method?: string; paymentRef?: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./predictions-ops.server");
    return mod.unlockPredictionFn({ data });
  });

export const adminSavePredictionFn = createServerFn({ method: "POST" })
  .validator((data: {
    id?: string;
    matchLabel: string;
    league?: string;
    kickoffAt?: string;
    homeTeam?: string;
    awayTeam?: string;
    prediction: string;
    confidence?: number;
    analysisMd?: string;
    isPremium?: boolean;
    priceCents?: number;
    status?: string;
    showInFeed?: boolean;
    showOnHome?: boolean;
    showOnFootball?: boolean;
    placements?: string[];
    expiresAt?: string;
    authorName?: string;
  }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./predictions-ops.server");
    return mod.adminSavePredictionFn({ data });
  });

export const getPaymentLogosFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./predictions-ops.server");
    return mod.getPaymentLogosFn();
  });

export const getUpdateStatusFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./predictions-ops.server");
    return mod.getUpdateStatusFn();
  });

export const markCodeDeployedFn = createServerFn({ method: "POST" })
  .validator((data: { version?: string; notes?: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./predictions-ops.server");
    return mod.markCodeDeployedFn({ data });
  });

export const setUpdateAvailableFn = createServerFn({ method: "POST" })
  .validator((data: { available: boolean; version?: string; notes?: string }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./predictions-ops.server");
    return mod.setUpdateAvailableFn({ data });
  });

export const getCleanerSettingsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./predictions-ops.server");
    return mod.getCleanerSettingsFn();
  });

export const saveCleanerSettingsFn = createServerFn({ method: "POST" })
  .validator((data: Record<string, any>) => data)
  .handler(async ({ data }) => {
    const mod = await import("./predictions-ops.server");
    return mod.saveCleanerSettingsFn({ data });
  });

export const runSiteCleanerFn = createServerFn({ method: "POST" })
  .handler(async () => {
    const mod = await import("./predictions-ops.server");
    return mod.runSiteCleanerFn();
  });
