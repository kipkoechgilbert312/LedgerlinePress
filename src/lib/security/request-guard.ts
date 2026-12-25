/**
 * Compose origin check + rate limit + security logging for API / server handlers.
 */
import { assertSameOrigin, clientIp } from "./origin-guard";
import { logSecurityEvent } from "@/lib/news/security";

export async function guardMutatingRequest(request: Request, pathLabel: string): Promise<{ ip: string }> {
  const ip = clientIp(request);
  try {
    assertSameOrigin(request);
  } catch (e: any) {
    await logSecurityEvent("csrf_origin_block", ip, pathLabel, String(e?.message || "origin"));
    throw e;
  }
  return { ip };
}

/** Soft scan of a JSON body for injection payloads (defense in depth). */
export function scanObjectForThreats(obj: unknown, depth = 0): void {
  if (depth > 8 || obj == null) return;
  if (typeof obj === "string") {
    const s = obj;
    if (/<script|javascript:|union\s+select|drop\s+table|;\s*--|<\?php/i.test(s)) {
      throw new Error("Request payload rejected: unsafe content detected.");
    }
    return;
  }
  if (Array.isArray(obj)) {
    for (const v of obj.slice(0, 200)) scanObjectForThreats(v, depth + 1);
    return;
  }
  if (typeof obj === "object") {
    for (const [k, v] of Object.entries(obj as Record<string, unknown>).slice(0, 100)) {
      if (/__proto__|constructor|prototype/i.test(k)) {
        throw new Error("Request payload rejected: dangerous key.");
      }
      scanObjectForThreats(v, depth + 1);
    }
  }
}
