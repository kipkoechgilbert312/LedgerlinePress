import { createServerFn } from "@tanstack/react-start";

export const getChromeSettingsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./nav-layout.server");
    return mod.getChromeSettingsFn();
  });

export const listPublicNavFn = createServerFn({ method: "GET" })
  .validator((d?: { location?: string }) => d || {})
  .handler(async ({ data }) => {
    const mod = await import("./nav-layout.server");
    return mod.listPublicNavFn({ data } as any);
  });

export const adminSaveChromeSettingsFn = createServerFn({ method: "POST" })
  .validator((d: {
    topNavEnabled?: boolean;
    topNavSticky?: boolean;
    footerNavEnabled?: boolean;
    footerNavSticky?: boolean;
    showCategoriesInTop?: boolean;
    showServicesInTop?: boolean;
    mobileMenuEnabled?: boolean;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./nav-layout.server");
    return mod.adminSaveChromeSettingsFn({ data } as any);
  });

export const adminListAllNavLinksFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const mod = await import("./nav-layout.server");
    return mod.adminListAllNavLinksFn();
  });

export const adminSaveNavLinkFn = createServerFn({ method: "POST" })
  .validator((d: {
    id?: string;
    label: string;
    href: string;
    location?: string;
    enabled?: boolean;
    sortOrder?: number;
    featureKey?: string;
    groupKey?: string;
    icon?: string;
    openNewTab?: boolean;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./nav-layout.server");
    return mod.adminSaveNavLinkFn({ data } as any);
  });

export const adminDeleteNavLinkFn = createServerFn({ method: "POST" })
  .validator((d: { id: string }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./nav-layout.server");
    return mod.adminDeleteNavLinkFn({ data } as any);
  });

export const adminReorderNavLinksFn = createServerFn({ method: "POST" })
  .validator((d: {
    items: Array<{
      id: string;
      sortOrder: number;
      location?: string;
      enabled?: boolean;
    }>;
  }) => d)
  .handler(async ({ data }) => {
    const mod = await import("./nav-layout.server");
    return mod.adminReorderNavLinksFn({ data } as any);
  });
