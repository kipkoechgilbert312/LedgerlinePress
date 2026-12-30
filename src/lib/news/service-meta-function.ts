import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const listServiceMetaFn = createServerFn({ method: "GET" }).handler(
  async () => (await import("./service-meta.server")).listServiceMeta() as any,
);
export const saveServiceMetaFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { href: string; status: string; keywords: string }) => d)
  .handler(async ({ context, data }) => (await import("./service-meta.server")).saveServiceMeta(context.userId, data));
