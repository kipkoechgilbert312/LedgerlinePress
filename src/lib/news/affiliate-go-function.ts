import { createServerFn } from "@tanstack/react-start";

/** Resolves an affiliate short link using the real incoming request headers. */
export const resolveAffiliateGoFn = createServerFn({ method: "GET" })
  .validator((d: { code: string }) => ({ code: String(d?.code ?? "").slice(0, 80) }))
  .handler(async ({ data }) => {
    try {
      const { getRequest } = await import("@tanstack/react-start/server");
      const req = getRequest();
      const { resolveAffiliateRedirect } = await import("./affiliates");
      const dest = await resolveAffiliateRedirect(data.code, {
        ip:
          req.headers.get("cf-connecting-ip")?.trim() ||
          req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
          "",
        ua: req.headers.get("user-agent") || "",
        referrer: req.headers.get("referer") || "",
      });
      return { dest: dest || "/" };
    } catch {
      return { dest: "/" };
    }
  });
