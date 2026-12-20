/**
 * Shared input hardening for LedgerlinePress server functions.
 * Use for free-text fields, payment refs, URLs, and file metadata.
 */

const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g;
const SQLISH =
  /(\b)(union\s+select|drop\s+table|insert\s+into|delete\s+from|update\s+\w+\s+set|;\s*--|\/\*|\*\/|xp_|exec\s*\(|sleep\s*\(|benchmark\s*\()/i;
const SCRIPTISH = /<script|javascript:|vbscript:|onerror\s*=|onload\s*=|onclick\s*=|data:text\/html/i;
const PATH_TRAVERSAL = /\.\.[\\/]|%2e%2e|[\\/]etc[\\/]passwd/i;

export function stripControls(s: string): string {
  return String(s ?? "").replace(CONTROL, "");
}

export function hardenText(raw: unknown, max = 2000): string {
  let s = stripControls(String(raw ?? "")).trim().slice(0, max);
  if (SQLISH.test(s)) {
    throw new Error("Input rejected: unsafe patterns detected.");
  }
  if (SCRIPTISH.test(s)) {
    throw new Error("Input rejected: scripts are not allowed.");
  }
  if (PATH_TRAVERSAL.test(s)) {
    throw new Error("Input rejected: invalid path.");
  }
  return s;
}

export function hardenUrl(raw: unknown, max = 500): string {
  const s = hardenText(raw, max);
  if (!s) return "";
  if (/^\s*javascript:/i.test(s) || /^\s*data:text\/html/i.test(s)) {
    throw new Error("Invalid URL.");
  }
  return s;
}

/** Allow-list for payment proof uploads */
export const PROOF_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
]);

export const PROOF_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".pdf"]);
export const MAX_PROOF_BYTES = 4 * 1024 * 1024;

export function assertSafeProofFile(opts: {
  fileName?: string;
  mime?: string;
  bytes?: number;
}): void {
  const name = String(opts.fileName || "").toLowerCase();
  const mime = String(opts.mime || "").toLowerCase();
  const bytes = Number(opts.bytes) || 0;
  if (bytes > MAX_PROOF_BYTES) throw new Error("File too large (max 4 MB).");
  if (name) {
    const ext = name.includes(".") ? name.slice(name.lastIndexOf(".")) : "";
    if (ext && !PROOF_EXT.has(ext)) throw new Error("File type not allowed.");
    if (/\.(exe|bat|cmd|sh|js|mjs|php|phtml|asp|aspx|cgi|jar|dll|so|py|rb|pl|ps1|vbs|wsf|scr|com|html|htm|svg)$/i.test(name)) {
      throw new Error("Executable or script files are not allowed.");
    }
  }
  if (mime && !PROOF_MIME.has(mime)) {
    throw new Error("Only image or PDF proofs are accepted.");
  }
}
