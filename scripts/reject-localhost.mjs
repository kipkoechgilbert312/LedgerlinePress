#!/usr/bin/env node
/**
 * Hard block on localhost / loopback for public URLs and production DB.
 *
 * Ledgerline is a production domain app (ledgerlinepress.com). Running with
 * localhost in BETTER_AUTH_URL / SITE_URL breaks auth cookies, OAuth, M-Pesa
 * callbacks and SEO. This script exits non-zero so process managers never
 * start the app in that state.
 *
 * Override (local engineering only): ALLOW_LOCALHOST=1
 */
const allow = process.env.ALLOW_LOCALHOST === "1" || process.env.ALLOW_LOCALHOST === "true";

function isLoopbackHost(value) {
  const v = String(value || "").trim().toLowerCase();
  if (!v) return false;
  return (
    v.includes("localhost") ||
    v.includes("127.0.0.1") ||
    v.includes("[::1]") ||
    v.includes("0.0.0.0") ||
    /(^|[/:])::1([/:]|$)/.test(v)
  );
}

function isLocalDb(value) {
  const v = String(value || "").trim().toLowerCase();
  if (!v) return false;
  return (
    v.includes("localhost") ||
    v.includes("127.0.0.1") ||
    v.includes("[::1]") ||
    v.startsWith("file:") ||
    v.includes("pglite")
  );
}

const errors = [];
const authUrl = (process.env.BETTER_AUTH_URL || "").trim();
const siteUrl = (process.env.SITE_URL || process.env.VITE_SITE_URL || "").trim();
const databaseUrl = (process.env.DATABASE_URL || "").trim();
const nodeEnv = (process.env.NODE_ENV || "development").trim().toLowerCase();
const isProd = nodeEnv === "production";

if (!allow) {
  if (isLoopbackHost(authUrl)) {
    errors.push(
      `BETTER_AUTH_URL must be your public https:// domain, not localhost (got: ${authUrl || "(empty)"}).`,
    );
  }
  if (isLoopbackHost(siteUrl)) {
    errors.push(
      `SITE_URL must be your public https:// domain, not localhost (got: ${siteUrl || "(empty)"}).`,
    );
  }
  // In production, empty public URL is also invalid
  if (isProd && !authUrl) {
    errors.push("BETTER_AUTH_URL is required and must be https://www.ledgerlinepress.com (or your live domain).");
  }
  if (isProd && !siteUrl) {
    errors.push("SITE_URL is required and must match your public https domain.");
  }
  // Production must not use a local database
  if (isProd && (!databaseUrl || isLocalDb(databaseUrl))) {
    errors.push(
      "DATABASE_URL must be a persistent remote PostgreSQL URL in production (not localhost, 127.0.0.1, or PGLite).",
    );
  }
}

if (errors.length) {
  console.error("\n[reject-localhost] Refusing to start — localhost / loopback is not allowed.\n");
  for (const e of errors) console.error("  •", e);
  console.error(`
Set production values, for example:

  NODE_ENV=production
  BETTER_AUTH_URL=https://www.ledgerlinepress.com
  SITE_URL=https://www.ledgerlinepress.com
  DATABASE_URL=postgresql://user:pass@your-db-host:5432/ledgerline?sslmode=require
  BETTER_AUTH_SECRET=<openssl rand -hex 32>

Local engineering override (not for public deploy):

  ALLOW_LOCALHOST=1 npm run dev

`);
  process.exit(1);
}

if (isProd) {
  console.log("[reject-localhost] OK — public URLs are not localhost.");
}
