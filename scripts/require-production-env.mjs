#!/usr/bin/env node
/**
 * Fail-fast production env check.
 * Run before start in production so the app never silently falls back to
 * in-memory PGLite (which loses all data on restart).
 *
 * Also rejects localhost / loopback for public URLs and production DB.
 * Override only for local engineering: ALLOW_LOCALHOST=1
 */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const rejectScript = join(root, "scripts", "reject-localhost.mjs");

const reject = spawnSync(process.execPath, [rejectScript], {
  env: process.env,
  stdio: "inherit",
});
if (reject.status && reject.status !== 0) {
  process.exit(reject.status);
}

const isProd = process.env.NODE_ENV === "production";
const databaseUrl = (process.env.DATABASE_URL || "").trim();
const secret = (process.env.BETTER_AUTH_SECRET || "").trim();
const authUrl = (process.env.BETTER_AUTH_URL || "").trim();
const siteUrl = (process.env.SITE_URL || "").trim();
const foundingAdmin = (process.env.FOUNDING_ADMIN_EMAIL || "").trim();
const allowLocal = process.env.ALLOW_LOCALHOST === "1" || process.env.ALLOW_LOCALHOST === "true";

const errors = [];

function isLoopback(value) {
  const v = String(value || "").toLowerCase();
  return (
    v.includes("localhost") ||
    v.includes("127.0.0.1") ||
    v.includes("[::1]") ||
    v.includes("0.0.0.0")
  );
}

if (isProd) {
  if (!databaseUrl) {
    errors.push(
      "DATABASE_URL is required in production. Set a persistent PostgreSQL connection string (e.g. Neon, RDS, self-hosted). PGLite is local/dev only and loses data on restart.",
    );
  } else if (!allowLocal && isLoopback(databaseUrl)) {
    errors.push(
      "DATABASE_URL must not point at localhost / 127.0.0.1 in production. Use a managed or remote Postgres URL.",
    );
  }

  if (
    !secret ||
    secret === "change-me-to-a-long-random-string" ||
    secret === "change-me-generate-with-openssl-rand-hex-32" ||
    secret.length < 32
  ) {
    errors.push(
      "BETTER_AUTH_SECRET must be a long random string (32+ chars) in production. Do not use the example value. Generate with: openssl rand -hex 32",
    );
  }

  if (!authUrl || isLoopback(authUrl)) {
    errors.push(
      "BETTER_AUTH_URL must be your public https:// domain in production (not localhost).",
    );
  } else if (!authUrl.startsWith("https://")) {
    errors.push("BETTER_AUTH_URL must use https:// in production.");
  }

  if (!siteUrl || isLoopback(siteUrl)) {
    errors.push(
      "SITE_URL must be your public https:// domain in production (not localhost).",
    );
  } else if (!siteUrl.startsWith("https://")) {
    errors.push("SITE_URL must use https:// in production.");
  }

  if (!foundingAdmin || !foundingAdmin.includes("@")) {
    errors.push(
      "FOUNDING_ADMIN_EMAIL is required in production. Set it to the email that should become the first admin; otherwise the first random signup becomes admin.",
    );
  }
}

if (errors.length) {
  console.error("[prod-env] Production environment check failed:\n");
  for (const e of errors) console.error("  •", e);
  console.error("\nSet these in your host panel or .env, then restart.\n");
  process.exit(1);
}

if (isProd) {
  console.log(
    "[prod-env] OK — DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL, SITE_URL, FOUNDING_ADMIN_EMAIL present (no localhost).",
  );
}
