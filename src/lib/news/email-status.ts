import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

export const emailStatusFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { readEmailStatus } = await import("./email-status.server");
    return readEmailStatus(String((context as { userId?: string }).userId || ""));
  });
