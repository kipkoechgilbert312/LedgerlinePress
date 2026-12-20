#!/usr/bin/env node
/**
 * Production process entry.
 * Serves the Vite/Nitro build. Requires DATABASE_URL (checked by require-production-env.mjs).
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

const port = process.env.PORT || "8080";
process.env.NODE_ENV = process.env.NODE_ENV || "production";

// Prefer Nitro/Vinxi server output if present, else vite preview
const nitroServer = join(root, ".output", "server", "index.mjs");
const distExists = existsSync(join(root, "dist")) || existsSync(join(root, ".output"));

if (!distExists) {
  console.error("[start] No production build found. Run: npm run build");
  process.exit(1);
}

let cmd, args;
if (existsSync(nitroServer)) {
  cmd = "node";
  args = [nitroServer];
  console.log(`[start] Starting Nitro server on port ${port}`);
} else {
  cmd = "npx";
  args = ["vite", "preview", "--host", "0.0.0.0", "--port", port];
  console.log(`[start] Starting vite preview on port ${port}`);
}

const child = spawn(cmd, args, {
  stdio: "inherit",
  env: { ...process.env, PORT: port },
});

child.on("exit", (code) => process.exit(code ?? 0));
