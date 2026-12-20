import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const server = () => import("./platform-core.server");

export const listPlatformServicesFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return await (await server()).listPlatformServices(true);
  } catch {
    return { services: [] };
  }
});

export const listHomepageModulesFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return await (await server()).listHomepageModules(true);
  } catch {
    return { modules: [] };
  }
});

export const listEarningsProgrammesFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return await (await server()).listEarningsProgrammes(true);
  } catch {
    return { programmes: [] };
  }
});

export const getMyWalletFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await server()).getMyWallet(context));

export const adminListPlatformCoreFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await server()).adminListPlatformCore(context));

export const adminSaveServiceFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await server()).adminSaveService(context, data));

export const adminSaveHomepageModuleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await server()).adminSaveHomepageModule(context, data));

export const adminSaveEarningsProgrammeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => (await server()).adminSaveEarningsProgramme(context, data));
