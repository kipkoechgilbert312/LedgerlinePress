import { createServerFn } from "@tanstack/react-start";

/** Returns the one account email a sign-in should use for this page. */
export const resolveLoginEmailFn = createServerFn({ method: "POST" })
  .validator((d: { email: string; kind: string }) => ({
    email: String(d?.email ?? "").slice(0, 190),
    kind: String(d?.kind ?? "subscriber").slice(0, 40),
  }))
  .handler(async ({ data }) => {
    const mod = await import("./login-resolve.server");
    return { email: await mod.resolveLoginEmail(data.email, data.kind) };
  });
