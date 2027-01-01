import { createServerFn } from "@tanstack/react-start";

export const siteBrandingFn = createServerFn({ method: "GET" }).handler(async () => {
  const mod = await import("./site-branding.server");
  return mod.getSiteBranding();
});
