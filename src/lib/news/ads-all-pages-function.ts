import { createServerFn } from "@tanstack/react-start";

export const adminGetSiteAdsPolicyFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./ads-all-pages.server");
    return mod.adminGetSiteAdsPolicyFn();
  });

export const adminSetSiteAdsPolicyFn = createServerFn({ method: "POST" })
  .validator((data: {
    adsEnabled?: boolean;
    allPagesEnabled?: boolean;
    defaultNetwork?: string;
    globalTop?: boolean;
    globalBottom?: boolean;
    globalRail?: boolean;
    enableAllPages?: boolean;
  }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./ads-all-pages.server");
    return mod.adminSetSiteAdsPolicyFn({ data });
  });

export const adminSetPageAdSelectionFn = createServerFn({ method: "POST" })
  .validator((data: {
    pageKey: string;
    adsEnabled?: boolean;
    networkId?: string;
    slotPreference?: "top" | "bottom" | "both" | "inline";
    label?: string;
  }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./ads-all-pages.server");
    return mod.adminSetPageAdSelectionFn({ data });
  });

export const adminAddAdPartnerFn = createServerFn({ method: "POST" })
  .validator((data: {
    id?: string;
    name: string;
    provider?: string;
    headerScript?: string;
    defaultHtml?: string;
    adsenseClient?: string;
    notes?: string;
    enabled?: boolean;
  }) => data)
  .handler(async ({ data }) => {
    const mod = await import("./ads-all-pages.server");
    return mod.adminAddAdPartnerFn({ data });
  });

export const resolvePageAdFn = createServerFn({ method: "GET" })
  .validator((data: { pageKey?: string; placement?: string } = {}) => data)
  .handler(async ({ data }) => {
    const mod = await import("./ads-all-pages.server");
    return mod.resolvePageAdFn({ data });
  });
