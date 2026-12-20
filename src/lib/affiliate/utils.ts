import { createHash, randomBytes } from "node:crypto";

export function text(v: unknown): string {
  return v == null ? "" : String(v);
}

export function num(v: unknown): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

export function flag(v: unknown): boolean {
  return v === true || v === "t" || v === "true" || v === 1 || v === "1";
}

export function minorInt(v: unknown): number {
  const n = Math.round(num(v));
  return Number.isFinite(n) ? n : 0;
}

export function generatePublicCode(prefix = ""): string {
  const raw = randomBytes(6)
    .toString("base64url")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, 8)
    .toUpperCase();
  return (prefix + raw).slice(0, 16);
}

export function generateClickToken(): string {
  return randomBytes(24).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function hashIp(ip: string): string {
  if (!ip) return "";
  return createHash("sha256")
    .update(ip + (process.env.AFFILIATE_HASH_SALT || "llp-aff"))
    .digest("hex")
    .slice(0, 32);
}

export function parseJson<T = Record<string, unknown>>(s: unknown, fallback: T): T {
  if (typeof s !== "string" || !s.trim()) return fallback;
  try {
    return JSON.parse(s) as T;
  } catch {
    return fallback;
  }
}

export function safePath(path: string): string {
  const p = (path || "/").trim();
  if (!p.startsWith("/") || p.startsWith("//") || p.includes("://")) return "/";
  return p.slice(0, 500);
}

export function isInternalDestination(path: string, allowedHosts: string[] = []): boolean {
  if (path.startsWith("/") && !path.startsWith("//")) return true;
  try {
    const u = new URL(path);
    return allowedHosts.some((h) => u.hostname === h || u.hostname.endsWith("." + h));
  } catch {
    return false;
  }
}
