import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const getSocialCredentialsAdminFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./social-credentials.server");
    return mod.getSocialCredentialsAdmin(context);
  });

export const saveSocialCredentialsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, any>) => d)
  .handler(async ({ data, context }) => {
    const mod = await import("./social-credentials.server");
    return mod.saveSocialCredentials(data, context);
  });

export const getSocialCredentialsPublicFn = createServerFn({ method: "GET" }).handler(async () => {
  const mod = await import("./social-credentials.server");
  return mod.getSocialCredentialsPublic();
});

export const publishToSocialNetworkFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      network: "facebook" | "x" | "linkedin";
      caption: string;
      linkUrl?: string;
      imageUrl?: string;
      contentType?: string;
      contentId?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const mod = await import("./social-credentials.server");
    return mod.publishToSocialNetwork(data, context);
  });

export const listSocialPublishLogFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const mod = await import("./social-credentials.server");
    return mod.listSocialPublishLog(context);
  });
