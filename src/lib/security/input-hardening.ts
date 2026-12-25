/**
 * Shared input hardening for LedgerlinePress server functions & public forms.
 * Defends against SQL injection patterns, XSS payloads, path traversal, and
 * common malware-style file names. Prefer parameterized SQL always; this layer
 * is defense-in-depth for free-text fields.
 */

const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** Classic SQLi / stacked-query / time-based patterns (case-insensitive). */
const SQLISH =
  /(\b)(union\s+select|union\s+all\s+select|drop\s+table|drop\s+database|truncate\s+table|insert\s+into|delete\s+from|update\s+\w+\s+set|alter\s+table|create\s+table|exec\s*\(|execute\s*\(|xp_cmdshell|;\s*--|\/\*|\*\/|sleep\s*\(|benchmark\s*\(|pg_sleep\s*\(|waitfor\s+delay|information_schema|load_file\s*\(|into\s+outfile|into\s+dumpfile|copy\s+\(|pg_read_file)/i;

/** XSS / script injection. */
const SCRIPTISH =
  /<script|<\/script|javascript\s*:|vbscript\s*:|data\s*:\s*text\/html|data\s*:\s*application\/javascript|on(error|load|click|mouseover|focus|blur|submit|input|change|toggle|pointer)\s*=|expression\s*\(|url\s*\(\s*['"]?\s*javascript|<\s*iframe|<\s*object|<\s*embed|<\s*link[^>]+href\s*=\s*['"]?\s*javascript/i;

/** Path traversal & sensitive file probes. */
const PATH_TRAVERSAL =
  /\.\.[\\/]|%2e%2e|%252e|\/etc\/passwd|\/proc\/self|\\windows\\system32|boot\.ini|web\.config|\.env(\.|$)|\/\.git\/|\/\.ssh\//i;

/** Null-byte and encoding tricks. */
const NULL_BYTE = /%00|\\x00|\\0/;

/** SSRF-ish private targets in user-supplied URLs (block by default). */
const PRIVATE_HOST =
  /^(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.|169\.254\.|::1|\[::1\])/i;

export function stripControls(s: string): string {
  return String(s ?? "").replace(CONTROL, "");
}

export function assertNoInjection(s: string, field = "input"): void {
  if (NULL_BYTE.test(s)) throw new Error(`${field} rejected: invalid encoding.`);
  if (SQLISH.test(s)) throw new Error(`${field} rejected: unsafe SQL-like patterns detected.`);
  if (SCRIPTISH.test(s)) throw new Error(`${field} rejected: scripts and event handlers are not allowed.`);
  if (PATH_TRAVERSAL.test(s)) throw new Error(`${field} rejected: invalid path.`);
}

export function hardenText(raw: unknown, max = 2000, field = "text"): string {
  let s = stripControls(String(raw ?? "")).trim().slice(0, max);
  assertNoInjection(s, field);
  return s;
}

/** Longer body fields (articles, comments) — still blocks script/SQL, higher max. */
export function hardenBody(raw: unknown, max = 100_000): string {
  let s = stripControls(String(raw ?? "")).slice(0, max);
  // Bodies may contain quotes used in writing; still block executable patterns
  if (NULL_BYTE.test(s)) throw new Error("Body rejected: invalid encoding.");
  if (SCRIPTISH.test(s)) throw new Error("Body rejected: scripts are not allowed.");
  if (PATH_TRAVERSAL.test(s)) throw new Error("Body rejected: invalid path references.");
  // Stacked SQL in body is still suspicious
  if (/;\s*(drop|delete|truncate|insert\s+into|update\s+\w+\s+set)\s/i.test(s)) {
    throw new Error("Body rejected: unsafe patterns detected.");
  }
  return s;
}

export function hardenUrl(raw: unknown, max = 500): string {
  const s = hardenText(raw, max, "url");
  if (!s) return "";
  if (/^\s*javascript:/i.test(s) || /^\s*data:text\/html/i.test(s) || /^\s*vbscript:/i.test(s)) {
    throw new Error("Invalid URL scheme.");
  }
  try {
    if (/^https?:\/\//i.test(s)) {
      const u = new URL(s);
      if (PRIVATE_HOST.test(u.hostname)) {
        throw new Error("URL points to a private network host.");
      }
      if (!["http:", "https:"].includes(u.protocol)) {
        throw new Error("Only http(s) URLs are allowed.");
      }
    }
  } catch (e: any) {
    if (String(e?.message || "").includes("private") || String(e?.message || "").includes("scheme") || String(e?.message || "").includes("http")) {
      throw e;
    }
    // relative paths ok
  }
  return s;
}

export function hardenSlug(raw: unknown, max = 120): string {
  const s = stripControls(String(raw ?? ""))
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, max);
  if (!s) throw new Error("Invalid slug.");
  return s;
}

export function hardenEmail(raw: unknown): string {
  const s = stripControls(String(raw ?? "")).trim().toLowerCase().slice(0, 254);
  if (!s) return "";
  if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(s)) {
    throw new Error("Invalid email address.");
  }
  assertNoInjection(s, "email");
  return s;
}

export function hardenId(raw: unknown, max = 64): string {
  const s = stripControls(String(raw ?? "")).trim().slice(0, max);
  if (!/^[a-zA-Z0-9_-]+$/.test(s)) {
    throw new Error("Invalid id format.");
  }
  return s;
}

export function hardenInt(raw: unknown, min = 0, max = 1_000_000_000): number {
  const n = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(n)) throw new Error("Invalid number.");
  return Math.min(max, Math.max(min, Math.trunc(n)));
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

/** Dangerous extensions often used for malware drops */
export const DANGEROUS_EXT =
  /\.(exe|bat|cmd|sh|bash|zsh|js|mjs|cjs|php|phtml|php3|php4|php5|phar|asp|aspx|cgi|jar|dll|so|dylib|py|rb|pl|ps1|vbs|vbe|wsf|wsh|scr|com|msi|msp|hta|html|htm|svg|xml|xsl|xhtml|shtml|jsp|jspx|war|ear|class|swf|action|bin|dat|iso|img|apk|ipa|deb|rpm)$/i;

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
    if (PATH_TRAVERSAL.test(name) || name.includes("\0")) throw new Error("Invalid file name.");
    const ext = name.includes(".") ? name.slice(name.lastIndexOf(".")) : "";
    if (ext && !PROOF_EXT.has(ext)) throw new Error("File type not allowed.");
    if (DANGEROUS_EXT.test(name)) throw new Error("Executable or script files are not allowed.");
  }
  if (mime && !PROOF_MIME.has(mime)) {
    throw new Error("Only image or PDF proofs are accepted.");
  }
}

/** Image / media uploads for the newsroom (stricter than proofs). */
export const MEDIA_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

export const MEDIA_EXT = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".avif",
  ".mp4",
  ".webm",
  ".mov",
]);

export function assertSafeMediaFile(opts: {
  fileName?: string;
  mime?: string;
  bytes?: number;
  maxMb?: number;
}): void {
  const name = String(opts.fileName || "").toLowerCase();
  const mime = String(opts.mime || "").toLowerCase();
  const maxBytes = Math.max(1, Number(opts.maxMb) || 8) * 1024 * 1024;
  const bytes = Number(opts.bytes) || 0;
  if (bytes > maxBytes) throw new Error(`File too large (max ${Math.round(maxBytes / 1024 / 1024)} MB).`);
  if (name) {
    if (PATH_TRAVERSAL.test(name) || name.includes("\0")) throw new Error("Invalid file name.");
    if (DANGEROUS_EXT.test(name)) throw new Error("Executable or script files are not allowed.");
    // Double extension tricks: file.php.jpg
    if (/\.(php|phtml|asp|aspx|exe|js|sh|cgi)\.[a-z0-9]+$/i.test(name)) {
      throw new Error("Suspicious double extension.");
    }
    const ext = name.includes(".") ? name.slice(name.lastIndexOf(".")) : "";
    if (ext && !MEDIA_EXT.has(ext)) throw new Error("Media type not allowed.");
  }
  if (mime && !MEDIA_MIME.has(mime) && mime !== "application/octet-stream") {
    throw new Error("MIME type not allowed for media uploads.");
  }
  // SVG intentionally excluded — can embed scripts
  if (mime === "image/svg+xml" || /\.svg$/i.test(name)) {
    throw new Error("SVG uploads are disabled for security.");
  }
}
