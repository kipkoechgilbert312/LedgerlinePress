import { createServerFn } from "@tanstack/react-start";

export const getPublisherBrandingFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./branding-ads.server");
    return mod.getPublisherBrandingFn();
  });

export const adminSavePublisherBrandingFn = createServerFn({ method: "POST" })
  .validator((d: {
    displayName?: string;
    displayHandle?: string;
    replaceAdminByline?: boolean;
    aliases?: string;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./branding-ads.server");
    return mod.adminSavePublisherBrandingFn({ data } as any);
  });

export const getPageAdSettingsFn = createServerFn({ method: "GET" })
  .validator((d: { pageKey?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./branding-ads.server");
    return mod.getPageAdSettingsFn({ data } as any);
  });

export const adminSetPageAdsFn = createServerFn({ method: "POST" })
  .validator((d: { pageKey: string; adsEnabled: boolean; label?: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./branding-ads.server");
    return mod.adminSetPageAdsFn({ data } as any);
  });

export const adminListPageAdsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./branding-ads.server");
    return mod.adminListPageAdsFn();
  });
